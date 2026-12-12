import { useCallback, useEffect, useRef, useState } from 'react';
import { SupportedLanguage } from '../data/wonProfile';
import {
  base64ToFloat32,
  computeRmsLevel,
  downsampleBuffer,
  float32ToInt16Base64,
} from '../utils/audioPcm';

export type VoiceStatus = 'idle' | 'connecting' | 'listening' | 'speaking' | 'error';

export interface TranscriptEntry {
  id: string;
  speaker: 'user' | 'wonny';
  text: string;
  time: string;
}

interface LiveTokenResponse {
  token: string;
  wsUrl: string;
  model: string;
  expiresAt?: string;
  error?: string;
}

interface GeminiLiveWireMessage {
  setupComplete?: Record<string, unknown>;
  serverContent?: {
    interrupted?: boolean;
    turnComplete?: boolean;
    inputTranscription?: { text?: string };
    outputTranscription?: { text?: string };
    modelTurn?: {
      parts?: Array<{
        inlineData?: { data?: string; mimeType?: string };
        text?: string;
      }>;
    };
  };
}

function formatTimeNow(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function appendTranscriptText(existing: string, incoming: string): string {
  if (!existing) return incoming.trimStart();
  if (!incoming) return existing;
  const needsSpace =
    !/\s$/.test(existing) &&
    !/^[\s.,!?;:'"’”)\]]/.test(incoming) &&
    !/[\uAC00-\uD7AF\u3040-\u30FF\u4E00-\u9FFF]$/.test(existing);
  return needsSpace ? `${existing} ${incoming}` : `${existing}${incoming}`;
}

export function useWonnyVoice(selectedLanguage: SupportedLanguage) {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);

  // Mutable refs for audio callbacks and WebSocket handlers (no stale closures)
  const languageRef = useRef<SupportedLanguage>(selectedLanguage);
  const isMutedRef = useRef(false);
  const isReadyRef = useRef(false);
  const wsRef = useRef<WebSocket | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const zeroGainRef = useRef<GainNode | null>(null);
  const outputAnalyserRef = useRef<AnalyserNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const pendingPromptRef = useRef<string | null>(null);
  const textDecoderRef = useRef<TextDecoder>(new TextDecoder());

  // Track active streaming transcript turn IDs so fragments merge smoothly
  const activeUserEntryIdRef = useRef<string | null>(null);
  const activeWonnyEntryIdRef = useRef<string | null>(null);

  // Live audio level refs read by requestAnimationFrame canvas visualizer
  const inputLevelRef = useRef<number>(0);
  const outputLevelRef = useRef<number>(0);

  useEffect(() => {
    languageRef.current = selectedLanguage;
  }, [selectedLanguage]);

  const stopQueuedPlayback = useCallback(() => {
    activeSourcesRef.current.forEach((node) => {
      try {
        node.onended = null;
        node.stop();
        node.disconnect();
      } catch {
        // Ignore already stopped sources
      }
    });
    activeSourcesRef.current.clear();
    nextStartTimeRef.current = 0;
    outputLevelRef.current = 0;
  }, []);

  const teardownResources = useCallback(() => {
    isReadyRef.current = false;
    pendingPromptRef.current = null;
    activeUserEntryIdRef.current = null;
    activeWonnyEntryIdRef.current = null;
    inputLevelRef.current = 0;

    stopQueuedPlayback();

    if (processorRef.current) {
      try {
        processorRef.current.onaudioprocess = null;
        processorRef.current.disconnect();
      } catch {
        // Ignore
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // Ignore
      }
      sourceNodeRef.current = null;
    }

    if (zeroGainRef.current) {
      try {
        zeroGainRef.current.disconnect();
      } catch {
        // Ignore
      }
      zeroGainRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((track) => track.stop());
      mediaStreamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }
    outputAnalyserRef.current = null;

    if (wsRef.current) {
      const ws = wsRef.current;
      wsRef.current = null;
      ws.onopen = null;
      ws.onmessage = null;
      ws.onerror = null;
      ws.onclose = null;
      if (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING) {
        ws.close();
      }
    }
  }, [stopQueuedPlayback]);

  const appendTranscriptFragment = useCallback((speaker: 'user' | 'wonny', fragment: string) => {
    if (!fragment) return;
    const activeRef = speaker === 'user' ? activeUserEntryIdRef : activeWonnyEntryIdRef;
    if (speaker === 'user') {
      activeWonnyEntryIdRef.current = null;
    } else {
      activeUserEntryIdRef.current = null;
    }

    setTranscript((prev) => {
      const currentId = activeRef.current;
      if (currentId) {
        const idx = prev.findIndex((item) => item.id === currentId);
        if (idx !== -1) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            text: appendTranscriptText(updated[idx].text, fragment),
          };
          return updated;
        }
      }

      const nextId = `${speaker}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      activeRef.current = nextId;
      return [
        ...prev,
        {
          id: nextId,
          speaker,
          text: fragment.trimStart(),
          time: formatTimeNow(),
        },
      ];
    });
  }, []);

  const scheduleOutputAudio = useCallback((base64Pcm: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const float32 = base64ToFloat32(base64Pcm);
    if (float32.length === 0) return;

    const buffer = ctx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    if (outputAnalyserRef.current) {
      source.connect(outputAnalyserRef.current);
    } else {
      source.connect(ctx.destination);
    }

    const now = ctx.currentTime;
    if (nextStartTimeRef.current < now + 0.015) {
      nextStartTimeRef.current = now + 0.025;
    }

    const startTime = nextStartTimeRef.current;
    nextStartTimeRef.current = startTime + buffer.duration;

    activeSourcesRef.current.add(source);
    setStatus('speaking');

    source.onended = () => {
      activeSourcesRef.current.delete(source);
      if (activeSourcesRef.current.size === 0 && isReadyRef.current) {
        setStatus('listening');
      }
    };

    source.start(startTime);
  }, []);

  // Poll output analyser gently while Wonny is speaking to feed the acoustic visualizer
  useEffect(() => {
    let rafId = 0;
    const timeData = new Float32Array(256);

    const sampleOutput = () => {
      const analyser = outputAnalyserRef.current;
      if (analyser && activeSourcesRef.current.size > 0) {
        analyser.getFloatTimeDomainData(timeData);
        outputLevelRef.current = computeRmsLevel(timeData);
      } else {
        outputLevelRef.current *= 0.85;
      }
      rafId = requestAnimationFrame(sampleOutput);
    };

    rafId = requestAnimationFrame(sampleOutput);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const disconnect = useCallback(() => {
    teardownResources();
    setIsMuted(false);
    isMutedRef.current = false;
    setStatus('idle');
  }, [teardownResources]);

  const connect = useCallback(
    async (initialPrompt?: string) => {
      teardownResources();
      setError(null);
      setStatus('connecting');
      setIsMuted(false);
      isMutedRef.current = false;
      pendingPromptRef.current = initialPrompt?.trim() || null;

      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error('Your browser does not support microphone capture.');
        }

        // Create AudioContexts synchronously inside the click gesture to satisfy browser autoplay rules
        const inputCtx = new AudioContext({ sampleRate: 16000 });
        const outputCtx = new AudioContext({ sampleRate: 24000 });
        inputCtxRef.current = inputCtx;
        outputCtxRef.current = outputCtx;

        const analyser = outputCtx.createAnalyser();
        analyser.fftSize = 512;
        analyser.connect(outputCtx.destination);
        outputAnalyserRef.current = analyser;

        // Request microphone permission and mint a single-use ephemeral Live API token in parallel
        const [, , stream, tokenRes] = await Promise.all([
          inputCtx.resume(),
          outputCtx.resume(),
          navigator.mediaDevices.getUserMedia({
            audio: {
              channelCount: 1,
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          }),
          fetch('/api/live-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ language: languageRef.current }),
          }),
        ]);

        mediaStreamRef.current = stream;

        let tokenData: LiveTokenResponse | null = null;
        try {
          tokenData = (await tokenRes.json()) as LiveTokenResponse;
        } catch {
          tokenData = null;
        }

        if (!tokenRes.ok || !tokenData?.wsUrl) {
          throw new Error(
            tokenData?.error ||
              `Could not authorize the live voice session (HTTP ${tokenRes.status}).`
          );
        }

        const ws = new WebSocket(tokenData.wsUrl);
        ws.binaryType = 'arraybuffer';
        wsRef.current = ws;

        // Wire microphone capture pipeline
        const sourceNode = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        const zeroGain = inputCtx.createGain();
        zeroGain.gain.value = 0;

        sourceNode.connect(processor);
        processor.connect(zeroGain);
        zeroGain.connect(inputCtx.destination);

        sourceNodeRef.current = sourceNode;
        processorRef.current = processor;
        zeroGainRef.current = zeroGain;

        processor.onaudioprocess = (event) => {
          if (!isReadyRef.current || isMutedRef.current) {
            inputLevelRef.current *= 0.8;
            return;
          }
          const socket = wsRef.current;
          if (!socket || socket.readyState !== WebSocket.OPEN) {
            return;
          }

          const rawInput = event.inputBuffer.getChannelData(0);
          inputLevelRef.current = computeRmsLevel(rawInput);

          const resampled = downsampleBuffer(rawInput, inputCtx.sampleRate, 16000);
          const base64Audio = float32ToInt16Base64(resampled);
          socket.send(
            JSON.stringify({
              realtimeInput: {
                audio: {
                  data: base64Audio,
                  mimeType: 'audio/pcm;rate=16000',
                },
              },
            })
          );
        };

        ws.onopen = () => {
          ws.send(
            JSON.stringify({
              setup: {
                model: tokenData?.model || 'models/gemini-4-live',
              },
            })
          );
        };

        ws.onmessage = (event) => {
          try {
            let rawText: string;
            if (typeof event.data === 'string') {
              rawText = event.data;
            } else if (event.data instanceof ArrayBuffer) {
              rawText = textDecoderRef.current.decode(event.data);
            } else {
              return;
            }

            const msg = JSON.parse(rawText) as GeminiLiveWireMessage;

            if (msg.setupComplete && !isReadyRef.current) {
              isReadyRef.current = true;
              setStatus('listening');
              if (pendingPromptRef.current && ws.readyState === WebSocket.OPEN) {
                const textToSend = pendingPromptRef.current;
                pendingPromptRef.current = null;
                ws.send(JSON.stringify({ realtimeInput: { text: textToSend } }));
                activeUserEntryIdRef.current = null;
                setTranscript((prev) => [
                  ...prev,
                  {
                    id: `user-${Date.now()}`,
                    speaker: 'user',
                    text: textToSend,
                    time: formatTimeNow(),
                  },
                ]);
              }
              return;
            }

            const content = msg.serverContent;
            if (!content) return;

            if (content.interrupted) {
              stopQueuedPlayback();
              activeWonnyEntryIdRef.current = null;
              if (isReadyRef.current) {
                setStatus('listening');
              }
            }

            if (content.inputTranscription?.text) {
              appendTranscriptFragment('user', content.inputTranscription.text);
            }

            if (content.outputTranscription?.text) {
              appendTranscriptFragment('wonny', content.outputTranscription.text);
            }

            for (const part of content.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                scheduleOutputAudio(part.inlineData.data);
              }
            }

            if (content.turnComplete) {
              activeUserEntryIdRef.current = null;
              activeWonnyEntryIdRef.current = null;
            }
          } catch {
            // Ignore malformed socket frames
          }
        };

        ws.onerror = () => {
          setError('Unable to reach the Gemini Live voice service. Please try again.');
          teardownResources();
          setStatus('error');
        };

        ws.onclose = (event) => {
          if (wsRef.current === ws) {
            const hadUnexpectedClose =
              event.code !== 1000 && event.code !== 1005 && !event.wasClean;
            if (hadUnexpectedClose) {
              setError(
                event.reason
                  ? `Voice session closed: ${event.reason}`
                  : 'The live voice connection closed unexpectedly. Please try again.'
              );
              teardownResources();
              setStatus('error');
              return;
            }
            teardownResources();
            setStatus((prev) => (prev === 'error' ? 'error' : 'idle'));
          }
        };
      } catch (err) {
        const message =
          err instanceof DOMException && err.name === 'NotAllowedError'
            ? 'Microphone permission was declined. Please allow microphone access to speak with Wonny.'
            : err instanceof Error
              ? err.message
              : 'Could not start the voice session.';
        setError(message);
        teardownResources();
        setStatus('error');
      }
    },
    [appendTranscriptFragment, scheduleOutputAudio, stopQueuedPlayback, teardownResources]
  );

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (next) {
        inputLevelRef.current = 0;
      }
      return next;
    });
  }, []);

  const sendText = useCallback(
    (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;

      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN && isReadyRef.current) {
        stopQueuedPlayback();
        wsRef.current.send(JSON.stringify({ realtimeInput: { text } }));
        activeUserEntryIdRef.current = null;
        activeWonnyEntryIdRef.current = null;
        setTranscript((prev) => [
          ...prev,
          {
            id: `user-${Date.now()}`,
            speaker: 'user',
            text,
            time: formatTimeNow(),
          },
        ]);
      } else {
        void connect(text);
      }
    },
    [connect, stopQueuedPlayback]
  );

  const clearTranscript = useCallback(() => {
    activeUserEntryIdRef.current = null;
    activeWonnyEntryIdRef.current = null;
    setTranscript([]);
  }, []);

  useEffect(() => {
    return () => {
      teardownResources();
    };
  }, [teardownResources]);

  return {
    status,
    isConnected: status === 'listening' || status === 'speaking',
    isMuted,
    error,
    transcript,
    inputLevelRef,
    outputLevelRef,
    connect,
    disconnect,
    toggleMute,
    sendText,
    clearTranscript,
  };
}

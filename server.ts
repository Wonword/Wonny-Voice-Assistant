import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { buildWonnySystemInstruction, SupportedLanguage } from './src/data/wonProfile.ts';
import { createWonnyLiveToken } from './src/server/createLiveToken.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Dedicated module-scope Live API client using v1beta (required for BidiGenerateContent)
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const VALID_LANGUAGES = new Set<SupportedLanguage>(['en', 'fr', 'es', 'pt', 'ko']);

function parseLanguage(raw: string | null): SupportedLanguage {
  if (raw && VALID_LANGUAGES.has(raw as SupportedLanguage)) {
    return raw as SupportedLanguage;
  }
  return 'en';
}

function safeSend(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(payload));
  }
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      model: 'gemini-4-live',
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  const handleLiveTokenRequest = async (req: express.Request, res: express.Response) => {
    try {
      const language = req.body?.language ?? req.body?.lang ?? req.query?.lang;
      const tokenPayload = await createWonnyLiveToken(language);
      res.setHeader('Cache-Control', 'no-store');
      res.json(tokenPayload);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to create live voice session token.';
      console.error('Failed to mint ephemeral Live token:', err);
      const statusCode = message.includes('GEMINI_API_KEY') ? 503 : 500;
      res.status(statusCode).json({ error: message });
    }
  };

  app.post('/api/live-token', handleLiveTokenRequest);
  app.get('/api/live-token', handleLiveTokenRequest);

  server.on('upgrade', (request, socket, head) => {
    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
    if (url.pathname === '/ws/live') {
      wss.handleUpgrade(request, socket, head, (ws) => {
        wss.emit('connection', ws, request);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on('connection', async (clientWs, request) => {
    const url = new URL(request.url ?? '/', `http://${request.headers.host ?? 'localhost'}`);
    const initialLang = parseLanguage(url.searchParams.get('lang'));

    if (!process.env.GEMINI_API_KEY) {
      safeSend(clientWs, {
        type: 'error',
        message:
          'Server Gemini API key is not configured. Please check your Settings > Secrets panel.',
      });
      clientWs.close();
      return;
    }

    let liveSession: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosing = false;

    const cleanup = () => {
      if (isClosing) return;
      isClosing = true;
      if (liveSession) {
        try {
          liveSession.close();
        } catch {
          // Session already closed
        }
        liveSession = null;
      }
    };

    try {
      const session = await liveAi.live.connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              // Charon provides a composed, resonant male professional voice
              prebuiltVoiceConfig: { voiceName: 'Charon' },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildWonnySystemInstruction(initialLang),
        },
        callbacks: {
          onopen: () => {
            safeSend(clientWs, { type: 'ready' });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (!content) return;

            if (content.interrupted) {
              safeSend(clientWs, { type: 'interrupted' });
            }

            if (content.inputTranscription?.text) {
              safeSend(clientWs, {
                type: 'inputTranscript',
                text: content.inputTranscription.text,
              });
            }

            if (content.outputTranscription?.text) {
              safeSend(clientWs, {
                type: 'outputTranscript',
                text: content.outputTranscription.text,
              });
            }

            for (const part of content.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                safeSend(clientWs, {
                  type: 'audio',
                  data: part.inlineData.data,
                });
              }
            }

            if (content.turnComplete) {
              safeSend(clientWs, { type: 'turnComplete' });
            }
          },
          onerror: (event: ErrorEvent) => {
            console.error('Gemini Live error:', event?.message ?? event);
            safeSend(clientWs, {
              type: 'error',
              message: event?.message || 'The live voice connection encountered an error.',
            });
          },
          onclose: (event: CloseEvent) => {
            if (!isClosing) {
              const reason = event?.reason?.trim();
              if (event?.code && event.code !== 1000 && event.code !== 1005) {
                safeSend(clientWs, {
                  type: 'error',
                  message: reason
                    ? `Live session closed (${event.code}): ${reason}`
                    : `Live session ended unexpectedly (code ${event.code}).`,
                });
              }
              safeSend(clientWs, { type: 'closed' });
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.close();
              }
            }
          },
        },
      });

      liveSession = session;

      // Notify client in case onopen fired synchronously before callbacks settled
      safeSend(clientWs, { type: 'ready' });
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unable to establish Gemini 4 Live session.';
      console.error('Failed to connect to Gemini Live:', err);
      safeSend(clientWs, {
        type: 'error',
        message: errorMessage,
      });
      clientWs.close();
      return;
    }

    clientWs.on('message', (raw) => {
      if (!liveSession || isClosing) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          data?: string;
          text?: string;
          language?: string;
        };

        if (msg.type === 'audio' && typeof msg.data === 'string' && msg.data.length > 0) {
          liveSession.sendRealtimeInput({
            audio: {
              data: msg.data,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } else if (msg.type === 'text' && typeof msg.text === 'string' && msg.text.trim()) {
          liveSession.sendRealtimeInput({
            text: msg.text.trim(),
          });
        } else if (msg.type === 'language' && typeof msg.language === 'string') {
          const nextLang = parseLanguage(msg.language);
          liveSession.sendContextUpdate({
            systemInstruction: buildWonnySystemInstruction(nextLang),
          });
        }
      } catch (err) {
        console.error('Error forwarding message to Gemini Live:', err);
      }
    });

    clientWs.on('close', cleanup);
    clientWs.on('error', cleanup);
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  server.listen(port, '0.0.0.0', () => {
    console.log(`Wonny server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});

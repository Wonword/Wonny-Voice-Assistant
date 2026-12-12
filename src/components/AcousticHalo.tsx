import React, { useEffect, useRef } from 'react';
import { Mic, MicOff, Square, Loader2 } from 'lucide-react';
import { VoiceStatus } from '../hooks/useWonnyVoice';

interface AcousticHaloProps {
  status: VoiceStatus;
  isMuted: boolean;
  inputLevelRef: React.RefObject<number>;
  outputLevelRef: React.RefObject<number>;
  onPrimaryAction: () => void;
}

export const AcousticHalo: React.FC<AcousticHaloProps> = ({
  status,
  isMuted,
  inputLevelRef,
  outputLevelRef,
  onPrimaryAction,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const statusRef = useRef<VoiceStatus>(status);
  const isMutedRef = useRef<boolean>(isMuted);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const size = 260;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    let rafId = 0;
    let smoothedEnergy = 0;
    let phase = 0;

    const render = () => {
      const currentStatus = statusRef.current;
      const muted = isMutedRef.current;
      const inLvl = muted ? 0 : inputLevelRef.current ?? 0;
      const outLvl = outputLevelRef.current ?? 0;

      const targetEnergy =
        currentStatus === 'speaking'
          ? Math.max(0.18, outLvl)
          : currentStatus === 'listening'
            ? Math.max(0.05, inLvl * 0.9)
            : currentStatus === 'connecting'
              ? 0.1
              : 0.02;

      smoothedEnergy += (targetEnergy - smoothedEnergy) * 0.14;
      phase += reducedMotion ? 0.004 : 0.018 + smoothedEnergy * 0.03;

      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;

      const isSpeaking = currentStatus === 'speaking';
      const isLive = currentStatus === 'listening' || isSpeaking;

      // Subtle archival concentric hairline guides
      const baseRadii = [56, 78, 102, 122];

      baseRadii.forEach((baseR, idx) => {
        const waveAmp = reducedMotion
          ? smoothedEnergy * (4 + idx * 1.5)
          : (2 + smoothedEnergy * (14 + idx * 4.5)) * (isLive ? 1 : 0.35);

        ctx.beginPath();
        const points = 96;
        for (let i = 0; i <= points; i++) {
          const angle = (i / points) * Math.PI * 2;
          const harmonic1 = Math.sin(angle * (2 + idx) + phase * (idx % 2 === 0 ? 1 : -0.8));
          const harmonic2 = Math.cos(angle * (3 + idx) - phase * 0.65);
          const radialOffset = (harmonic1 * 0.6 + harmonic2 * 0.4) * waveAmp;
          const breathing = Math.sin(phase * 0.7 + idx * 0.8) * (isLive ? 2.5 : 1.2);
          const r = baseR + radialOffset + breathing;
          const x = cx + Math.cos(angle) * r;
          const y = cy + Math.sin(angle) * r;
          if (i === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.closePath();

        if (isSpeaking) {
          const alpha = 0.55 - idx * 0.11;
          ctx.strokeStyle = `rgba(139, 105, 71, ${Math.max(0.14, alpha)})`;
          ctx.lineWidth = idx === 0 ? 1.5 : 1;
        } else if (currentStatus === 'listening') {
          const alpha = 0.44 - idx * 0.09;
          ctx.strokeStyle = `rgba(30, 27, 24, ${Math.max(0.1, alpha)})`;
          ctx.lineWidth = idx === 0 ? 1.3 : 0.9;
        } else {
          const alpha = 0.24 - idx * 0.045;
          ctx.strokeStyle = `rgba(99, 91, 82, ${Math.max(0.06, alpha)})`;
          ctx.lineWidth = 0.85;
        }
        ctx.stroke();
      });

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [inputLevelRef, outputLevelRef]);

  const isConnected = status === 'listening' || status === 'speaking';
  const isConnecting = status === 'connecting';

  const buttonLabel = isConnecting
    ? 'Connecting to Wonny'
    : isConnected
      ? 'End conversation with Wonny'
      : 'Start conversation with Wonny';

  return (
    <div className="relative flex items-center justify-center w-[260px] h-[260px] select-none">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="w-[260px] h-[260px] pointer-events-none"
      />
      <button
        type="button"
        onClick={onPrimaryAction}
        disabled={isConnecting}
        aria-label={buttonLabel}
        className={`absolute flex items-center justify-center w-20 h-20 rounded-full transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B6947] focus-visible:ring-offset-4 focus-visible:ring-offset-[#EFEAE0] cursor-pointer disabled:cursor-wait ${
          isConnected
            ? 'bg-[#1E1B18] text-[#F7F3EB] hover:bg-[#352F29] shadow-sm'
            : 'bg-[#F7F3EB] text-[#1E1B18] border border-[#C9BEA9] hover:border-[#1E1B18] hover:bg-[#1E1B18] hover:text-[#F7F3EB]'
        }`}
      >
        {isConnecting ? (
          <Loader2 className="w-6 h-6 animate-spin" aria-hidden="true" />
        ) : isConnected ? (
          isMuted ? (
            <MicOff className="w-6 h-6" aria-hidden="true" />
          ) : (
            <Square className="w-5 h-5 fill-current" aria-hidden="true" />
          )
        ) : (
          <Mic className="w-6 h-6" aria-hidden="true" />
        )}
      </button>
    </div>
  );
};

'use client';

import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

type KineticDotsLoaderProps = {
  message?: string;
  delayedMessage?: string;
  delayMs?: number;
  className?: string;
  minHeight?: number | string;
};

export function KineticDotsLoader({
  message = 'Đang tải dữ liệu...',
  delayedMessage = 'Đang xử lý, có thể mất thêm vài giây.',
  delayMs = 6000,
  className,
  minHeight = 250,
}: KineticDotsLoaderProps) {
  const [showDelayedMessage, setShowDelayedMessage] = useState(false);
  const dots = 4;

  useEffect(() => {
    if (!delayedMessage || delayMs <= 0) return;

    const timer = window.setTimeout(() => {
      setShowDelayedMessage(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [delayMs, delayedMessage, message]);

  const statusMessage = showDelayedMessage && delayedMessage ? delayedMessage : message;

  return (
    <div
      className={cn('flex flex-col items-center justify-center bg-transparent p-8', className)}
      style={{ minHeight }}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div className="flex gap-5">
        {Array.from({ length: dots }).map((_, index) => (
          <div key={index} className="kinetic-dot-lane relative flex h-20 w-6 flex-col items-center justify-end">
            <div
              className="kinetic-dot-shell relative z-10 h-5 w-5"
              style={{ animationDelay: `${index * 0.15}s` }}
            >
              <div
                className="kinetic-dot h-full w-full rounded-full"
                style={{ animationDelay: `${index * 0.15}s` }}
              />
              <div className="absolute left-1 top-1 h-1.5 w-1.5 rounded-full bg-white/60 blur-[0.5px]" />
            </div>

            <div
              className="kinetic-ripple absolute bottom-0 h-3 w-10 rounded-[100%] border border-cyan-500/30 opacity-0"
              style={{ animationDelay: `${index * 0.15}s` }}
            />
            <div
              className="kinetic-shadow absolute -bottom-1 h-1.5 w-5 rounded-[100%] bg-cyan-500/40 blur-sm"
              style={{ animationDelay: `${index * 0.15}s` }}
            />
          </div>
        ))}
      </div>

      <p className="mt-8 select-none text-center text-xs font-medium text-slate-500">{statusMessage}</p>

      <style
        dangerouslySetInnerHTML={{
          __html: `
            @keyframes kinetic-gravity-bounce {
              0% { transform: translateY(0); animation-timing-function: cubic-bezier(0.33, 1, 0.68, 1); }
              50% { transform: translateY(-40px); animation-timing-function: cubic-bezier(0.32, 0, 0.67, 0); }
              100% { transform: translateY(0); }
            }

            @keyframes kinetic-rubber-morph {
              0% { transform: scale(1.4, 0.6); filter: hue-rotate(140deg); }
              5% { transform: scale(0.9, 1.1); filter: hue-rotate(90deg); }
              15% { transform: scale(1, 1); filter: hue-rotate(0deg); }
              50% { transform: scale(1, 1); filter: hue-rotate(0deg); }
              85% { transform: scale(0.9, 1.1); filter: hue-rotate(0deg); }
              100% { transform: scale(1.4, 0.6); filter: hue-rotate(140deg); }
            }

            @keyframes kinetic-shadow-breathe {
              0% { transform: scale(1.4); opacity: 0.6; filter: hue-rotate(140deg) blur(4px); }
              50% { transform: scale(0.5); opacity: 0.1; filter: hue-rotate(0deg) blur(4px); }
              100% { transform: scale(1.4); opacity: 0.6; filter: hue-rotate(140deg) blur(4px); }
            }

            @keyframes kinetic-ripple-expand {
              0% { transform: scale(0.5); opacity: 0; border-width: 4px; filter: hue-rotate(140deg); }
              5% { opacity: 0.8; filter: hue-rotate(140deg); }
              30% { transform: scale(1.5); opacity: 0; border-width: 0; filter: hue-rotate(0deg); }
              100% { transform: scale(1.5); opacity: 0; filter: hue-rotate(0deg); }
            }

            @keyframes kinetic-pulse-simplified {
              0%, 100% { opacity: 0.5; }
              50% { opacity: 1; }
            }

            .kinetic-dot-shell {
              animation: kinetic-gravity-bounce 1.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
              will-change: transform;
            }

            .kinetic-dot {
              background: linear-gradient(to bottom, #4ade80, #06b6d4);
              box-shadow: 0 0 15px rgba(6, 182, 212, 0.6);
              animation: kinetic-rubber-morph 1.4s linear infinite;
              will-change: transform;
            }

            .kinetic-ripple {
              animation: kinetic-ripple-expand 1.4s linear infinite;
            }

            .kinetic-shadow {
              animation: kinetic-shadow-breathe 1.4s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite;
            }

            @media (prefers-reduced-motion: reduce) {
              .kinetic-dot-shell,
              .kinetic-ripple,
              .kinetic-shadow {
                animation: none !important;
                transform: none !important;
              }

              .kinetic-dot {
                animation: kinetic-pulse-simplified 2.5s ease-in-out infinite !important;
                filter: none !important;
                transform: none !important;
              }

              .kinetic-ripple {
                opacity: 0 !important;
              }

              .kinetic-shadow {
                opacity: 0.3 !important;
              }
            }
          `,
        }}
      />
    </div>
  );
}

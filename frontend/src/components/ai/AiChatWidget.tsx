'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { AiChatPanel } from './AiChatPanel';
import { ReviewAILogo } from '../brand/ReviewAILogo';

export function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const wrapRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const isClosed = !open;
  const wrapClassName =
    'ai-chat-fab-wrap fixed bottom-6 right-6 z-50 ai-chat-fab-wrap--enter';
  const buttonClassName = `ai-chat-fab relative z-[1] flex h-14 w-14 items-center justify-center rounded-full group ${
    open
      ? 'ai-chat-fab--open bg-slate-950 text-white shadow-lg shadow-slate-900/20'
      : 'ai-chat-fab--closed bg-white shadow-lg shadow-emerald-500/15'
  }`;

  useEffect(() => {
    const wrap = wrapRef.current;
    const button = buttonRef.current;
    const pulse = wrap?.querySelector('.ai-chat-fab-pulse');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    console.log('[FAB debug]', {
      pathname,
      open,
      isClosed,
      pulseRendered: Boolean(pulse),
      wrapClassName: wrap?.className ?? wrapClassName,
      buttonClassName: button?.className ?? buttonClassName,
      pulseClassName: pulse?.className ?? null,
      wrapAnimation: wrap ? getComputedStyle(wrap).animation : null,
      pulseAnimation: pulse ? getComputedStyle(pulse).animation : null,
      buttonTransition: button ? getComputedStyle(button).transition : null,
      buttonTransform: button ? getComputedStyle(button).transform : null,
      prefersReducedMotion: reducedMotion,
    });
  }, [open, pathname, wrapClassName, buttonClassName, isClosed]);

  if (pathname === '/ai-assistant') return null;

  return (
    <>
      {open && (
        <div className="ai-chat-widget-panel fixed bottom-24 right-6 z-50 w-[min(420px,calc(100vw-2rem))] h-[min(560px,calc(100vh-8rem))] rounded-xl overflow-hidden shadow-2xl border border-outline-variant bg-white">
          <AiChatPanel compact showHeader onClose={() => setOpen(false)} />
        </div>
      )}

      <div ref={wrapRef} className={wrapClassName}>
        {isClosed && <span className="ai-chat-fab-pulse" aria-hidden />}
        <button
          ref={buttonRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          className={buttonClassName}
          aria-label={open ? 'Đóng trợ lý AI' : 'Mở trợ lý AI — tóm tắt nhanh'}
          aria-expanded={open}
        >
          {open ? (
            <X className="h-6 w-6 ai-chat-fab-icon transition-transform duration-200 group-hover:rotate-90" aria-hidden />
          ) : (
            <ReviewAILogo variant="icon" size="fab" label="Mở trợ lý AI" className="ai-chat-fab-icon" />
          )}
        </button>
      </div>
    </>
  );
}

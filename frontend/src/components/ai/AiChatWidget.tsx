'use client';

import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Sparkles, X } from 'lucide-react';
import { AiChatPanel } from './AiChatPanel';

export function AiChatWidget() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  if (pathname === '/ai-assistant') return null;

  return (
    <>
      {open && (
        <div className="ai-chat-widget-panel fixed bottom-24 right-6 z-50 w-[min(420px,calc(100vw-2rem))] h-[min(560px,calc(100vh-8rem))] rounded-xl overflow-hidden shadow-2xl border border-outline-variant">
          <AiChatPanel compact showHeader onClose={() => setOpen(false)} />
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`ai-chat-fab fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg shadow-sky-500/20 transition-all duration-200 hover:scale-105 hover:shadow-xl active:scale-95 group ${
          open
            ? 'bg-slate-950 shadow-slate-900/20'
            : 'bg-gradient-to-br from-emerald-500 via-cyan-500 to-indigo-500'
        }`}
        aria-label={open ? 'Đóng trợ lý AI' : 'Mở trợ lý AI — tóm tắt nhanh'}
        aria-expanded={open}
      >
        {open ? (
          <X className="h-6 w-6 transition-transform duration-200 group-hover:rotate-90" aria-hidden />
        ) : (
          <Sparkles className="h-6 w-6 transition-transform duration-200 group-hover:rotate-6 group-hover:scale-110" aria-hidden />
        )}
        {!open && (
          <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-white text-indigo-600 shadow-sm">
            <Sparkles className="h-3 w-3" aria-hidden />
          </span>
        )}
      </button>
    </>
  );
}

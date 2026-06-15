'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, CheckCircle2, Flag, RefreshCcw, Send, Sparkles, Square, X } from 'lucide-react';
import {
  QUICK_PROMPTS,
  WELCOME_MESSAGE,
  createMessage,
  type ChatMessage,
} from '../../lib/ai-assistant-mock';
import type { ChatReply } from '../../services/chat';

function renderMarkdownLite(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-bold text-on-surface">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part.split('\n').map((line, j, arr) => (
      <span key={`${i}-${j}`}>
        {line}
        {j < arr.length - 1 ? <br /> : null}
      </span>
    ));
  });
}

function getConfidenceTone(confidence: number) {
  if (confidence >= 70) return { bar: 'bg-emerald-500', text: 'text-emerald-700', label: 'Cao' };
  if (confidence >= 40) return { bar: 'bg-amber-500', text: 'text-amber-700', label: 'Cần kiểm tra' };
  return { bar: 'bg-rose-500', text: 'text-rose-700', label: 'Thấp' };
}

interface AiChatPanelProps {
  compact?: boolean;
  onClose?: () => void;
  showHeader?: boolean;
}

export function AiChatPanel({ compact = false, onClose, showHeader = true }: AiChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [lastPrompt, setLastPrompt] = useState('');
  const [reportingId, setReportingId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('');
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, typing]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const inputWarning =
    input.trim().length > 0 && input.trim().length < 5
      ? 'Câu hỏi hơi ngắn, thêm ngữ cảnh giúp AI trả lời tốt hơn.'
      : '';

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;

    setMessages((prev) => [...prev, createMessage('user', trimmed)]);
    setInput('');
    setLastPrompt(trimmed);
    setTyping(true);

    const controller = new AbortController();
    abortRef.current = controller;

    void (async () => {
      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ question: trimmed }),
          signal: controller.signal,
        });
        if (!response.ok) {
          const payload = (await response.json().catch(() => null)) as { error?: string } | null;
          throw new Error(payload?.error ?? 'Không thể lấy phản hồi AI. Vui lòng thử lại.');
        }
        const reply = (await response.json()) as ChatReply;
        setMessages((prev) => [
          ...prev,
          createMessage('assistant', reply.text, {
            links: reply.links,
            topics: reply.topics,
            confidence: reply.confidence,
            evidence: reply.evidence,
            isUserReply: true,
          }),
        ]);
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Không thể lấy phản hồi AI.';
        setMessages((prev) => [
          ...prev,
          createMessage('assistant', message, {
            error: true,
            topics: ['Recovery'],
            confidence: 0,
          }),
        ]);
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        if (!controller.signal.aborted) setTyping(false);
      }
    })();
  };

  const stopTyping = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setTyping(false);
    setMessages((prev) => [
      ...prev,
      createMessage('assistant', 'Đã dừng phân tích. Bạn có thể chỉnh câu hỏi và gửi lại khi sẵn sàng.'),
    ]);
  };

  const retryLastPrompt = () => {
    if (lastPrompt) sendMessage(lastPrompt);
  };

  const submitReport = (messageId: string) => {
    if (!reportReason.trim()) return;
    setMessages((prev) =>
      prev.map((msg) => (msg.id === messageId ? { ...msg, reported: true } : msg))
    );
    setReportingId(null);
    setReportReason('');
  };

  return (
    <div className={`flex flex-col bg-surface-container-lowest ${compact ? 'h-full' : 'min-h-[480px] rounded-xl border border-outline-variant shadow-xl'}`}>
      {showHeader && (
        <div className="flex items-center justify-between px-lg py-md border-b border-outline-variant bg-primary-container/5 shrink-0">
          <div className="flex items-center gap-sm min-w-0">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-500 via-cyan-500 to-indigo-500 shadow-sm shadow-sky-500/20">
              <Sparkles className="h-5 w-5 text-white" aria-hidden />
            </span>
            <div className="min-w-0">
              <p className="font-label-md font-bold text-on-surface truncate">Trợ lý ReviewAI</p>
              <p className="text-[11px] text-on-surface-variant truncate">Topic · confidence · evidence</p>
            </div>
          </div>
          <div className="flex items-center gap-xs shrink-0">
            {!compact && (
              <Link
                href="/ai-assistant"
                className="text-[12px] text-primary hover:underline px-sm py-xs"
                title="Mở toàn màn hình"
              >
                Mở rộng
              </Link>
            )}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-on-surface-variant hover:bg-surface-container-low"
                aria-label="Đóng"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            )}
          </div>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-md space-y-md min-h-0">
        {messages.map((msg) => {
          const confidenceTone =
            typeof msg.confidence === 'number' ? getConfidenceTone(msg.confidence) : null;

          return (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[92%] rounded-2xl px-md py-sm text-body-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary-container text-white rounded-br-sm'
                    : msg.error
                      ? 'bg-rose-50 border border-rose-200 text-on-surface rounded-bl-sm'
                      : 'bg-surface-container-low border border-outline-variant text-on-surface rounded-bl-sm'
                }`}
              >
                {renderMarkdownLite(msg.text)}
                {msg.role === 'assistant' &&
                  msg.isUserReply &&
                  (msg.topics || confidenceTone || msg.evidence) && (
                    <div className="mt-sm space-y-sm border-t border-outline-variant/50 pt-sm">
                      {msg.topics && msg.topics.length > 0 && (
                        <div className="flex flex-wrap gap-xs">
                          {msg.topics.map((topic) => (
                            <span
                              key={topic}
                              className="rounded-full border border-outline-variant bg-white px-sm py-[2px] text-[11px] font-label-md text-on-surface-variant"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      )}
                      {confidenceTone && typeof msg.confidence === 'number' && (
                        <div className="space-y-xs">
                          <div className="flex items-center justify-between gap-sm text-[11px] text-on-surface-variant">
                            <span>AI tự đánh giá</span>
                            <span className={confidenceTone.text}>
                              {confidenceTone.label} · {msg.confidence}%
                            </span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-surface-container-high">
                            <div
                              className={`h-full rounded-full ${confidenceTone.bar}`}
                              style={{ width: `${Math.max(0, Math.min(100, msg.confidence))}%` }}
                            />
                          </div>
                        </div>
                      )}
                      {msg.evidence && msg.evidence.length > 0 && (
                        <details className="rounded-lg border border-outline-variant bg-white px-sm py-xs">
                          <summary className="cursor-pointer text-[12px] font-label-md text-on-surface-variant">
                            Bằng chứng review ({msg.evidence.length})
                          </summary>
                          <ul className="mt-xs list-disc space-y-xs pl-md text-[12px] text-on-surface-variant">
                            {msg.evidence.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </details>
                      )}
                    </div>
                  )}
                {msg.links && msg.links.length > 0 && (
                  <div className="flex flex-wrap gap-xs mt-sm pt-sm border-t border-outline-variant/40">
                    {msg.links.map((link) => (
                      <Link
                        key={link.route}
                        href={link.route}
                        className="text-[12px] px-sm py-[2px] rounded-full bg-primary-container/10 text-primary-container font-label-md hover:bg-primary-container/20 transition-colors"
                        onClick={onClose}
                      >
                        {link.label} →
                      </Link>
                    ))}
                  </div>
                )}
                {msg.role === 'assistant' && (msg.isUserReply || msg.error) && (
                  <div className="mt-sm flex flex-wrap items-center gap-xs text-[11px]">
                    {msg.error ? (
                      <button
                        type="button"
                        onClick={retryLastPrompt}
                        disabled={!lastPrompt || typing}
                        className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-white px-sm py-[3px] text-on-surface-variant hover:text-primary-container disabled:opacity-40"
                      >
                        <RefreshCcw className="h-3 w-3" aria-hidden />
                        Thử lại
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setReportingId((id) => (id === msg.id ? null : msg.id))}
                        disabled={msg.reported}
                        className="inline-flex items-center gap-1 rounded-full border border-outline-variant bg-white px-sm py-[3px] text-on-surface-variant hover:text-primary-container disabled:opacity-70"
                      >
                        {msg.reported ? (
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" aria-hidden />
                        ) : (
                          <Flag className="h-3 w-3" aria-hidden />
                        )}
                        {msg.reported ? 'Đã báo cáo' : 'Câu trả lời chưa chính xác?'}
                      </button>
                    )}
                  </div>
                )}
                {reportingId === msg.id && (
                  <form
                    className="mt-sm space-y-xs rounded-lg border border-outline-variant bg-white p-sm"
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitReport(msg.id);
                    }}
                  >
                    <textarea
                      value={reportReason}
                      onChange={(e) => setReportReason(e.target.value)}
                      rows={2}
                      placeholder="Ghi lý do để team kiểm duyệt lại..."
                      className="w-full resize-none rounded-md border border-outline-variant px-sm py-xs text-[12px] text-on-surface outline-none focus:border-primary"
                    />
                    <div className="flex justify-end gap-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setReportingId(null);
                          setReportReason('');
                        }}
                        className="rounded-full px-sm py-[3px] text-[11px] text-on-surface-variant hover:bg-surface-container-low"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        disabled={!reportReason.trim()}
                        className="rounded-full bg-primary-container px-sm py-[3px] text-[11px] text-white disabled:opacity-40"
                      >
                        Gửi báo cáo
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          );
        })}
        {typing && (
          <div className="flex justify-start">
            <div className="bg-surface-container-low border border-outline-variant rounded-2xl rounded-bl-sm px-md py-sm">
              <div className="flex items-center gap-sm text-[12px] text-on-surface-variant">
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-outline rounded-full animate-bounce [animation-delay:0ms]" />
                  <span className="w-2 h-2 bg-outline rounded-full animate-bounce [animation-delay:150ms]" />
                  <span className="w-2 h-2 bg-outline rounded-full animate-bounce [animation-delay:300ms]" />
                </div>
                <span>Đang phân tích review...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-md border-t border-outline-variant shrink-0 space-y-sm bg-surface-container-lowest">
        <div className="flex flex-wrap gap-xs">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => sendMessage(prompt)}
              disabled={typing}
              className="text-[11px] px-sm py-[4px] rounded-full border border-outline-variant bg-surface-container-low text-on-surface-variant hover:border-primary-container hover:text-primary-container transition-colors disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
        {inputWarning && (
          <p className="flex items-center gap-xs text-[12px] text-amber-700">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
            {inputWarning}
          </p>
        )}
        <form
          className="flex gap-sm"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Hỏi: tóm tắt tuần này, review tiêu cực..."
            className="flex-1 px-md py-sm rounded-xl border border-outline-variant bg-white text-body-sm focus:ring-2 focus:ring-primary-container focus:border-primary outline-none"
            disabled={typing}
          />
          {typing && (
            <button
              type="button"
              onClick={stopTyping}
              className="inline-flex items-center justify-center px-sm py-sm rounded-xl border border-outline-variant bg-white text-on-surface-variant hover:text-primary-container shrink-0"
              aria-label="Dừng phân tích"
            >
              <Square className="h-4 w-4" aria-hidden />
            </button>
          )}
          <button
            type="submit"
            disabled={!input.trim() || typing}
            className="inline-flex items-center justify-center px-md py-sm bg-primary-container text-white rounded-xl hover:opacity-90 disabled:opacity-40 transition-opacity shrink-0"
            aria-label="Gửi"
          >
            <Send className="h-4 w-4" aria-hidden />
          </button>
        </form>
      </div>
    </div>
  );
}

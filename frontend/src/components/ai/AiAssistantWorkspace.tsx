'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Bot,
  CheckCircle2,
  Clock3,
  Database,
  ExternalLink,
  FileText,
  Flag,
  MessageSquareText,
  MoreHorizontal,
  Pencil,
  Pin,
  Plus,
  RefreshCcw,
  Search,
  Send,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import {
  QUICK_PROMPTS,
  WELCOME_MESSAGE,
  createMessage,
  type ChatMessage,
} from '../../lib/ai-assistant-mock';
import type { ChatReply } from '../../services/chat';
import type { SemanticReviewEvidence } from '../../types/schema';

const STORAGE_KEY = 'reviewai.aiAssistant.conversations.v1';

interface Conversation {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  pinned: boolean;
  messages: ChatMessage[];
}

type ChatSource = 'backend' | 'mock' | 'unknown';

function nowIso() {
  return new Date().toISOString();
}

function createConversation(title = 'Cuộc trò chuyện mới'): Conversation {
  const createdAt = nowIso();
  return {
    id: `conv-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title,
    createdAt,
    updatedAt: createdAt,
    pinned: false,
    messages: [
      createMessage('assistant', WELCOME_MESSAGE.text, {
        topics: ['Khởi động'],
        confidence: 100,
        source: 'unknown',
      }),
    ],
  };
}

function buildConversationTitle(question: string) {
  const clean = question.replace(/\s+/g, ' ').trim();
  if (!clean) return 'Cuộc trò chuyện mới';
  return clean.length > 52 ? `${clean.slice(0, 49).trim()}...` : clean;
}

function formatTime(value: string) {
  try {
    return new Intl.DateTimeFormat('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit',
    }).format(new Date(value));
  } catch {
    return '';
  }
}

function formatRelativeDay(value: string) {
  const date = new Date(value);
  const today = new Date();
  const startToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const startDate = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const diffDays = Math.round((startToday - startDate) / 86400000);

  if (diffDays <= 0) return 'Hôm nay';
  if (diffDays === 1) return 'Hôm qua';
  if (diffDays <= 7) return '7 ngày gần đây';
  return 'Cũ hơn';
}

function getConfidenceTone(confidence?: number) {
  if (typeof confidence !== 'number') {
    return { label: 'Chưa đánh giá', bar: 'bg-slate-300', text: 'text-slate-500' };
  }
  if (confidence >= 80) return { label: 'Cao', bar: 'bg-emerald-500', text: 'text-emerald-700' };
  if (confidence >= 55) return { label: 'Cần kiểm tra', bar: 'bg-amber-500', text: 'text-amber-700' };
  return { label: 'Thấp', bar: 'bg-rose-500', text: 'text-rose-700' };
}

function getSourceMeta(source?: ChatSource) {
  if (source === 'backend') {
    return {
      label: 'Backend',
      detail: 'Đang dùng dữ liệu khách sạn thật',
      className: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    };
  }
  if (source === 'mock') {
    return {
      label: 'Mock fallback',
      detail: 'Backend chưa trả dữ liệu, đang dùng dữ liệu mẫu',
      className: 'border-amber-200 bg-amber-50 text-amber-800',
    };
  }
  return {
    label: 'Sẵn sàng',
    detail: 'Đặt câu hỏi để kiểm tra dữ liệu',
    className: 'border-slate-200 bg-slate-50 text-slate-700',
  };
}

function renderInline(text: string) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-semibold text-slate-950">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

function AssistantText({ text }: { text: string }) {
  const lines = text.split('\n');

  return (
    <div className="space-y-2 text-sm leading-6 text-slate-700">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) return <div key={index} className="h-1" />;

        const bullet = line.match(/^[-•]\s+(.*)$/);
        const numbered = line.match(/^(\d+)\.\s+(.*)$/);
        const tableRow = line.startsWith('|');

        if (bullet) {
          return (
            <div key={index} className="flex gap-2">
              <span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
              <p>{renderInline(bullet[1])}</p>
            </div>
          );
        }

        if (numbered) {
          return (
            <div key={index} className="flex gap-2">
              <span className="mt-0.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-slate-100 px-1 text-[11px] font-semibold text-slate-600">
                {numbered[1]}
              </span>
              <p>{renderInline(numbered[2])}</p>
            </div>
          );
        }

        if (tableRow) {
          return (
            <p
              key={index}
              className="rounded-md bg-slate-50 px-2 py-1 font-mono text-[12px] text-slate-600"
            >
              {line}
            </p>
          );
        }

        return <p key={index}>{renderInline(line)}</p>;
      })}
    </div>
  );
}

function getLatestAssistant(messages: ChatMessage[]) {
  return [...messages].reverse().find((message) => message.role === 'assistant');
}

function getLatestUser(messages: ChatMessage[]) {
  return [...messages].reverse().find((message) => message.role === 'user');
}

function sortConversations(items: Conversation[]) {
  return [...items].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });
}

function groupConversations(items: Conversation[]) {
  const groups = new Map<string, Conversation[]>();
  for (const conversation of sortConversations(items)) {
    const group = conversation.pinned ? 'Đã ghim' : formatRelativeDay(conversation.updatedAt);
    groups.set(group, [...(groups.get(group) ?? []), conversation]);
  }
  return groups;
}

function safeParseConversations(value: string | null): Conversation[] | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as Conversation[];
    if (!Array.isArray(parsed) || parsed.length === 0) return null;
    return parsed.filter((item) => item && typeof item.id === 'string' && Array.isArray(item.messages));
  } catch {
    return null;
  }
}

function EvidenceReviewCard({ review }: { review: SemanticReviewEvidence }) {
  const rating = review.rating == null ? 'Chưa có điểm' : `${review.rating}/10`;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between gap-3">
        <p className="truncate text-xs font-semibold text-slate-800">
          {review.title || `Review ${review.id}`}
        </p>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">
          {rating}
        </span>
      </div>
      <p className="mt-2 line-clamp-4 text-xs leading-5 text-slate-600">{review.text}</p>
      <p className="mt-2 text-[11px] text-emerald-700">Độ liên quan {review.score.toFixed(2)}</p>
    </div>
  );
}

function MessageBubble({
  message,
  onRetry,
  onReport,
  retryDisabled,
}: {
  message: ChatMessage;
  onRetry: () => void;
  onReport: (messageId: string) => void;
  retryDisabled: boolean;
}) {
  const isUser = message.role === 'user';
  const confidenceTone = getConfidenceTone(message.confidence);
  const sourceMeta = getSourceMeta(message.source);

  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[min(760px,92%)] rounded-2xl px-4 py-3 shadow-sm ${
          isUser
            ? 'rounded-br-md bg-slate-950 text-white'
            : message.error
              ? 'rounded-bl-md border border-rose-200 bg-rose-50 text-slate-900'
              : 'rounded-bl-md border border-slate-200 bg-white text-slate-900'
        }`}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap text-sm leading-6">{message.text}</p>
        ) : (
          <>
            <div className="mb-3 flex items-center gap-2 text-xs">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                <Bot className="h-4 w-4" aria-hidden />
              </span>
              <span className="font-semibold text-slate-800">Trợ lý ReviewAI</span>
              {message.isUserReply && (
                <span className={`rounded-full border px-2 py-0.5 ${sourceMeta.className}`}>
                  {sourceMeta.label}
                </span>
              )}
            </div>

            <AssistantText text={message.text} />

            {message.isUserReply && (
              <div className="mt-4 space-y-3 border-t border-slate-200 pt-3">
                {(message.topics?.length || typeof message.confidence === 'number') && (
                  <div className="flex flex-wrap items-center gap-2">
                    {message.topics?.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600"
                      >
                        {topic}
                      </span>
                    ))}
                    {typeof message.confidence === 'number' && (
                      <span className={`rounded-full bg-white px-2.5 py-1 text-xs ${confidenceTone.text}`}>
                        Độ tin cậy {confidenceTone.label} · {message.confidence}%
                      </span>
                    )}
                  </div>
                )}

                {typeof message.confidence === 'number' && (
                  <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full ${confidenceTone.bar}`}
                      style={{ width: `${Math.max(0, Math.min(100, message.confidence))}%` }}
                    />
                  </div>
                )}

                {message.evidence && message.evidence.length > 0 && (
                  <details className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                    <summary className="cursor-pointer text-xs font-semibold text-slate-700">
                      Bằng chứng review ({message.evidence.length})
                    </summary>
                    <ul className="mt-2 space-y-2 text-xs leading-5 text-slate-600">
                      {message.evidence.map((item) => (
                        <li key={item} className="flex gap-2">
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                )}

                {message.links && message.links.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {message.links.map((link) => (
                      <Link
                        key={link.route}
                        href={link.route}
                        className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        {link.label}
                        <ExternalLink className="h-3 w-3" aria-hidden />
                      </Link>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap gap-2 text-xs">
                  {message.error ? (
                    <button
                      type="button"
                      onClick={onRetry}
                      disabled={retryDisabled}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600 hover:text-emerald-700 disabled:opacity-40"
                    >
                      <RefreshCcw className="h-3.5 w-3.5" aria-hidden />
                      Thử lại
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onReport(message.id)}
                      disabled={message.reported}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600 hover:text-emerald-700 disabled:opacity-70"
                    >
                      {message.reported ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden />
                      ) : (
                        <Flag className="h-3.5 w-3.5" aria-hidden />
                      )}
                      {message.reported ? 'Đã ghi nhận' : 'Báo cáo câu trả lời'}
                    </button>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {message.createdAt && (
          <p className={`mt-2 text-[11px] ${isUser ? 'text-white/60' : 'text-slate-400'}`}>
            {formatTime(message.createdAt)}
          </p>
        )}
      </div>
    </div>
  );
}

export function AiAssistantWorkspace() {
  const initialConversation = useMemo(() => createConversation(), []);
  const [conversations, setConversations] = useState<Conversation[]>([initialConversation]);
  const [activeConversationId, setActiveConversationId] = useState(initialConversation.id);
  const [search, setSearch] = useState('');
  const [input, setInput] = useState('');
  const [typingConversationId, setTypingConversationId] = useState<string | null>(null);
  const [lastPrompt, setLastPrompt] = useState('');
  const [hydrated, setHydrated] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      if (cancelled) return;
      const stored = safeParseConversations(window.localStorage.getItem(STORAGE_KEY));
      if (stored?.length) {
        setConversations(stored);
        setActiveConversationId(stored[0].id);
      }
      setHydrated(true);
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
  }, [conversations, hydrated]);

  const activeConversation =
    conversations.find((conversation) => conversation.id === activeConversationId) ??
    conversations[0] ??
    initialConversation;
  const latestAssistant = getLatestAssistant(activeConversation.messages);
  const latestUser = getLatestUser(activeConversation.messages);
  const sourceMeta = getSourceMeta(latestAssistant?.source);
  const confidenceTone = getConfidenceTone(latestAssistant?.confidence);
  const isTyping = typingConversationId === activeConversation.id;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [activeConversation.messages, isTyping]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const filteredConversations = conversations.filter((conversation) => {
    const term = search.trim().toLowerCase();
    if (!term) return true;
    return (
      conversation.title.toLowerCase().includes(term) ||
      conversation.messages.some((message) => message.text.toLowerCase().includes(term))
    );
  });

  const groupedConversations = groupConversations(filteredConversations);

  const updateConversation = (conversationId: string, updater: (item: Conversation) => Conversation) => {
    setConversations((prev) =>
      prev.map((conversation) => (conversation.id === conversationId ? updater(conversation) : conversation)),
    );
  };

  const appendMessage = (conversationId: string, message: ChatMessage) => {
    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      updatedAt: nowIso(),
      messages: [...conversation.messages, message],
    }));
  };

  const startNewConversation = () => {
    const next = createConversation();
    setConversations((prev) => [next, ...prev]);
    setActiveConversationId(next.id);
    setInput('');
  };

  const renameConversation = (conversation: Conversation) => {
    const nextTitle = window.prompt('Đổi tên cuộc trò chuyện', conversation.title)?.trim();
    if (!nextTitle) return;
    updateConversation(conversation.id, (item) => ({ ...item, title: nextTitle, updatedAt: nowIso() }));
  };

  const togglePin = (conversationId: string) => {
    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      pinned: !conversation.pinned,
      updatedAt: nowIso(),
    }));
  };

  const deleteConversation = (conversationId: string) => {
    setConversations((prev) => {
      const next = prev.filter((conversation) => conversation.id !== conversationId);
      if (next.length === 0) {
        const fresh = createConversation();
        setActiveConversationId(fresh.id);
        return [fresh];
      }
      if (activeConversationId === conversationId) {
        setActiveConversationId(next[0].id);
      }
      return next;
    });
  };

  const reportMessage = (messageId: string) => {
    updateConversation(activeConversation.id, (conversation) => ({
      ...conversation,
      messages: conversation.messages.map((message) =>
        message.id === messageId ? { ...message, reported: true } : message,
      ),
    }));
  };

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typingConversationId) return;

    const conversationId = activeConversation.id;
    const userMessage = createMessage('user', trimmed);
    const shouldRename =
      activeConversation.title === 'Cuộc trò chuyện mới' ||
      activeConversation.messages.filter((message) => message.role === 'user').length === 0;

    updateConversation(conversationId, (conversation) => ({
      ...conversation,
      title: shouldRename ? buildConversationTitle(trimmed) : conversation.title,
      updatedAt: nowIso(),
      messages: [...conversation.messages, userMessage],
    }));

    setInput('');
    setLastPrompt(trimmed);
    setTypingConversationId(conversationId);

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

        const source = (response.headers.get('x-data-source') as ChatSource | null) ?? 'unknown';
        const reply = (await response.json()) as ChatReply;
        appendMessage(
          conversationId,
          createMessage('assistant', reply.text, {
            links: reply.links,
            topics: reply.topics,
            confidence: reply.confidence,
            evidence: reply.evidence,
            evidenceReviews: reply.evidenceReviews,
            source,
            isUserReply: true,
          }),
        );
      } catch (error) {
        if (controller.signal.aborted) return;
        const message = error instanceof Error ? error.message : 'Không thể lấy phản hồi AI.';
        appendMessage(
          conversationId,
          createMessage('assistant', message, {
            error: true,
            topics: ['Recovery'],
            confidence: 0,
            source: 'unknown',
            isUserReply: true,
          }),
        );
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        if (!controller.signal.aborted) setTypingConversationId(null);
      }
    })();
  };

  const stopTyping = () => {
    const conversationId = typingConversationId ?? activeConversation.id;
    abortRef.current?.abort();
    abortRef.current = null;
    setTypingConversationId(null);
    appendMessage(
      conversationId,
      createMessage('assistant', 'Đã dừng phân tích. Bạn có thể chỉnh câu hỏi và gửi lại khi sẵn sàng.', {
        source: 'unknown',
      }),
    );
  };

  const retryLastPrompt = () => {
    if (lastPrompt) sendMessage(lastPrompt);
  };

  const evidenceReviews = latestAssistant?.evidenceReviews ?? [];
  const evidenceLines = latestAssistant?.evidence ?? [];
  const links = latestAssistant?.links ?? [];

  return (
    <div className="h-[calc(100vh-5.75rem)] min-h-[640px] w-full p-4 lg:p-6">
      <div className="grid h-full grid-cols-1 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_18px_60px_rgba(15,23,42,0.08)] lg:grid-cols-[280px_minmax(0,1fr)] xl:grid-cols-[280px_minmax(0,1fr)_320px]">
        <aside className="hidden min-h-0 flex-col border-r border-slate-200 bg-slate-50/80 lg:flex">
          <div className="border-b border-slate-200 p-4">
            <button
              type="button"
              onClick={startNewConversation}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-950 px-3 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" aria-hidden />
              Chat mới
            </button>
            <label className="mt-3 flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-500">
              <Search className="h-4 w-4" aria-hidden />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-slate-800 placeholder:text-slate-400 focus:ring-0"
                placeholder="Tìm lịch sử chat"
              />
            </label>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto p-3">
            {[...groupedConversations.entries()].map(([group, items]) => (
              <div key={group} className="mb-4">
                <p className="mb-2 px-2 text-[11px] font-semibold uppercase text-slate-500">{group}</p>
                <div className="space-y-1">
                  {items.map((conversation) => {
                    const active = conversation.id === activeConversation.id;
                    const assistant = getLatestAssistant(conversation.messages);
                    const evidenceCount =
                      (assistant?.evidence?.length ?? 0) + (assistant?.evidenceReviews?.length ?? 0);

                    return (
                      <div
                        key={conversation.id}
                        className={`group rounded-lg border ${
                          active
                            ? 'border-emerald-200 bg-white shadow-sm'
                            : 'border-transparent hover:border-slate-200 hover:bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setActiveConversationId(conversation.id)}
                          className="w-full px-3 py-2 text-left"
                        >
                          <div className="flex items-start gap-2">
                            <MessageSquareText
                              className={`mt-0.5 h-4 w-4 shrink-0 ${
                                active ? 'text-emerald-600' : 'text-slate-400'
                              }`}
                              aria-hidden
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-semibold text-slate-800">
                                {conversation.title}
                              </p>
                              <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
                                <span>{formatTime(conversation.updatedAt)}</span>
                                {evidenceCount > 0 && <span>{evidenceCount} bằng chứng</span>}
                              </div>
                            </div>
                          </div>
                        </button>
                        <div className="hidden items-center justify-end gap-1 px-2 pb-2 group-hover:flex">
                          <button
                            type="button"
                            onClick={() => togglePin(conversation.id)}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-emerald-700"
                            title={conversation.pinned ? 'Bỏ ghim' : 'Ghim'}
                          >
                            <Pin className="h-3.5 w-3.5" aria-hidden />
                          </button>
                          <button
                            type="button"
                            onClick={() => renameConversation(conversation)}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            title="Đổi tên"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteConversation(conversation.id)}
                            className="rounded-md p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                            title="Xóa"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}

            {filteredConversations.length === 0 && (
              <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-center text-sm text-slate-500">
                Không tìm thấy cuộc trò chuyện phù hợp.
              </div>
            )}
          </div>
        </aside>

        <main className="flex min-h-0 flex-col bg-slate-50/40">
          <header className="border-b border-slate-200 bg-white px-4 py-4 lg:px-6">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
                    <Sparkles className="h-5 w-5" aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <h1 className="truncate text-xl font-semibold text-slate-950">
                      {activeConversation.title}
                    </h1>
                    <p className="text-sm text-slate-500">
                      Hỏi về review, sentiment, issue và hành động ưu tiên.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 ${sourceMeta.className}`}>
                  <Database className="h-3.5 w-3.5" aria-hidden />
                  {sourceMeta.label}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-slate-600">
                  <Clock3 className="h-3.5 w-3.5" aria-hidden />
                  {formatTime(activeConversation.updatedAt)}
                </span>
              </div>
            </div>

            <div className="mt-4 flex gap-2 overflow-x-auto pb-1 lg:hidden">
              {sortConversations(conversations).slice(0, 8).map((conversation) => (
                <button
                  key={conversation.id}
                  type="button"
                  onClick={() => setActiveConversationId(conversation.id)}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-xs ${
                    conversation.id === activeConversation.id
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {conversation.title}
                </button>
              ))}
              <button
                type="button"
                onClick={startNewConversation}
                className="shrink-0 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700"
              >
                + Chat mới
              </button>
            </div>
          </header>

          <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-4 py-5 lg:px-6">
            <div className="mx-auto flex max-w-4xl flex-col gap-4">
              {activeConversation.messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  onRetry={retryLastPrompt}
                  onReport={reportMessage}
                  retryDisabled={!lastPrompt || Boolean(typingConversationId)}
                />
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-3 text-sm text-slate-500">
                      <div className="flex gap-1">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:0ms]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:150ms]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-500 [animation-delay:300ms]" />
                      </div>
                      Đang phân tích review và bằng chứng...
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <footer className="border-t border-slate-200 bg-white px-4 py-4 lg:px-6">
            <div className="mx-auto max-w-4xl">
              <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    disabled={Boolean(typingConversationId)}
                    className="shrink-0 rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800 disabled:opacity-50"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {input.trim().length > 0 && input.trim().length < 5 && (
                <p className="mb-2 flex items-center gap-2 text-xs text-amber-700">
                  <AlertCircle className="h-3.5 w-3.5" aria-hidden />
                  Câu hỏi hơi ngắn, thêm ngữ cảnh giúp AI trả lời chính xác hơn.
                </p>
              )}

              <form
                className="flex items-end gap-2 rounded-xl border border-slate-200 bg-slate-50 p-2 focus-within:border-emerald-300 focus-within:ring-4 focus-within:ring-emerald-100"
                onSubmit={(event) => {
                  event.preventDefault();
                  sendMessage(input);
                }}
              >
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' && !event.shiftKey) {
                      event.preventDefault();
                      sendMessage(input);
                    }
                  }}
                  rows={1}
                  placeholder="Hỏi: tóm tắt tuần này, review tiêu cực, vấn đề lặp lại..."
                  className="max-h-32 min-h-11 flex-1 resize-none border-0 bg-transparent px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:ring-0"
                  disabled={Boolean(typingConversationId)}
                />
                {typingConversationId ? (
                  <button
                    type="button"
                    onClick={stopTyping}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-950"
                    aria-label="Dừng phân tích"
                  >
                    <Square className="h-4 w-4" aria-hidden />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!input.trim()}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-500 text-white hover:bg-emerald-600 disabled:opacity-40"
                    aria-label="Gửi"
                  >
                    <Send className="h-4 w-4" aria-hidden />
                  </button>
                )}
              </form>
            </div>
          </footer>
        </main>

        <aside className="hidden min-h-0 flex-col border-l border-slate-200 bg-white xl:flex">
          <div className="border-b border-slate-200 p-4">
            <p className="text-sm font-semibold text-slate-950">Ngữ cảnh trả lời</p>
            <p className="mt-1 text-xs leading-5 text-slate-500">{sourceMeta.detail}</p>
          </div>

          <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
            <section className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-500">Độ tin cậy</p>
                  <p className={`mt-1 text-lg font-semibold ${confidenceTone.text}`}>
                    {latestAssistant?.confidence ?? '--'}{typeof latestAssistant?.confidence === 'number' ? '%' : ''}
                  </p>
                </div>
                <MoreHorizontal className="h-5 w-5 text-slate-400" aria-hidden />
              </div>
              <div className="mt-3 h-2 overflow-hidden rounded-full bg-white">
                <div
                  className={`h-full rounded-full ${confidenceTone.bar}`}
                  style={{ width: `${Math.max(0, Math.min(100, latestAssistant?.confidence ?? 0))}%` }}
                />
              </div>
            </section>

            <section>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">Chủ đề</p>
                <span className="text-xs text-slate-400">{latestAssistant?.topics?.length ?? 0}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {(latestAssistant?.topics ?? ['Chưa có câu trả lời']).map((topic) => (
                  <span
                    key={topic}
                    className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </section>

            <section>
              <p className="mb-2 text-sm font-semibold text-slate-900">Hành động nhanh</p>
              <div className="space-y-2">
                {(links.length > 0
                  ? links
                  : [
                      { label: 'Xem đánh giá', route: '/reviews' },
                      { label: 'Vấn đề lặp lại', route: '/recurring-issues' },
                      { label: 'Ưu tiên hành động', route: '/priorities' },
                    ]
                ).map((link) => (
                  <Link
                    key={link.route}
                    href={link.route}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-800"
                  >
                    <span>{link.label}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                  </Link>
                ))}
              </div>
            </section>

            <section>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">Review liên quan</p>
                <span className="text-xs text-slate-400">{evidenceReviews.length}</span>
              </div>
              <div className="space-y-2">
                {evidenceReviews.length > 0 ? (
                  evidenceReviews.slice(0, 4).map((review) => (
                    <EvidenceReviewCard key={review.id} review={review} />
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                    Khi backend trả semantic review, bằng chứng sẽ xuất hiện ở đây.
                  </div>
                )}
              </div>
            </section>

            <section>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-900">Bằng chứng tóm tắt</p>
                <span className="text-xs text-slate-400">{evidenceLines.length}</span>
              </div>
              <div className="space-y-2">
                {evidenceLines.length > 0 ? (
                  evidenceLines.slice(0, 5).map((item) => (
                    <div
                      key={item}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-600"
                    >
                      {item}
                    </div>
                  ))
                ) : (
                  <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 text-sm text-slate-500">
                    Chưa có bằng chứng cho cuộc trò chuyện này.
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-4 w-4 text-emerald-700" aria-hidden />
                <div>
                  <p className="text-sm font-semibold text-emerald-950">Câu hỏi gần nhất</p>
                  <p className="mt-1 text-xs leading-5 text-emerald-800">
                    {latestUser?.text ?? 'Chọn prompt hoặc nhập câu hỏi để bắt đầu phân tích.'}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </aside>
      </div>
    </div>
  );
}

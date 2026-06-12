'use client';

import { AiChatPanel } from '@/components/ai/AiChatPanel';

export function AiAssistantView() {
  return (
    <div className="p-lg max-w-4xl mx-auto w-full space-y-lg h-[calc(100vh-8rem)] flex flex-col">
      <header className="shrink-0">
        <h2 className="font-headline-lg text-on-surface">Trợ lý ReviewAI</h2>
        <p className="font-body-md text-on-surface-variant mt-xs max-w-2xl">
          Hỏi đáp nhanh về review, sentiment, cảnh báo và hành động ưu tiên, kèm chủ đề,
          confidence và bằng chứng review để kiểm tra nhanh.
        </p>
      </header>
      <div className="flex-1 min-h-0">
        <AiChatPanel showHeader={false} />
      </div>
    </div>
  );
}

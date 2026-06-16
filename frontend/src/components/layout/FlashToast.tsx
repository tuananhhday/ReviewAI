'use client';

import { useFlashMessage } from '@/lib/ui-feedback';

export function FlashToast() {
  const { message } = useFlashMessage();
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900 shadow-lg"
    >
      {message}
    </div>
  );
}

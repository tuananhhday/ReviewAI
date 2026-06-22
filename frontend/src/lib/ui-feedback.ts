import { useCallback, useEffect, useState } from 'react';

export function showFlashMessage(message: string, durationMs = 3200): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('reviewai-flash', { detail: { message, durationMs } }));
}

export function useFlashMessage() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ message: string; durationMs?: number }>).detail;
      if (!detail?.message) return;
      setMessage(detail.message);
      window.setTimeout(() => setMessage(null), detail.durationMs ?? 3200);
    };

    window.addEventListener('reviewai-flash', handler);
    return () => window.removeEventListener('reviewai-flash', handler);
  }, []);

  const flash = useCallback((text: string, durationMs?: number) => {
    showFlashMessage(text, durationMs);
  }, []);

  return { message, flash };
}

export async function runWithSyncFeedback(
  action: () => Promise<void> | void,
  successMessage = 'Dữ liệu đã được cập nhật thành công!',
): Promise<void> {
  await action();
  showFlashMessage(successMessage);
}

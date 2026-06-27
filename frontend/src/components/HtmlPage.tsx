'use client';

import { useEffect, useMemo, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import DOMPurify from 'dompurify';
import { loginWithCredentials, registerAccount } from '@/services/auth';
import {
  resolveRouteFromAnchor,
  resolveRouteFromButton,
  resolveRouteFromForm,
} from '@/lib/navigation';
import { showFlashMessage } from '@/lib/ui-feedback';

interface HtmlPageProps {
  html: string;
  className?: string;
}

function prepareStaticHtml(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/onclick="togglePlatform\(this\)"/g, 'data-action="toggle-platform"')
    .replace(
      /onclick="switchTab\('([a-z-]+)'\)"/g,
      'data-action="switch-analysis-tab" data-tab="$1"',
    )
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(
      /\s+(href|src|xlink:href|formaction)\s*=\s*(["'])\s*javascript:[\s\S]*?\2/gi,
      '',
    );
}

function sanitizeStaticHtml(html: string): string {
  const preparedHtml = prepareStaticHtml(html);
  if (typeof window === 'undefined') {
    return preparedHtml;
  }

  return DOMPurify.sanitize(preparedHtml, {
    ADD_ATTR: ['data-action', 'data-tab'],
  });
}

function setFormError(form: HTMLFormElement, message: string | null) {
  let box = form.querySelector('[data-auth-error]') as HTMLElement | null;
  if (!message) {
    box?.remove();
    return;
  }
  if (!box) {
    box = document.createElement('p');
    box.dataset.authError = 'true';
    box.className =
      'rounded-lg border border-rose-200 bg-rose-50 px-md py-sm text-body-sm font-body-sm text-rose-800';
    form.prepend(box);
  }
  box.textContent = message;
}

function setSubmitLoading(form: HTMLFormElement, loading: boolean) {
  const submit = form.querySelector('button[type="submit"]') as HTMLButtonElement | null;
  if (!submit) return;
  if (loading) {
    submit.dataset.originalText = submit.textContent ?? '';
    submit.disabled = true;
    submit.textContent = 'Đang xử lý…';
    submit.setAttribute('aria-busy', 'true');
  } else {
    submit.disabled = false;
    submit.textContent = submit.dataset.originalText ?? submit.textContent;
    submit.removeAttribute('aria-busy');
  }
}

function readInput(form: HTMLFormElement, name: string): string {
  const field = form.elements.namedItem(name) as HTMLInputElement | null;
  return field?.value?.trim() ?? '';
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function handleAuthSubmit(
  form: HTMLFormElement,
  pathname: string,
  router: ReturnType<typeof useRouter>,
): Promise<boolean> {
  if (pathname === '/login') {
    const email = readInput(form, 'email');
    const password = readInput(form, 'password');

    if (!email || !password) {
      setFormError(form, 'Vui lòng nhập email và mật khẩu.');
      return true;
    }
    if (!validateEmail(email)) {
      setFormError(form, 'Email không hợp lệ.');
      return true;
    }

    setFormError(form, null);
    setSubmitLoading(form, true);
    try {
      await loginWithCredentials(email, password);
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect');
      router.push(redirect && redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : '/dashboard');
    } catch (error) {
      setFormError(
        form,
        error instanceof Error ? error.message : 'Đăng nhập thất bại. Vui lòng thử lại.',
      );
    } finally {
      setSubmitLoading(form, false);
    }
    return true;
  }

  if (pathname === '/register') {
    const fullName = readInput(form, 'full_name');
    const email = readInput(form, 'email');
    const password = readInput(form, 'password');
    const confirmPassword = readInput(form, 'confirm_password');
    const terms = form.elements.namedItem('terms') as HTMLInputElement | null;

    if (!fullName || !email || !password) {
      setFormError(form, 'Vui lòng điền đầy đủ thông tin bắt buộc.');
      return true;
    }
    if (!validateEmail(email)) {
      setFormError(form, 'Email không hợp lệ.');
      return true;
    }
    if (password.length < 8) {
      setFormError(form, 'Mật khẩu phải có ít nhất 8 ký tự.');
      return true;
    }
    if (password !== confirmPassword) {
      setFormError(form, 'Mật khẩu xác nhận không khớp.');
      return true;
    }
    if (terms && !terms.checked) {
      setFormError(form, 'Vui lòng đồng ý điều khoản sử dụng.');
      return true;
    }

    setFormError(form, null);
    setSubmitLoading(form, true);
    try {
      await registerAccount({ fullName, email, password });
      router.push('/onboarding/connect');
    } catch (error) {
      setFormError(
        form,
        error instanceof Error ? error.message : 'Đăng ký thất bại. Vui lòng thử lại.',
      );
    } finally {
      setSubmitLoading(form, false);
    }
    return true;
  }

  return false;
}

function switchAnalysisTab(tab: string, container: HTMLElement) {
  const views = ['overview', 'aspect', 'platform', 'time'];
  views.forEach((view) => {
    const panel = container.querySelector(`#view-${view}`);
    if (panel) panel.classList.toggle('hidden', view !== tab);
    const btn = container.querySelector(`#tab-${view}`);
    if (btn) {
      const active = view === tab;
      btn.classList.toggle('text-primary', active);
      btn.classList.toggle('font-bold', active);
      btn.classList.toggle('border-b-2', active);
      btn.classList.toggle('border-primary', active);
      btn.classList.toggle('text-on-surface-variant', !active);
    }
  });
}

export function HtmlPage({ html, className }: HtmlPageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();
  const safeHtml = useMemo(() => sanitizeStaticHtml(html), [html]);
  const sanitizedHtmlProps = useMemo(
    () => ({
      // HTML comes from static app pages and is stripped/re-written before DOMPurify sanitization.
      ['dangerouslySetInnerHTML']: { __html: safeHtml },
    }),
    [safeHtml],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const revealElements = Array.from(container.querySelectorAll<HTMLElement>('[data-reveal]'));
    const shouldReduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let revealObserver: IntersectionObserver | null = null;
    let revealFrameId: number | null = null;
    let revealStartFrameId: number | null = null;

    if (revealElements.length > 0) {
      if (shouldReduceMotion || !('IntersectionObserver' in window)) {
        revealElements.forEach((element) => element.classList.add('is-revealed'));
      } else {
        container.classList.add('reveal-ready');

        revealFrameId = window.requestAnimationFrame(() => {
          revealStartFrameId = window.requestAnimationFrame(() => {
            revealObserver = new IntersectionObserver(
              (entries) => {
                entries.forEach((entry) => {
                  if (!entry.isIntersecting) return;
                  entry.target.classList.add('is-revealed');
                  revealObserver?.unobserve(entry.target);
                });
              },
              {
                rootMargin: '0px 0px -8% 0px',
                threshold: 0.14,
              },
            );
            revealElements.forEach((element) => revealObserver?.observe(element));
          });
        });
      }
    }

    const windowWithDemoHandlers = window as typeof window & {
      togglePlatform?: (button: HTMLButtonElement) => void;
      switchTab?: (tab: string) => void;
    };

    windowWithDemoHandlers.togglePlatform = (button: HTMLButtonElement) => {
      const card = button.closest('.platform-card');
      const status = card?.querySelector('span:not(.material-symbols-outlined)');
      const label = button.querySelector('span');
      const isConnected = card?.classList.toggle('is-connected') ?? false;

      if (status) {
        status.textContent = isConnected ? 'Đã kết nối' : 'Chưa kết nối';
      }
      if (label) {
        label.textContent = isConnected ? 'Đã kết nối' : 'Kết nối';
      }
    };

    windowWithDemoHandlers.switchTab = (tab: string) => {
      switchAnalysisTab(tab, container);
    };

    const go = (route: string, event?: Event) => {
      event?.preventDefault();
      router.push(route);
    };

    const handleClick = (event: MouseEvent) => {
      const target = event.target as Element;

      const permissionBtn = target.closest('[data-action="open-permissions"]');
      if (permissionBtn) {
        event.preventDefault();
        container.querySelector('#permission-modal')?.classList.remove('hidden');
        return;
      }

      const closeModal = target.closest('[data-action="close-modal"]');
      if (closeModal) {
        event.preventDefault();
        const modal = closeModal.closest('.permission-modal, #permission-modal');
        modal?.classList.add('hidden');
        return;
      }

      const platformToggle = target.closest(
        '[data-action="toggle-platform"]',
      ) as HTMLButtonElement | null;
      if (platformToggle) {
        event.preventDefault();
        windowWithDemoHandlers.togglePlatform?.(platformToggle);
        return;
      }

      const tabSwitch = target.closest('[data-action="switch-analysis-tab"]');
      if (tabSwitch) {
        event.preventDefault();
        const tab = tabSwitch.getAttribute('data-tab');
        if (tab) {
          windowWithDemoHandlers.switchTab?.(tab);
        }
        return;
      }

      const langBtn = target.closest('.login-language-switch button');
      if (langBtn) {
        event.preventDefault();
        const switchEl = langBtn.closest('.login-language-switch');
        switchEl?.querySelectorAll('button').forEach((btn) => btn.classList.remove('is-active'));
        langBtn.classList.add('is-active');
        showFlashMessage('Chuyển ngôn ngữ sẽ có trong bản cập nhật tiếp theo.');
        return;
      }

      const downloadBtn = target.closest('[data-action="download-pdf"]');
      if (downloadBtn) {
        event.preventDefault();
        const blob = new Blob(
          [
            'ReviewAI - Báo cáo ưu tiên hành động (PDF mô phỏng)\n\nTạo bởi ReviewAI Trí tuệ du lịch',
          ],
          { type: 'application/pdf' },
        );
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'reviewai-priorities-2024-05.pdf';
        a.click();
        URL.revokeObjectURL(url);
        return;
      }

      const passwordToggle = target.closest('[data-action="toggle-password"]');
      if (passwordToggle) {
        event.preventDefault();
        const wrapper = passwordToggle.parentElement;
        const input = wrapper?.querySelector('input[type="password"], input[type="text"]') as HTMLInputElement | null;
        const icon = passwordToggle.querySelector('[data-icon]') as HTMLElement | null;
        if (input) {
          const isHidden = input.type === 'password';
          input.type = isHidden ? 'text' : 'password';
          if (icon) {
            icon.textContent = isHidden ? 'visibility_off' : 'visibility';
            icon.dataset.icon = isHidden ? 'visibility_off' : 'visibility';
          }
        }
        return;
      }

      const tabBtn = target.closest('.tab-btn');
      if (tabBtn?.id?.startsWith('tab-')) {
        event.preventDefault();
        switchAnalysisTab(tabBtn.id.replace('tab-', ''), container);
        return;
      }

      const button = target.closest('button');
      if (button) {
        // Submit buttons on auth forms must not navigate on click — submit handler runs login/register first.
        if (
          button.getAttribute('type') === 'submit' &&
          button.closest('form') &&
          (pathname === '/login' || pathname === '/register')
        ) {
          return;
        }

        const route = resolveRouteFromButton(button, pathname);
        if (route) {
          go(route, event);
          return;
        }
      }

      const anchor = target.closest('a');
      if (!anchor) return;

      const href = anchor.getAttribute('href');
      if (href?.startsWith('http') || href?.startsWith('mailto:')) return;

      if (href?.startsWith('/')) {
        go(href, event);
        return;
      }

      const route = resolveRouteFromAnchor(anchor);
      if (route) go(route, event);
    };

    const handleSubmit = async (event: Event) => {
      const form = event.target as HTMLFormElement;
      if (form.tagName !== 'FORM') return;
      event.preventDefault();

      const handled = await handleAuthSubmit(form, pathname, router);
      if (handled) return;

      go(resolveRouteFromForm(form, pathname), event);
    };

    const handleSyncClick = (event: MouseEvent) => {
      const target = event.target as Element;
      const button = target.closest('button');
      if (!button) return;

      const icon = button.querySelector('[data-icon="sync"]');
      if (!icon) return;

      event.preventDefault();
      icon.classList.add('animate-spin');
      window.setTimeout(() => {
        icon.classList.remove('animate-spin');
        showFlashMessage('Dữ liệu đã được cập nhật thành công!');
      }, 2000);
    };

    container.addEventListener('click', handleClick);
    container.addEventListener('click', handleSyncClick);
    container.addEventListener('submit', handleSubmit, true);

    return () => {
      if (revealFrameId !== null) window.cancelAnimationFrame(revealFrameId);
      if (revealStartFrameId !== null) window.cancelAnimationFrame(revealStartFrameId);
      revealObserver?.disconnect();
      container.classList.remove('reveal-ready');
      delete windowWithDemoHandlers.togglePlatform;
      delete windowWithDemoHandlers.switchTab;
      container.removeEventListener('click', handleClick);
      container.removeEventListener('click', handleSyncClick);
      container.removeEventListener('submit', handleSubmit, true);
    };
  }, [router, pathname, safeHtml]);

  return (
    <div
      ref={containerRef}
      className={`reviewai-page ${className ?? ''}`}
      suppressHydrationWarning
      {...sanitizedHtmlProps}
    />
  );
}

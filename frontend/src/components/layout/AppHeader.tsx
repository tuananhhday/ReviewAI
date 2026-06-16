'use client';

import Link from 'next/link';
import { Bell, Moon, RefreshCw, Sun } from 'lucide-react';
import { useState } from 'react';
import { getPageTitle } from '../../config/app-nav';
import { ReviewAILogo } from '../brand/ReviewAILogo';
import { showFlashMessage } from '@/lib/ui-feedback';

interface AppHeaderProps {
  pageId: string;
  showSync?: boolean;
}

export function AppHeader({ pageId, showSync = true }: AppHeaderProps) {
  const title = getPageTitle(pageId);
  const [syncing, setSyncing] = useState(false);

  const toggleTheme = () => {
    const currentTheme = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = nextTheme;
    document.documentElement.style.colorScheme = nextTheme;
    localStorage.setItem('reviewai-theme', nextTheme);
  };

  const handleSync = () => {
    if (syncing) return;
    setSyncing(true);
    window.setTimeout(() => {
      setSyncing(false);
      showFlashMessage('Dữ liệu đã được cập nhật thành công!');
    }, 2000);
  };

  return (
    <header className="app-header">
      <nav aria-label="Breadcrumb" className="flex items-center text-on-surface-variant font-label-md min-w-0">
        <Link href="/" className="inline-flex items-center hover:opacity-90 transition-opacity shrink-0" aria-label="ReviewAI — Trang chủ">
          <ReviewAILogo variant="icon" size="xs" label="ReviewAI" />
        </Link>
        <span className="mx-2 shrink-0">/</span>
        <span className="text-primary font-bold truncate">{title}</span>
      </nav>

      <div className="flex items-center gap-lg shrink-0">
        <div className="flex gap-sm border-r border-outline-variant pr-lg">
          <Link
            href="/alerts"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low"
            aria-label="Trung tâm cảnh báo"
          >
            <Bell className="h-4 w-4" aria-hidden />
            <span className="absolute top-1 right-1 w-2 h-2 bg-error rounded-full" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            aria-label="Đổi giao diện sáng/tối"
            title="Đổi giao diện sáng/tối"
          >
            <Sun className="theme-toggle-icon theme-toggle-icon--light h-4 w-4" aria-hidden />
            <Moon className="theme-toggle-icon theme-toggle-icon--dark h-4 w-4" aria-hidden />
          </button>
        </div>

        {showSync && (
          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            aria-busy={syncing}
            className="bg-primary-container text-on-primary-container px-lg py-sm rounded-lg font-label-md flex items-center gap-sm hover:opacity-90 transition-all disabled:opacity-70"
          >
            <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} aria-hidden />
            {syncing ? 'Đang đồng bộ…' : 'Đồng bộ dữ liệu'}
          </button>
        )}
      </div>
    </header>
  );
}

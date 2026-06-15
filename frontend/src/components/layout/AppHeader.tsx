'use client';

import Link from 'next/link';
import { Bell, RefreshCw, Sun } from 'lucide-react';
import { getPageTitle } from '../../config/app-nav';
import { ReviewAILogo } from '../brand/ReviewAILogo';

interface AppHeaderProps {
  pageId: string;
  showSync?: boolean;
}

export function AppHeader({ pageId, showSync = true }: AppHeaderProps) {
  const title = getPageTitle(pageId);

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
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-container-low"
            aria-label="Giao diện"
          >
            <Sun className="h-4 w-4" aria-hidden />
          </button>
        </div>

        {showSync && (
          <button
            type="button"
            className="bg-primary-container text-on-primary-container px-lg py-sm rounded-lg font-label-md flex items-center gap-sm hover:opacity-90 transition-all"
          >
            <RefreshCw className="h-4 w-4" aria-hidden />
            Sync dữ liệu
          </button>
        )}
      </div>
    </header>
  );
}

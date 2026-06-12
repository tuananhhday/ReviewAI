'use client';

import { AppHeader } from './AppHeader';
import { AppSidebar } from './AppSidebar';
import { SidebarProvider } from './sidebar-context';
import { AiChatWidget } from '../ai/AiChatWidget';

export function AppLayoutShell({
  pageId,
  children,
  showSync = true,
}: {
  pageId: string;
  children: React.ReactNode;
  showSync?: boolean;
}) {
  return (
    <SidebarProvider>
      <div className="app-shell">
        <AppSidebar />
        <div className="app-main">
          <AppHeader pageId={pageId} showSync={showSync} />
          <div className="app-content">
            <div className="page-body">{children}</div>
          </div>
        </div>
        <AiChatWidget />
      </div>
    </SidebarProvider>
  );
}

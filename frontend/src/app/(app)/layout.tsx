'use client';

import { usePathname } from 'next/navigation';
import { AppLayoutShell } from '@/components/layout/AppLayout';
import { getPageIdFromPathname } from '@/lib/route-utils';

export default function AppGroupLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const pageId = getPageIdFromPathname(pathname);

  return <AppLayoutShell pageId={pageId}>{children}</AppLayoutShell>;
}

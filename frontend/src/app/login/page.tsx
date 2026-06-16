import type { Metadata } from 'next';
import { Suspense } from 'react';
import { HtmlPage } from '@/components/HtmlPage';
import { LoginAuthBanner } from '@/components/auth/LoginAuthBanner';
import { html, title } from '@/content/login';

export const metadata: Metadata = {
  title,
};

export default function Page() {
  return (
    <>
      <Suspense fallback={null}>
        <LoginAuthBanner />
      </Suspense>
      <HtmlPage html={html} />
    </>
  );
}

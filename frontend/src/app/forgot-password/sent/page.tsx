import type { Metadata } from 'next';
import { HtmlPage } from '@/components/HtmlPage';
import { html, title } from '@/content/forgot-password-sent';

export const metadata: Metadata = {
  title,
};

export default function Page() {
  return <HtmlPage html={html} />;
}

import type { Metadata } from 'next';
import { HtmlPage } from '@/components/HtmlPage';
import { html, title } from '@/content/reports-delete-success';

export const metadata: Metadata = {
  title,
};

export default function Page() {
  return <HtmlPage html={html} />;
}

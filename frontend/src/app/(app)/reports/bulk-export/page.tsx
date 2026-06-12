import type { Metadata } from 'next';
import { HtmlPage } from '@/components/HtmlPage';
import { html, title } from '@/content/reports-bulk-export';

export const metadata: Metadata = {
  title,
};

export default function Page() {
  return <HtmlPage html={html} />;
}

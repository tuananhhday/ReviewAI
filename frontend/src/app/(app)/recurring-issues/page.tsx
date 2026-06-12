import type { Metadata } from 'next';
import { RecurringIssuesHome } from '@/components/demo/IntelligenceWorkspace';

export const metadata: Metadata = {
  title: 'Vấn đề lặp lại',
};

export default function Page() {
  return <RecurringIssuesHome />;
}

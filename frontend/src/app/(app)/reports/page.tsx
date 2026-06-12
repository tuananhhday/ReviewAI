import type { Metadata } from 'next';
import { ReportsHome } from '@/components/demo/ReportsWorkspace';

export const metadata: Metadata = {
  title: 'Báo cáo',
};

export default function Page() {
  return <ReportsHome />;
}

import type { Metadata } from 'next';
import { ReportDetailHome } from '@/components/demo/ReportsWorkspace';

export const metadata: Metadata = {
  title: 'Báo cáo chi tiết',
};

export default function Page() {
  return <ReportDetailHome />;
}

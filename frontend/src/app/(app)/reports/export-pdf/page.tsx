import type { Metadata } from 'next';
import { ReportExportHome } from '@/components/demo/ReportsWorkspace';

export const metadata: Metadata = {
  title: 'Xuất báo cáo PDF',
};

export default function Page() {
  return <ReportExportHome />;
}

import type { Metadata } from 'next';
import { AlertsHome } from '@/components/demo/OperationsWorkspace';

export const metadata: Metadata = {
  title: 'Cảnh báo',
};

export default function Page() {
  return <AlertsHome />;
}

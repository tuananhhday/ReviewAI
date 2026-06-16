import type { Metadata } from 'next';
import { DashboardHome } from '@/components/demo/DashboardHome';

export const metadata: Metadata = {
  title: 'Bảng điều khiển',
};

export default function Page() {
  return <DashboardHome />;
}

import type { Metadata } from 'next';
import { SettingsHome } from '@/components/demo/AdminWorkspace';

export const metadata: Metadata = {
  title: 'Cài đặt hệ thống',
};

export default function Page() {
  return <SettingsHome />;
}

import type { Metadata } from 'next';
import { UsersHome } from '@/components/demo/AdminWorkspace';

export const metadata: Metadata = {
  title: 'Quản lý người dùng',
};

export default function Page() {
  return <UsersHome />;
}

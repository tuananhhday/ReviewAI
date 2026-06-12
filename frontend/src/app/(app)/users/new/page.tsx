import type { Metadata } from 'next';
import { NewUserHome } from '@/components/demo/AdminWorkspace';

export const metadata: Metadata = {
  title: 'Thêm người dùng',
};

export default function Page() {
  return <NewUserHome />;
}

import type { Metadata } from 'next';
import { PrioritiesHome } from '@/components/demo/OperationsWorkspace';

export const metadata: Metadata = {
  title: 'Ưu tiên hành động',
};

export default function Page() {
  return <PrioritiesHome />;
}

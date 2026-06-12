import type { Metadata } from 'next';
import { TrendsHome } from '@/components/demo/MarketWorkspace';

export const metadata: Metadata = {
  title: 'Xu hướng',
};

export default function Page() {
  return <TrendsHome />;
}

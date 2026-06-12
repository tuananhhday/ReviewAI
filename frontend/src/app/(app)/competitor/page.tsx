import type { Metadata } from 'next';
import { CompetitorHome } from '@/components/demo/MarketWorkspace';

export const metadata: Metadata = {
  title: 'So sánh đối thủ',
};

export default function Page() {
  return <CompetitorHome />;
}

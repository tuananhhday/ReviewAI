import type { Metadata } from 'next';
import { ReviewsHome } from '@/components/demo/ReviewWorkspace';

export const metadata: Metadata = {
  title: 'Danh sách review',
};

export default function Page() {
  return <ReviewsHome />;
}

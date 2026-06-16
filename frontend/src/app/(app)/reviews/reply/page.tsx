import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ReviewReplyHome } from '@/components/demo/ReviewWorkspace';

export const metadata: Metadata = {
  title: 'Phản hồi đánh giá AI',
};

export default function Page() {
  return (
    <Suspense fallback={null}>
      <ReviewReplyHome />
    </Suspense>
  );
}

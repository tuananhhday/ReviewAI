import type { Metadata } from 'next';
import { ReviewImportWizard } from '@/components/import/ReviewImportWizard';

export const metadata: Metadata = {
  title: 'Nhập đánh giá',
};

export default function Page() {
  return <ReviewImportWizard />;
}

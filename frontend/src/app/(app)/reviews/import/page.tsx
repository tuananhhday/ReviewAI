import type { Metadata } from 'next';
import { ReviewImportWizard } from '@/components/import/ReviewImportWizard';

export const metadata: Metadata = {
  title: 'Import review',
};

export default function Page() {
  return <ReviewImportWizard />;
}

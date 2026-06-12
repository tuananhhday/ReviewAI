import type { Metadata } from 'next';
import { AiAnalysisHome } from '@/components/demo/IntelligenceWorkspace';

export const metadata: Metadata = {
  title: 'Phân tích AI',
};

export default function Page() {
  return <AiAnalysisHome />;
}

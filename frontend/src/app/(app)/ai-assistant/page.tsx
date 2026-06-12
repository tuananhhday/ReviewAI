import type { Metadata } from 'next';
import { AiAssistantView } from '@/components/AiAssistantView';

export const metadata: Metadata = {
  title: 'Trợ lý AI',
};

export default function Page() {
  return <AiAssistantView />;
}

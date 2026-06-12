import type { Metadata } from 'next';
import { IntegrationsHome } from '@/components/demo/IntegrationWorkspace';

export const metadata: Metadata = {
  title: 'Tích hợp',
};

export default function Page() {
  return <IntegrationsHome />;
}

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP_DIR = path.resolve(__dirname, '../src/app');

const routes = [
  { id: 'landing', route: '/', layout: 'public' },
  { id: 'login', route: '/login', layout: 'public' },
  { id: 'login-google', route: '/login/google', layout: 'public' },
  { id: 'forgot-password', route: '/forgot-password', layout: 'public' },
  { id: 'forgot-password-sent', route: '/forgot-password/sent', layout: 'public' },
  { id: 'reset-password', route: '/reset-password', layout: 'public' },
  { id: 'register', route: '/register', layout: 'public' },
  { id: 'audiences', route: '/danh-cho-ai', layout: 'public' },
  { id: 'public-integrations', route: '/tich-hop', layout: 'public' },
  { id: 'onboarding-connect', route: '/onboarding/connect', layout: 'onboarding' },
  { id: 'onboarding-configure', route: '/onboarding/configure', layout: 'onboarding' },
  { id: 'onboarding-complete', route: '/onboarding/complete', layout: 'onboarding' },
  { id: 'dashboard', route: '/dashboard', layout: 'app' },
  { id: 'reviews', route: '/reviews', layout: 'app' },
  { id: 'review-reply', route: '/reviews/reply', layout: 'app' },
  { id: 'ai-analysis', route: '/ai-analysis', layout: 'app' },
  { id: 'recurring-issues', route: '/recurring-issues', layout: 'app' },
  { id: 'priorities', route: '/priorities', layout: 'app' },
  { id: 'trends', route: '/trends', layout: 'app' },
  { id: 'competitor', route: '/competitor', layout: 'app' },
  { id: 'settings', route: '/settings', layout: 'app' },
  { id: 'users', route: '/users', layout: 'app' },
  { id: 'users-new', route: '/users/new', layout: 'app' },
  { id: 'integrations', route: '/integrations', layout: 'app' },
  { id: 'reports', route: '/reports', layout: 'app' },
  { id: 'report-detail', route: '/reports/detail', layout: 'app' },
  { id: 'reports-bulk-delete', route: '/reports/bulk-delete', layout: 'app' },
  { id: 'reports-bulk-export', route: '/reports/bulk-export', layout: 'app' },
  { id: 'reports-confirm-delete', route: '/reports/confirm-delete', layout: 'app' },
  { id: 'reports-delete-success', route: '/reports/delete-success', layout: 'app' },
  { id: 'alerts', route: '/alerts', layout: 'app' },
  { id: 'reports-export-pdf', route: '/reports/export-pdf', layout: 'app' },
];

function routeToPageDir(route, layout) {
  if (route === '/') return APP_DIR;
  const segment = route.replace(/^\//, '');
  if (layout === 'app') {
    return path.join(APP_DIR, '(app)', segment);
  }
  return path.join(APP_DIR, segment);
}

function makeContentPage(id) {
  return `import type { Metadata } from 'next';
import { HtmlPage } from '@/components/HtmlPage';
import { html, title } from '@/content/${id}';

export const metadata: Metadata = {
  title,
};

export default function Page() {
  return <HtmlPage html={html} />;
}
`;
}

for (const { id, route, layout } of routes) {
  const dir = routeToPageDir(route, layout);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'page.tsx'), makeContentPage(id));
  console.log(`Generated ${path.relative(APP_DIR, dir)}/page.tsx`);
}

// AI assistant — React page
const aiDir = path.join(APP_DIR, '(app)', 'ai-assistant');
fs.mkdirSync(aiDir, { recursive: true });
fs.writeFileSync(
  path.join(aiDir, 'page.tsx'),
  `import type { Metadata } from 'next';
import { AiAssistantView } from '@/components/AiAssistantView';

export const metadata: Metadata = {
  title: 'Trợ lý AI',
};

export default function Page() {
  return <AiAssistantView />;
}
`,
);

console.log('Generated (app)/ai-assistant/page.tsx');

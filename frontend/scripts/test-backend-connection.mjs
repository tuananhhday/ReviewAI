#!/usr/bin/env node
/**
 * Smoke test for the ReviewAI stack.
 *
 * Verifies, in layers, that data flows from the backend through the Next.js
 * proxy routes and into the rendered pages — and that the mock fallback still
 * works when the backend is offline.
 *
 * Layers:
 *   1. Backend API direct  (login -> token -> protected endpoint)
 *   2. Frontend proxy      (/api/* routes + x-data-source header)
 *   3. Frontend pages      (server-rendered HTML responds 200)
 *   4. Data source report  (backend vs mock fallback)
 *
 * Usage:
 *   node scripts/test-backend-connection.mjs
 *
 * Env (all optional):
 *   BACKEND_URL     default http://localhost:3005
 *   FRONTEND_URL    default http://localhost:3000
 *   ADMIN_EMAIL     default admin@ai20k.com
 *   ADMIN_PASSWORD  default 123456
 *   EXPECT_SOURCE   'backend' | 'mock' (assert every proxy matches if set)
 */

const BACKEND_URL = (process.env.BACKEND_URL ?? 'http://localhost:3005').replace(/\/+$/, '');
const FRONTEND_URL = (process.env.FRONTEND_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
const ADMIN_EMAIL = process.env.ADMIN_EMAIL ?? 'admin@ai20k.com';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? '123456';
const EXPECT_SOURCE = process.env.EXPECT_SOURCE ?? null;
const TIMEOUT_MS = Number(process.env.SMOKE_TIMEOUT_MS ?? 15000);

const PROXY_ROUTES = [
  { path: '/api/reviews', label: 'reviews', minItems: 1 },
  { path: '/api/dashboard/issues', label: 'issues' },
  { path: '/api/dashboard/trends', label: 'trends' },
  { path: '/api/recommendations', label: 'recommendations' },
  { path: '/api/analysis', label: 'analysis' },
  { path: '/api/dashboard', label: 'dashboard' },
];

const PAGES = ['/dashboard', '/reviews', '/recurring-issues', '/priorities', '/reviews/import', '/ai-assistant'];

const color = {
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  cyan: (s) => `\x1b[36m${s}\x1b[0m`,
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
};

const results = [];
let backendOnline = false;
const sourceTally = { backend: 0, mock: 0 };

function record(name, ok, detail = '', { warn = false } = {}) {
  results.push({ name, ok, detail, warn });
  const tag = ok ? color.green('PASS') : warn ? color.yellow('WARN') : color.red('FAIL');
  const line = `  [${tag}] ${name}${detail ? color.dim(` — ${detail}`) : ''}`;
  console.log(line);
}

async function request(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const response = await fetch(url, { ...options, signal: controller.signal });
    return { ok: true, response };
  } catch (error) {
    return { ok: false, error };
  } finally {
    clearTimeout(timer);
  }
}

function section(title) {
  console.log('\n' + color.bold(color.cyan(title)));
}

async function testBackendDirect() {
  section('Layer 1 · Backend API direct');

  const login = await request(`${BACKEND_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  });

  if (!login.ok || !login.response.ok) {
    const reason = login.ok ? `HTTP ${login.response.status}` : login.error.message;
    record('POST /api/auth/login', false, `${reason} (backend treated as offline)`, { warn: true });
    return null;
  }

  const data = await login.response.json().catch(() => ({}));
  const token = data.accessToken ?? data.access_token ?? null;
  if (!token) {
    record('POST /api/auth/login', false, 'no accessToken in response');
    return null;
  }
  record('POST /api/auth/login', true, 'token received');
  backendOnline = true;

  const orgs = await request(`${BACKEND_URL}/api/organizations`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (orgs.ok && orgs.response.ok) {
    const body = await orgs.response.json().catch(() => null);
    const count = Array.isArray(body) ? body.length : Array.isArray(body?.data) ? body.data.length : '?';
    record('GET /api/organizations (auth)', true, `${count} org(s)`);
  } else {
    const reason = orgs.ok ? `HTTP ${orgs.response.status}` : orgs.error.message;
    record('GET /api/organizations (auth)', false, reason);
  }
  return token;
}

async function testProxyRoutes(token) {
  section('Layer 2 · Frontend proxy routes (x-data-source)');

  for (const route of PROXY_ROUTES) {
    const headers = {};
    if (token) {
      headers['Cookie'] = `reviewai-auth-token=${encodeURIComponent(token)}`;
    }
    const res = await request(`${FRONTEND_URL}${route.path}`, { headers });
    if (!res.ok) {
      record(`GET ${route.path}`, false, res.error.message);
      continue;
    }
    if (!res.response.ok) {
      record(`GET ${route.path}`, false, `HTTP ${res.response.status}`);
      continue;
    }

    const source = res.response.headers.get('x-data-source') ?? 'unknown';
    if (source === 'backend' || source === 'mock') sourceTally[source] += 1;

    const body = await res.response.json().catch(() => null);
    const items = Array.isArray(body) ? body.length : null;
    const detail = `source=${source}${items !== null ? `, ${items} item(s)` : ''}`;

    let ok = source !== 'unknown';
    let warn = false;
    if (EXPECT_SOURCE && source !== EXPECT_SOURCE) {
      ok = false;
    }
    if (route.minItems && items !== null && items < route.minItems && source === 'backend') {
      ok = false;
      warn = true;
    }
    record(`GET ${route.path}`, ok, detail, { warn });
  }
}

async function testPages(token) {
  section('Layer 3 · Frontend pages render');

  for (const page of PAGES) {
    const headers = {};
    if (token) {
      headers['Cookie'] = `reviewai-auth-token=${encodeURIComponent(token)}`;
    }
    const res = await request(`${FRONTEND_URL}${page}`, { headers });
    if (!res.ok) {
      record(`GET ${page}`, false, res.error.message);
      continue;
    }
    const html = await res.response.text().catch(() => '');
    const ok = res.response.ok && html.length > 500;
    record(`GET ${page}`, ok, ok ? `HTTP 200, ${html.length} bytes` : `HTTP ${res.response.status}`);
  }
}

function reportDataSource() {
  section('Layer 4 · Data source summary');
  const total = sourceTally.backend + sourceTally.mock;
  console.log(`  ${color.dim('backend:')} ${sourceTally.backend}   ${color.dim('mock:')} ${sourceTally.mock}   ${color.dim('of')} ${total} proxy route(s)`);

  if (EXPECT_SOURCE) {
    const ok = (EXPECT_SOURCE === 'backend' ? sourceTally.mock : sourceTally.backend) === 0 && total > 0;
    record(`EXPECT_SOURCE=${EXPECT_SOURCE}`, ok, ok ? 'all routes matched' : 'some routes did not match');
    return;
  }

  if (backendOnline && sourceTally.backend > 0) {
    record('Live backend data detected', true, `${sourceTally.backend} route(s) served from backend`);
  } else if (!backendOnline && sourceTally.mock === total && total > 0) {
    record('Mock fallback active (backend offline)', true, 'all proxy routes degraded to mock');
  } else if (backendOnline && sourceTally.backend === 0) {
    record('Backend online but proxies returned mock', false, 'check BACKEND_API_URL / hotel id in frontend env', { warn: true });
  } else {
    record('Data source consistency', total > 0, total > 0 ? 'mixed sources' : 'no proxy data');
  }
}

async function main() {
  console.log(color.bold('\nReviewAI smoke test'));
  console.log(color.dim(`  backend:  ${BACKEND_URL}`));
  console.log(color.dim(`  frontend: ${FRONTEND_URL}`));
  if (EXPECT_SOURCE) console.log(color.dim(`  expecting source: ${EXPECT_SOURCE}`));

  const token = await testBackendDirect();
  await testProxyRoutes(token);
  await testPages(token);
  reportDataSource();

  const failed = results.filter((r) => !r.ok && !r.warn);
  const warned = results.filter((r) => !r.ok && r.warn);
  const passed = results.filter((r) => r.ok);

  console.log('\n' + color.bold('Summary'));
  console.log(`  ${color.green(`${passed.length} passed`)}, ${color.yellow(`${warned.length} warning`)}, ${color.red(`${failed.length} failed`)}`);

  if (failed.length > 0) {
    console.log(color.red('\nSmoke test FAILED'));
    process.exit(1);
  }
  console.log(color.green('\nSmoke test OK'));
}

main().catch((error) => {
  console.error(color.red(`\nUnexpected error: ${error?.message ?? error}`));
  process.exit(1);
});

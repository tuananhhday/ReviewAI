import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STITCH_DIR = path.resolve(__dirname, '../../stitch_reviewai_tourism_intelligence_platform');
const OUT_DIR = path.resolve(__dirname, '../src/content');

const PAGE_MAP = [
  { folder: 'trang_gi_i_thi_u_reviewai', route: '/', id: 'landing', title: 'ReviewAI - Trang giới thiệu', layout: 'public' },
  { folder: 'ng_nh_p_reviewai', route: '/login', id: 'login', title: 'Đăng nhập', layout: 'public' },
  { folder: 'ng_k_reviewai', route: '/register', id: 'register', title: 'Đăng ký', layout: 'public' },
  { folder: 'dashboard_reviewai', route: '/dashboard', id: 'dashboard', title: 'Dashboard', layout: 'app' },
  { folder: 'danh_s_ch_nh_gi_reviewai', route: '/reviews', id: 'reviews', title: 'Danh sách đánh giá', layout: 'app' },
  { folder: 'ph_n_t_ch_ai_reviewai', route: '/ai-analysis', id: 'ai-analysis', title: 'Phân tích AI', layout: 'app' },
  { folder: 'v_n_l_p_l_i_reviewai', route: '/recurring-issues', id: 'recurring-issues', title: 'Vấn đề lặp lại', layout: 'app' },
  { folder: 'u_ti_n_h_nh_ng_reviewai', route: '/priorities', id: 'priorities', title: 'Ưu tiên hành động', layout: 'app' },
  { folder: 'xu_h_ng_reviewai', route: '/trends', id: 'trends', title: 'Xu hướng', layout: 'app' },
  { folder: 'so_s_nh_i_th_reviewai', route: '/competitor', id: 'competitor', title: 'So sánh đối thủ', layout: 'app' },
  { folder: 'c_i_t_h_th_ng_reviewai', route: '/settings', id: 'settings', title: 'Cài đặt hệ thống', layout: 'app' },
  { folder: 'qu_n_l_ng_i_d_ng_reviewai', route: '/users', id: 'users', title: 'Quản lý người dùng', layout: 'app' },
  { folder: 'th_m_ng_i_d_ng_m_i_reviewai', route: '/users/new', id: 'users-new', title: 'Thêm người dùng mới', layout: 'app' },
  { folder: 'k_t_n_i_n_n_t_ng_reviewai', route: '/integrations', id: 'integrations', title: 'Kết nối nền tảng', layout: 'app' },
  { folder: 'l_ch_s_b_o_c_o_reviewai', route: '/reports', id: 'reports', title: 'Lịch sử báo cáo', layout: 'app' },
  { folder: 'b_o_c_o_chi_ti_t_reviewai', route: '/reports/detail', id: 'report-detail', title: 'Báo cáo chi tiết', layout: 'app' },
  { folder: 'onboarding_k_t_n_i_n_n_t_ng', route: '/onboarding/connect', id: 'onboarding-connect', title: 'Onboarding - Kết nối', layout: 'onboarding' },
  { folder: 'onboarding_c_u_h_nh_h_th_ng', route: '/onboarding/configure', id: 'onboarding-configure', title: 'Onboarding - Cấu hình', layout: 'onboarding' },
  { folder: 'onboarding_ho_n_t_t', route: '/onboarding/complete', id: 'onboarding-complete', title: 'Onboarding - Hoàn tất', layout: 'onboarding' },
  { folder: 'l_ch_s_b_o_c_o_x_a_h_ng_lo_t_reviewai', route: '/reports/bulk-delete', id: 'reports-bulk-delete', title: 'Xóa hàng loạt', layout: 'app' },
  { folder: 'l_ch_s_b_o_c_o_xu_t_h_ng_lo_t_reviewai', route: '/reports/bulk-export', id: 'reports-bulk-export', title: 'Xuất hàng loạt', layout: 'app' },
  { folder: 'l_ch_s_b_o_c_o_x_c_nh_n_x_a_reviewai', route: '/reports/confirm-delete', id: 'reports-confirm-delete', title: 'Xác nhận xóa', layout: 'app' },
  { folder: 'l_ch_s_b_o_c_o_th_ng_b_o_x_a_th_nh_c_ng_reviewai', route: '/reports/delete-success', id: 'reports-delete-success', title: 'Xóa thành công', layout: 'app' },
];

const EXTRA_PAGES = [
  { route: '/alerts', id: 'alerts', title: 'Trung tâm cảnh báo', layout: 'app' },
  { route: '/reviews/reply', id: 'review-reply', title: 'Phản hồi review bằng AI', layout: 'app' },
  { route: '/reports/export-pdf', id: 'reports-export-pdf', title: 'Xuất báo cáo PDF', layout: 'app' },
  { route: '/ai-assistant', id: 'ai-assistant', title: 'Trợ lý AI', layout: 'app' },
];

const NAV_ICON_ROUTES = {
  dashboard: '/dashboard',
  rate_review: '/reviews',
  psychology: '/ai-analysis',
  report_problem: '/recurring-issues',
  trending_up: '/trends',
  compare_arrows: '/competitor',
  priority_high: '/priorities',
  settings: '/settings',
  group: '/users',
  person_add: '/users/new',
  hub: '/integrations',
  description: '/reports',
  analytics: '/reports',
  history: '/reports',
  link: '/integrations',
  leaderboard: '/',
};

function applyAnchorTextLinks(html) {
  return html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, (anchor) => {
    let updated = anchor;

    if (/ReviewAI/.test(anchor) && !/data-icon=/.test(anchor)) {
      updated = updated
        .replace(/href="#"/g, 'href="/"')
        .replace(/href='#'/g, "href='/'");
    }

    if (/>\s*Dashboard\s*</.test(anchor) || />\s*Dashboard\s*$/i.test(anchor)) {
      updated = updated
        .replace(/href="#"/g, 'href="/dashboard"')
        .replace(/href='#'/g, "href='/dashboard'");
    }

    if (/>\s*Demo\s*</.test(anchor)) {
      updated = updated
        .replace(/href="#"/g, 'href="/dashboard"')
        .replace(/href='#'/g, "href='/dashboard'");
    }

    if (/Đăng nhập/.test(anchor) && !/Quên mật khẩu/.test(anchor)) {
      updated = updated
        .replace(/href="#"/g, 'href="/login"')
        .replace(/href='#'/g, "href='/login'");
    }

    if (/Dùng thử miễn phí|Đăng ký ngay|Bắt đầu miễn phí/.test(anchor)) {
      updated = updated
        .replace(/href="#"/g, 'href="/register"')
        .replace(/href='#'/g, "href='/register'");
    }

    return updated;
  });
}

function applyButtonRoutes(html, pageId) {
  const buttonRoutes = [
    [/^Đăng nhập$/i, '/login'],
    [/Dùng thử miễn phí/i, '/register'],
    [/Bắt đầu miễn phí/i, '/register'],
    [/Xem demo/i, '/dashboard'],
    [/Bắt đầu sử dụng Dashboard/i, '/dashboard'],
  ];

  const pageRoutes = {
    'onboarding-connect': [
      [/Tiếp tục/i, '/onboarding/configure'],
      [/Quay lại/i, '/register'],
    ],
    'onboarding-configure': [
      [/Tiếp tục/i, '/onboarding/complete'],
      [/Quay lại/i, '/onboarding/connect'],
    ],
  };

  const routes = [...buttonRoutes, ...(pageRoutes[pageId] ?? [])];

  return html.replace(/<button\b([^>]*)>([\s\S]*?)<\/button>/gi, (full, attrs, inner) => {
    if (attrs.includes('data-route=')) return full;

    if (/type="submit"/.test(attrs) || /type='submit'/.test(attrs)) {
      const submitRoute =
        pageId === 'login'
          ? '/dashboard'
          : pageId === 'register'
            ? '/onboarding/connect'
            : pageId === 'onboarding-configure'
              ? '/onboarding/complete'
              : '/dashboard';
      return `<button${attrs} data-route="${submitRoute}">${inner}</button>`;
    }

    const text = inner.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [pattern, route] of routes) {
      if (pattern.test(text)) {
        return `<button${attrs} data-route="${route}">${inner}</button>`;
      }
    }

    return full;
  });
}

function applyInteractiveFixes(html) {
  return html
    .replace(/\sdisabled=""/g, '')
    .replace(/\sdisabled/g, '')
    .replace(/cursor-not-allowed/g, 'cursor-pointer')
    .replace(/id="btn-continue"/g, 'id="btn-continue" data-route="/onboarding/configure"');
}

function extractBody(html) {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  if (!bodyMatch) return '';
  let body = bodyMatch[1];
  body = body.replace(/<script[\s\S]*?<\/script>/gi, '');
  return body.trim();
}

function applyNavLinks(html) {
  return html.replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, (anchor) => {
    for (const [icon, route] of Object.entries(NAV_ICON_ROUTES)) {
      if (anchor.includes(`data-icon="${icon}"`)) {
        return anchor
          .replace(/href="#"/g, `href="${route}"`)
          .replace(/href='#'/g, `href='${route}'`);
      }
    }
    return anchor;
  });
}

function stripAppShell(html, pageId) {
  if (pageId === 'users-new') {
    const modalMatch = html.match(/<!-- Modal Overlay -->[\s\S]*/i);
    if (modalMatch) {
      return modalMatch[0]
        .replace(/class="fixed inset-0 z-50 flex items-center justify-center p-gutter"/, 'class="flex justify-center p-lg"')
        .replace(/class="absolute inset-0 bg-on-background\/60 backdrop-blur-sm"/, 'class="hidden"')
        .trim();
    }
  }

  let result = html;
  result = result.replace(/<aside\b[\s\S]*?<\/aside>/gi, '');
  result = result.replace(
    /<nav\b[^>]*class="[^"]*\bfixed\b[^"]*\bw-sidebar-width\b[^"]*"[\s\S]*?<\/nav>/gi,
    ''
  );
  result = result.replace(
    /<nav\b[^>]*class="[^"]*\bw-sidebar-width\b[^"]*\bfixed\b[^"]*"[\s\S]*?<\/nav>/gi,
    ''
  );

  const mainMatch = result.match(/<main\b[^>]*>([\s\S]*)<\/main>/i);
  if (mainMatch) {
    let inner = mainMatch[1];
    inner = inner.replace(/^\s*(<!--[\s\S]*?-->\s*)+/g, '');
    inner = inner.replace(/<header\b[^>]*>[\s\S]*?<\/header>/i, '');
    inner = inner
      .replace(/\bml-sidebar-width\b/g, '')
      .replace(/\bgrayscale-\[0\.2\]\b/g, '')
      .replace(/\bopacity-40\b/g, '')
      .replace(/\bpointer-events-none\b/g, '');
    return inner.trim();
  }

  return result
    .replace(/\bml-sidebar-width\b/g, '')
    .replace(/^\s*(<!--[\s\S]*?-->\s*)+/g, '')
    .trim();
}

function applyLayoutFixes(html) {
  return html;
}

function applyCommonLinks(html, pageId) {
  let result = html;
  result = applyAnchorTextLinks(result);
  result = applyNavLinks(result);
  result = applyButtonRoutes(result, pageId);
  result = applyInteractiveFixes(result);
  result = applyLayoutFixes(result);
  return result;
}

function escapeTemplate(str) {
  return str.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

fs.mkdirSync(OUT_DIR, { recursive: true });

const manifest = [];

for (const page of PAGE_MAP) {
  const htmlPath = path.join(STITCH_DIR, page.folder, 'code.html');
  if (!fs.existsSync(htmlPath)) {
    console.warn(`Missing: ${htmlPath}`);
    continue;
  }
  const raw = fs.readFileSync(htmlPath, 'utf-8');
  let body = extractBody(raw);
  body = applyCommonLinks(body, page.id);
  if (page.layout === 'app') {
    body = stripAppShell(body, page.id);
  }
  const outPath = path.join(OUT_DIR, `${page.id}.ts`);
  fs.writeFileSync(
    outPath,
    `export const layout = ${JSON.stringify(page.layout)};\nexport const title = ${JSON.stringify(page.title)};\nexport const html = \`${escapeTemplate(body)}\`;\n`
  );
  manifest.push(page);
  console.log(`Converted: ${page.id} -> ${page.route}`);
}

for (const page of EXTRA_PAGES) {
  if (!manifest.some((p) => p.id === page.id)) {
    manifest.push(page);
    console.log(`Registered manual page: ${page.id} -> ${page.route}`);
  }
}

fs.writeFileSync(
  path.resolve(__dirname, '../src/config/routes.ts'),
  `export type PageLayout = 'public' | 'onboarding' | 'app';

export interface PageRoute {
  id: string;
  route: string;
  title: string;
  layout: PageLayout;
}

export const routes: PageRoute[] = ${JSON.stringify(
    manifest.map(({ id, route, title, layout }) => ({ id, route, title, layout })),
    null,
    2
  )};
`
);

console.log(`Done. ${manifest.length} pages converted.`);

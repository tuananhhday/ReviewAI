/** ReviewAI brand assets — icon-only for split wordmark; full images kept for app shell. */
export const BRAND_ASSETS = {
  icon: '/brand/icon.png',
  logoLight: '/brand/logo-light.png',
  logoDark: '/brand/logo-dark.png',
} as const;

export type BrandLogoVariant = 'icon' | 'full-light' | 'full-dark';
export type BrandLogoSize = 'xs' | 'sm' | 'md' | 'lg' | 'fab' | 'header' | 'footer' | 'auth' | 'sidebar';
export type BrandWordmarkTheme = 'light' | 'dark';
export type BrandWordmarkSize = 'header' | 'auth' | 'footer';

const SIZE_CLASS: Record<BrandLogoSize, string> = {
  xs: 'reviewai-brand-icon--xs',
  sm: 'reviewai-brand-icon--sm',
  md: 'reviewai-brand-icon--md',
  lg: 'reviewai-brand-icon--lg',
  fab: 'reviewai-brand-icon--fab',
  header: 'reviewai-brand--header',
  footer: 'reviewai-brand--footer',
  auth: 'reviewai-brand--auth',
  sidebar: 'reviewai-brand--sidebar',
};

const WORDMARK_ICON_CLASS: Record<BrandWordmarkSize, string> = {
  header: 'reviewai-brand-icon--header-mark',
  auth: 'reviewai-brand-icon--auth-mark',
  footer: 'reviewai-brand-icon--footer-mark',
};

function assetFor(variant: BrandLogoVariant): string {
  if (variant === 'icon') return BRAND_ASSETS.icon;
  if (variant === 'full-dark') return BRAND_ASSETS.logoDark;
  return BRAND_ASSETS.logoLight;
}

/** Icon + HTML text wordmark for public/auth pages (post-login app shell keeps full image). */
export function brandWordmarkHtml(
  theme: BrandWordmarkTheme,
  size: BrandWordmarkSize,
  options?: { href?: string; label?: string },
): string {
  const label = options?.label ?? 'ReviewAI';
  const themeClass = theme === 'dark' ? 'reviewai-wordmark--dark' : 'reviewai-wordmark--light';
  const sizeClass = `reviewai-wordmark--${size}`;
  const iconClass = WORDMARK_ICON_CLASS[size];

  const inner = `<span class="reviewai-wordmark ${themeClass} ${sizeClass}">
  <span class="reviewai-brand-icon ${iconClass}" aria-hidden="true">
    <img src="${BRAND_ASSETS.icon}" alt="" decoding="async"/>
  </span>
  <span class="reviewai-wordmark-text">
    <span class="reviewai-wordmark-name"><span class="reviewai-wordmark-review">Review</span><span class="reviewai-wordmark-ai">AI</span></span>
    <span class="reviewai-wordmark-tagline">AI-Powered Tourism Intelligence</span>
  </span>
</span>`;

  if (options?.href) {
    return `<a href="${options.href}" class="inline-flex shrink-0 no-underline" aria-label="${label} — Trang chủ">${inner}</a>`;
  }
  return inner;
}

/** HTML snippet for Stitch content pages (HtmlPage). */
export function brandLogoHtml(
  variant: BrandLogoVariant,
  size: BrandLogoSize,
  options?: { href?: string; className?: string; label?: string },
): string {
  const src = assetFor(variant);
  const label = options?.label ?? 'ReviewAI';
  const extra = options?.className ? ` ${options.className}` : '';
  const isIcon = variant === 'icon';
  const sizeClass = SIZE_CLASS[size];

  const inner = isIcon
    ? `<span class="reviewai-brand-icon ${sizeClass}${extra}"><img src="${src}" alt="${label}" width="40" height="40" decoding="async"/></span>`
    : `<span class="reviewai-brand ${sizeClass}${extra}"><img src="${src}" alt="${label}" decoding="async"/></span>`;

  if (options?.href) {
    return `<a href="${options.href}" class="inline-flex shrink-0" aria-label="${label}">${inner}</a>`;
  }
  return inner;
}

/** Public page header: icon + HTML wordmark on light background. */
export const BRAND_HEADER_HTML = brandWordmarkHtml('light', 'header', {
  href: '/',
  label: 'ReviewAI',
});

/** Public footer: compact icon + HTML wordmark. */
export const BRAND_FOOTER_HTML = brandWordmarkHtml('light', 'footer', {
  label: 'ReviewAI',
});

/** Auth left panel (dark background): icon + HTML wordmark with white text. */
export const BRAND_AUTH_HTML = brandWordmarkHtml('dark', 'auth', {
  label: 'ReviewAI',
});

/** App shell footers — giữ ảnh full logo (trang sau đăng nhập). */
export const BRAND_FOOTER_WORDMARK_HTML = brandLogoHtml('full-light', 'footer', {
  label: 'ReviewAI',
});

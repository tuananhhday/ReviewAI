import Link from 'next/link';
import { cn } from '@/lib/utils';
import { BRAND_ASSETS, type BrandLogoSize, type BrandLogoVariant } from '@/lib/brand';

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

function assetFor(variant: BrandLogoVariant): string {
  if (variant === 'icon') return BRAND_ASSETS.icon;
  if (variant === 'full-dark') return BRAND_ASSETS.logoDark;
  return BRAND_ASSETS.logoLight;
}

interface ReviewAILogoProps {
  variant?: BrandLogoVariant;
  size?: BrandLogoSize;
  href?: string;
  className?: string;
  label?: string;
}

export function ReviewAILogo({
  variant = 'full-light',
  size = 'header',
  href,
  className,
  label = 'ReviewAI',
}: ReviewAILogoProps) {
  const src = assetFor(variant);
  const isIcon = variant === 'icon';

  const content = isIcon ? (
    <span
      className={cn('reviewai-brand-icon', SIZE_CLASS[size], className)}
      aria-hidden={href ? true : undefined}
    >
      <img src={src} alt={label} width={40} height={40} decoding="async" />
    </span>
  ) : (
    <span className={cn('reviewai-brand', SIZE_CLASS[size], className)}>
      <img src={src} alt={label} decoding="async" />
    </span>
  );

  if (href) {
    return (
      <Link href={href} className="inline-flex shrink-0 items-center" aria-label={label}>
        {content}
      </Link>
    );
  }

  return content;
}

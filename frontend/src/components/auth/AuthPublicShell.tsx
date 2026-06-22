'use client';

import Link from 'next/link';
import { BRAND_AUTH_HTML } from '@/lib/brand';

type AuthPublicShellProps = {
  title: string;
  subtitle: string;
  featureItems: Array<{ icon: string; text: string }>;
  heroTitle: React.ReactNode;
  heroDescription: string;
  children: React.ReactNode;
};

export function AuthPublicShell({
  title,
  subtitle,
  featureItems,
  heroTitle,
  heroDescription,
  children,
}: AuthPublicShellProps) {
  return (
    <main className="login-page min-h-screen flex flex-col md:flex-row">
      <section className="login-left-panel md:w-[40%] bg-on-secondary-fixed text-on-secondary p-lg md:p-3xl flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-primary opacity-10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
        <div className="login-left-visual" aria-hidden="true">
          <div className="login-ai-node login-ai-node-a" />
          <div className="login-ai-node login-ai-node-b" />
          <div className="login-ai-node login-ai-node-c" />
        </div>
        <div className="relative z-10 login-left-content">
          <div className="mb-3xl" dangerouslySetInnerHTML={{ __html: BRAND_AUTH_HTML }} />
          <h1 className="font-display-lg text-display-lg-mobile md:text-display-lg mb-lg leading-tight">{heroTitle}</h1>
          <p className="font-body-lg text-body-lg text-surface-variant/80 mb-2xl max-w-md">{heroDescription}</p>
          <ul className="space-y-md">
            {featureItems.map((item) => (
              <li key={item.text} className="login-feature-chip flex items-center gap-md p-md glass-effect rounded-xl">
                <span className="material-symbols-outlined text-primary-fixed" data-icon={item.icon}>
                  {item.icon}
                </span>
                <span className="font-label-md text-label-md">{item.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="login-form-panel md:w-[60%] bg-surface-container-lowest flex items-center justify-center p-lg md:p-3xl relative">
        <div className="w-full max-w-md space-y-2xl">
          <div className="text-center md:text-left">
            <Link
              href="/login"
              className="inline-flex items-center gap-xs text-label-md font-label-md text-on-surface-variant hover:text-primary transition-colors mb-lg"
            >
              <span className="material-symbols-outlined text-base" data-icon="arrow_back">
                arrow_back
              </span>
              Quay lại đăng nhập
            </Link>
            <h2 className="font-headline-lg text-headline-lg text-on-surface mb-xs">{title}</h2>
            <p className="font-body-md text-body-md text-on-surface-variant">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </main>
  );
}

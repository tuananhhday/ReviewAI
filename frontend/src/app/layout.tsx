import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';
import '@/styles/stitch-components.css';

export const metadata: Metadata = {
  title: {
    default: 'ReviewAI Trí tuệ du lịch',
    template: '%s | ReviewAI Trí tuệ du lịch',
  },
  description: 'Nền tảng phân tích phản hồi du lịch dành cho khách sạn và resort',
  icons: {
    icon: '/brand/icon.png',
    apple: '/brand/icon.png',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <Script id="reviewai-theme-init" strategy="beforeInteractive">
          {`
try {
  const storedTheme = localStorage.getItem('reviewai-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  const theme = storedTheme === 'dark' || (!storedTheme && prefersDark) ? 'dark' : 'light';
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
} catch (_) {}
          `}
        </Script>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500;1,600&family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}

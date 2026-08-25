import type { Metadata, Viewport } from 'next';
import { Inter, Outfit } from 'next/font/google';

import {
  ThemeProvider,
  themeInitScript,
} from '@/components/providers/theme-provider';
import { ToastProvider } from '@/components/ui/toast';
import './globals.css';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-display',
  display: 'swap',
});

const SITE_NAME = 'PitchPK';
const SITE_DESCRIPTION =
  'PitchPK connects Pakistani founders with angel investors and venture funds through structured pitches and private, confidential deal rooms.';

export const metadata: Metadata = {
  metadataBase: new URL('https://pitchpk.app'),
  title: {
    default: `${SITE_NAME} — Startup & Investor Marketplace for Pakistan`,
    template: `%s · ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'Pakistan startups',
    'angel investors Pakistan',
    'venture capital',
    'startup funding',
    'pitch deck',
  ],
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    title: `${SITE_NAME} — Where founders meet capital`,
    description: SITE_DESCRIPTION,
    locale: 'en_PK',
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} — Where founders meet capital`,
    description: SITE_DESCRIPTION,
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/icon.svg',
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#faf9f7' },
    { media: '(prefers-color-scheme: dark)', color: '#101513' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body
        suppressHydrationWarning
        className="min-h-dvh bg-background font-sans text-foreground antialiased"
      >
        {/* Applies the stored theme before first paint so dark-mode users
            never see a white flash. Must stay inline and synchronous. */}
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />

        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-200 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-primary-foreground"
        >
          Skip to content
        </a>

        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import Navbar from '@/components/layout/Navbar';
import { ToastProvider } from '@/components/ui/Toast';
import { SessionProvider } from '@/lib/session';

export const metadata: Metadata = {
  title: { default: 'Volentify - Humanitarian Disaster Intelligence Platform', template: '%s · Volentify' },
  description:
    'India’s open-source humanitarian disaster intelligence platform. Real-time incident triage, offline BLE mesh reporting, IMD cyclone tracking, storm surge forecasting, and autonomous volunteer-need matching.',
  applicationName: 'Volentify',
  keywords: [
    'disaster intelligence platform',
    'humanitarian response India',
    'cyclone tracking IMD',
    'offline BLE mesh network',
    'disaster volunteer dispatch',
    'flood hazard mapping',
    'incident triage NLP',
    'emergency shelter locator India',
    'NDRF SDRF coordination',
    'storm surge prediction',
    'disaster relief management',
    'crisis response software',
    'open source disaster tech',
    'mesh network emergency app',
    'humanitarian logistics India',
  ],
  authors: [{ name: 'Volentify Research Team', url: 'https://github.com/thehimanshubansal/Volentify' }],
  creator: 'Volentify',
  publisher: 'Volentify',
  category: 'humanitarian emergency response',
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://volentify.vercel.app'),
  alternates: {
    canonical: 'https://volentify.vercel.app',
  },
  verification: {
    google: 'cAey7oi4SGPPnR1HxUopvh_YkHnutRfOz0Nw4X_vPb4',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    title: 'Volentify - Humanitarian Disaster Intelligence Platform',
    description:
      'India’s open-source humanitarian disaster intelligence platform. Real-time incident triage, offline BLE mesh reporting, IMD cyclone tracking, and autonomous volunteer dispatch.',
    url: 'https://volentify.vercel.app',
    siteName: 'Volentify',
    locale: 'en_IN',
    type: 'website',
    images: [
      {
        url: '/brand/volentify-logo-on-dark-1200.png',
        width: 1200,
        height: 630,
        alt: 'Volentify - Humanitarian Disaster Intelligence Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Volentify - Humanitarian Disaster Intelligence Platform',
    description:
      'India’s open-source humanitarian disaster intelligence platform. Real-time incident triage, offline BLE mesh reporting, IMD cyclone tracking, and autonomous volunteer dispatch.',
    images: ['/brand/volentify-logo-on-dark-1200.png'],
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      '@id': 'https://volentify.vercel.app/#webapp',
      name: 'Volentify',
      alternateName: 'Volentify Disaster Intelligence Platform',
      url: 'https://volentify.vercel.app',
      description:
        'India’s open-source humanitarian disaster intelligence platform. Real-time incident triage, offline BLE mesh reporting, IMD cyclone tracking, storm surge forecasting, and autonomous volunteer-need matching.',
      applicationCategory: 'EmergencyApplication, HumanitarianApplication',
      operatingSystem: 'Web, Android',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
    },
    {
      '@type': 'Organization',
      '@id': 'https://volentify.vercel.app/#organization',
      name: 'Volentify',
      url: 'https://volentify.vercel.app',
      logo: 'https://volentify.vercel.app/brand/volentify-mark-512.png',
      sameAs: ['https://github.com/thehimanshubansal/Volentify'],
    },
    {
      '@type': 'WebSite',
      '@id': 'https://volentify.vercel.app/#website',
      url: 'https://volentify.vercel.app',
      name: 'Volentify',
      publisher: { '@id': 'https://volentify.vercel.app/#organization' },
    },
  ],
};

export const viewport: Viewport = { themeColor: '#07080a', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="google-site-verification" content="cAey7oi4SGPPnR1HxUopvh_YkHnutRfOz0Nw4X_vPb4" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&display=swap"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body className="flex min-h-screen flex-col">
        <SessionProvider>
          <ToastProvider>
            <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-signal focus:px-3 focus:py-2 focus:text-ink">
              Skip to content
            </a>
            <Navbar />
            <div id="main" className="flex flex-1 flex-col">{children}</div>
          </ToastProvider>
        </SessionProvider>
        <Analytics />
      </body>
    </html>
  );
}

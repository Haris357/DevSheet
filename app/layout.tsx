import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: {
    default: 'DevSheet - The Cheat Sheet for Any Developer',
    template: '%s | DevSheet',
  },
  description:
    'Analyze GitHub profiles and discover developers. Get clean, readable summaries of any developer\'s work, languages, and popular projects.',
  keywords: [
    'github',
    'developer',
    'profile',
    'analyzer',
    'portfolio',
    'coding',
    'programming',
    'github profile',
    'developer search',
    'programming languages',
  ],
  authors: [{ name: 'DevSheet' }],
  creator: 'DevSheet',
  metadataBase: new URL('https://devsheet.dev'),
  openGraph: {
    title: 'DevSheet - The Cheat Sheet for Any Developer',
    description: 'Analyze GitHub profiles and discover developers. Get clean, readable summaries of any developer\'s work.',
    type: 'website',
    locale: 'en_US',
    siteName: 'DevSheet',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DevSheet - The Cheat Sheet for Any Developer',
    description: 'Analyze GitHub profiles and discover developers',
    creator: '@devsheet',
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
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-touch-icon.png',
  },
  manifest: '/manifest.json',
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  },
  themeColor: '#f8f6f1',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="antialiased">
      <head>
        <link rel="preconnect" href="https://api.github.com" />
        <link rel="dns-prefetch" href="https://api.github.com" />
        <link rel="preconnect" href="https://avatars.githubusercontent.com" />
        <link rel="dns-prefetch" href="https://avatars.githubusercontent.com" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="min-h-screen bg-[var(--bg-primary)]">{children}</body>
    </html>
  );
}

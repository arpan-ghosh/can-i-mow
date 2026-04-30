import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import Script from 'next/script';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CookieConsent from '@/components/shared/CookieConsent';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: {
    default: 'Can I Mow? - Check If You Can Mow Your Lawn Right Now',
    template: '%s | Can I Mow?',
  },
  description:
    'Find out if weather conditions are right to mow your lawn. Check rain, wind, temperature, and daylight for your location.',
  metadataBase: new URL('https://canimow.com'),
  alternates: {
    canonical: 'https://canimow.com',
  },
  keywords: [
    'mow lawn', 'lawn mowing', 'can I mow', 'mowing weather',
    'lawn care', 'grass cutting', 'weather check', 'yard work',
  ],
  openGraph: {
    title: 'Can I Mow? - Should You Mow Your Lawn Right Now?',
    description:
      'Enter your location and find out if conditions are right to mow your lawn today.',
    siteName: 'Can I Mow?',
    type: 'website',
    url: 'https://canimow.com',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Can I Mow? - Check Mowing Conditions',
    description:
      'Enter your location and find out if conditions are right to mow your lawn today.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CookieConsent />
        <Analytics />
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5698304121711166"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}

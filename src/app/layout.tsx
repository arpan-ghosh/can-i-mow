import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import './globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Can I Mow? - Check If You Can Mow Your Lawn Right Now',
  description:
    'Find out if weather conditions are right to mow your lawn. Check rain, wind, temperature, and daylight for your location.',
  metadataBase: new URL('https://canimow.com'),
  alternates: {
    canonical: 'https://canimow.com',
  },
  openGraph: {
    title: 'Can I Mow? - Should You Mow Your Lawn Right Now?',
    description:
      'Enter your location and find out if conditions are right to mow your lawn today.',
    siteName: 'Can I Mow?',
    type: 'website',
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
      </body>
    </html>
  );
}

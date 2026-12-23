import type { Metadata } from 'next';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';

// The original home page, kept for reference. Search engines should use "/".
export const metadata: Metadata = {
  title: 'Classic site',
  robots: { index: false, follow: true },
};

export default function OldLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </>
  );
}

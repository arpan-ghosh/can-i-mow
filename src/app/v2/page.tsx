import type { Metadata } from 'next';
import MowApp from '@/components/v2/MowApp';

// Preview of the redesign: keep it out of search until it replaces the home page.
export const metadata: Metadata = {
  title: { absolute: 'Can I Mow? Mowing conditions for your lawn' },
  robots: { index: false, follow: true },
};

export default function V2Page() {
  return <MowApp />;
}

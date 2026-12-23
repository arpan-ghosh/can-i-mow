import Link from 'next/link';
import { Gabarito } from 'next/font/google';

const gabarito = Gabarito({
  variable: '--font-gabarito',
  subsets: ['latin'],
});

const IOS_APP_URL = 'https://apps.apple.com/nz/app/can-i-mow/id6771126397';

export default function V2Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${gabarito.variable} flex-1 flex flex-col bg-white text-lawn-900`}>
      <main className="flex-1">{children}</main>

      <footer className="bg-lawn-950 text-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-12 grid gap-10 md:grid-cols-[2fr_1fr]">
          <div className="max-w-xl">
            <p className="font-display text-2xl font-bold">Can I Mow?</p>
            <p className="mt-3 text-sm leading-relaxed text-white/80">
              For informational and educational purposes only, not professional advice. Weather
              changes quickly, so use your own judgment. Local laws, noise ordinances and HOA rules
              always take precedence over anything you read here. By using this site you agree to
              our <Link href="/terms" className="underline">Terms</Link> and{' '}
              <Link href="/privacy" className="underline">Privacy Policy</Link>.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-col text-base md:items-end">
            <Link href="/blog" className="py-2 hover:underline">Lawn care blog</Link>
            <a href={IOS_APP_URL} className="py-2 hover:underline">iPhone app</a>
            <Link href="/" className="py-2 hover:underline">Back to the classic site</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

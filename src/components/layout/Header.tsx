import Link from 'next/link';

export default function Header() {
  return (
    <header className="border-b border-grass-100 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/old" className="flex items-center gap-2">
          <span className="text-2xl" role="img" aria-label="lawn mower">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M3 17h1l2-6h6l1 3h5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-grass-600" />
              <circle cx="7" cy="19" r="2" stroke="currentColor" strokeWidth="2" className="text-grass-600" />
              <circle cx="17" cy="19" r="2" stroke="currentColor" strokeWidth="2" className="text-grass-600" />
              <path d="M12 11V5h2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-grass-600" />
            </svg>
          </span>
          <span className="text-xl font-bold text-grass-700">
            Can I Mow<span className="text-grass-400">?</span>
          </span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/blog" className="text-grass-700/60 hover:text-grass-700 transition-colors">
            Blog
          </Link>
          <Link href="/terms" className="text-grass-700/60 hover:text-grass-700 transition-colors">
            Terms
          </Link>
          <Link href="/privacy" className="text-grass-700/60 hover:text-grass-700 transition-colors">
            Privacy
          </Link>
        </nav>
      </div>
    </header>
  );
}

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-grass-100 bg-grass-50 mt-auto">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-grass-700/60">
          <div className="flex items-center gap-1">
            <span className="font-semibold text-grass-700">CanIMow.com</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-grass-700 transition-colors">
              Terms
            </Link>
            <Link href="/privacy" className="hover:text-grass-700 transition-colors">
              Privacy
            </Link>
          </nav>
        </div>
        <p className="mt-4 text-center text-xs text-grass-700/40">
          For informational and educational purposes only. Always check local ordinances and HOA rules.
          Government and HOA regulations supersede any recommendation provided by this tool.
        </p>
      </div>
    </footer>
  );
}

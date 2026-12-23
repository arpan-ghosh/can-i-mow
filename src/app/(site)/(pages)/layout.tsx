import Link from 'next/link';

/** Header bar for the text pages; the home page draws its own over the sky. */
export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="bg-[#d8f0fb]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between">
          <Link href="/" className="font-display text-2xl font-extrabold">Can I Mow?</Link>
          <nav aria-label="Main" className="flex gap-5 font-semibold">
            <Link href="/blog" className="py-3 hover:underline">Blog</Link>
            <Link href="/about" className="py-3 hover:underline">About</Link>
          </nav>
        </div>
      </header>
      {children}
    </>
  );
}

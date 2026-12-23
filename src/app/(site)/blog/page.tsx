import type { Metadata } from 'next';
import Link from 'next/link';
import { blogPosts } from '@/lib/blog-posts';

export const metadata: Metadata = {
  title: 'Lawn Care Blog',
  description: 'Tips and guides for lawn mowing, grass care, and yard maintenance. Learn when to mow, how to care for your grass type, and more.',
};

export default function BlogPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-bold text-grass-800 mb-2">Lawn Care Blog</h1>
      <p className="text-grass-600/70 mb-8">Tips, guides, and everything you need to know about mowing and lawn care.</p>

      <div className="space-y-6">
        {blogPosts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="block p-5 rounded-xl border border-grass-100 bg-white hover:border-grass-300 hover:shadow-sm transition-all group"
          >
            <div className="flex items-center gap-2 text-xs text-grass-500 mb-2">
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
              </time>
              <span>{'  \u00B7  '}</span>
              <span>{post.readTime}</span>
            </div>
            <h2 className="text-lg font-semibold text-grass-800 group-hover:text-grass-600 transition-colors">
              {post.title}
            </h2>
            <p className="mt-1 text-sm text-grass-600/70 leading-relaxed">
              {post.description}
            </p>
            <div className="flex flex-wrap gap-1.5 mt-3">
              {post.tags.map((tag) => (
                <span key={tag} className="px-2 py-0.5 rounded-full bg-grass-50 text-grass-600 text-xs">
                  {tag}
                </span>
              ))}
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8">
        <Link href="/" className="text-grass-500 hover:text-grass-600 text-sm font-medium">
          {'\u2190'} Back to home
        </Link>
      </div>
    </div>
  );
}

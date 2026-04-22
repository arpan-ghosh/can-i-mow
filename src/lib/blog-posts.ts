export interface BlogPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  readTime: string;
  tags: string[];
}

export const blogPosts: BlogPost[] = [
  {
    slug: 'best-time-to-mow-your-lawn',
    title: 'When Is the Best Time to Mow Your Lawn?',
    description: 'Learn the ideal time of day, week, and season to mow your lawn for a healthier, greener yard. Timing matters more than you think.',
    date: '2026-04-21',
    readTime: '5 min read',
    tags: ['lawn care', 'mowing tips', 'timing'],
  },
  {
    slug: 'should-you-mow-wet-grass',
    title: 'Should You Mow Wet Grass? What Happens and When to Wait',
    description: 'Is it safe to mow after rain? We break down what happens when you cut wet grass and how long you should wait.',
    date: '2026-04-21',
    readTime: '4 min read',
    tags: ['wet grass', 'rain', 'mowing tips'],
  },
  {
    slug: 'lawn-mowing-height-guide',
    title: 'Lawn Mowing Height Guide: How Short Should You Cut?',
    description: 'Cutting too short stresses your lawn. Learn the ideal mowing height for every grass type and season.',
    date: '2026-04-21',
    readTime: '5 min read',
    tags: ['mowing height', 'grass types', 'lawn health'],
  },
  {
    slug: 'cool-season-vs-warm-season-grass',
    title: 'Cool-Season vs Warm-Season Grass: Which Do You Have?',
    description: 'Understanding your grass type is the key to proper lawn care. Here is how to identify what you have and care for it.',
    date: '2026-04-21',
    readTime: '6 min read',
    tags: ['grass types', 'cool-season', 'warm-season', 'identification'],
  },
  {
    slug: 'noise-ordinances-lawn-mowing',
    title: 'Lawn Mowing Noise Ordinances: What You Need to Know',
    description: 'Many cities restrict when you can use lawn equipment. Learn about common noise ordinances and how to check your local rules.',
    date: '2026-04-21',
    readTime: '4 min read',
    tags: ['noise ordinances', 'legal', 'lawn equipment'],
  },
];

export function getPostBySlug(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { blogPosts, getPostBySlug } from '@/lib/blog-posts';

// Static blog content mapped by slug
const blogContent: Record<string, React.ReactNode> = {
  'best-time-to-mow-your-lawn': <BestTimeToMow />,
  'should-you-mow-wet-grass': <ShouldYouMowWetGrass />,
  'lawn-mowing-height-guide': <LawnMowingHeightGuide />,
  'cool-season-vs-warm-season-grass': <CoolVsWarmSeason />,
  'noise-ordinances-lawn-mowing': <NoiseOrdinances />,
};

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata(props: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await props.params;
  const post = getPostBySlug(slug);
  if (!post) return { title: 'Post Not Found' };

  return {
    title: post.title,
    description: post.description,
    openGraph: {
      title: post.title,
      description: post.description,
      type: 'article',
      publishedTime: post.date,
    },
  };
}

export default async function BlogPostPage(props: { params: Promise<{ slug: string }> }) {
  const { slug } = await props.params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const content = blogContent[slug];
  if (!content) notFound();

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-8">
        <Link href="/blog" className="text-grass-500 hover:text-grass-600 text-sm font-medium">
          {'\u2190'} All posts
        </Link>
      </div>

      <article>
        <div className="flex items-center gap-2 text-xs text-grass-500 mb-3">
          <time dateTime={post.date}>
            {new Date(post.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </time>
          <span>{'\u00B7'}</span>
          <span>{post.readTime}</span>
        </div>

        <h1 className="text-3xl font-bold text-grass-800 mb-6">{post.title}</h1>

        <div className="prose prose-sm text-grass-700/80 space-y-4">
          {content}
        </div>
      </article>

      {/* CTA */}
      <div className="mt-12 p-6 rounded-xl bg-grass-50 border border-grass-200 text-center">
        <p className="text-lg font-semibold text-grass-800">Ready to check if you can mow?</p>
        <p className="text-sm text-grass-600 mt-1">Get real-time weather conditions for your location.</p>
        <Link
          href="/"
          className="inline-block mt-3 px-6 py-2.5 rounded-xl bg-grass-500 text-white font-semibold hover:bg-grass-600 transition-colors"
        >
          Check Now
        </Link>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-8">
        {post.tags.map((tag) => (
          <span key={tag} className="px-2 py-0.5 rounded-full bg-grass-50 text-grass-600 text-xs">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}

// --- Blog post content components ---

function BestTimeToMow() {
  return (
    <>
      <p>
        Timing your lawn mowing isn&apos;t just about finding a free hour in your schedule. The time of day, the day of
        the week, and even the season all affect how well your lawn recovers after a cut.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Best Time of Day</h2>
      <p>
        The ideal window is <strong>mid-morning (8 AM to 10 AM)</strong>. By this time, the morning dew has dried
        but the midday heat hasn&apos;t set in. Mowing wet grass leads to uneven cuts and clumping, while mowing in
        peak heat stresses both you and the lawn.
      </p>
      <p>
        <strong>Late afternoon (4 PM to 6 PM)</strong> is the second-best option. The sun is less intense, giving
        your grass time to recover before nightfall. Avoid mowing after sunset &mdash; freshly cut grass is
        vulnerable to fungal diseases overnight.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Best Day of the Week</h2>
      <p>
        There&apos;s no magic day, but consider your <strong>neighbors and local noise ordinances</strong>. Many
        areas restrict lawn equipment on Sundays or before 9 AM on weekends. Midweek mowing often means less
        competition for the quiet hours.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Seasonal Timing</h2>
      <p>
        During <strong>spring and fall</strong>, cool-season grasses are in peak growth and may need weekly mowing.
        In <strong>summer</strong>, warm-season grasses thrive but cool-season types slow down &mdash; you can
        stretch to every 10-14 days. In <strong>winter</strong>, most lawns are dormant and don&apos;t need mowing at all.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Check Before You Mow</h2>
      <p>
        Weather conditions change fast. Before heading out, check the current conditions for your location using
        our tool &mdash; it considers temperature, wind, rain forecast, daylight, and more to give you a clear
        yes or no.
      </p>
    </>
  );
}

function ShouldYouMowWetGrass() {
  return (
    <>
      <p>
        It just rained, the grass is long, and you finally have time to mow. Should you do it? The short answer
        is: <strong>it&apos;s better to wait</strong>. Here&apos;s why.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">What Happens When You Mow Wet Grass</h2>
      <ul className="list-disc list-inside space-y-2">
        <li><strong>Uneven cuts</strong> &mdash; Wet blades bend and clump, so the mower misses spots and cuts unevenly.</li>
        <li><strong>Clumping and clogs</strong> &mdash; Wet clippings stick together, clogging your mower deck and leaving unsightly clumps on the lawn.</li>
        <li><strong>Disease risk</strong> &mdash; Tearing wet grass (instead of cleanly cutting it) creates open wounds where fungal diseases can take hold.</li>
        <li><strong>Soil compaction</strong> &mdash; Walking or pushing a heavy mower on saturated soil compresses it, reducing root growth.</li>
        <li><strong>Slip hazard</strong> &mdash; Wet grass is slippery, making it dangerous to operate a mower, especially on slopes.</li>
      </ul>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">How Long Should You Wait After Rain?</h2>
      <p>
        As a general rule, wait <strong>24 to 48 hours</strong> after significant rain. Light rain or morning dew
        typically dries within 2-4 hours on a sunny day. The grass should feel dry to the touch and spring back
        when you walk on it.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">If You Must Mow Wet Grass</h2>
      <p>
        Sometimes you can&apos;t wait &mdash; the grass is getting out of control and more rain is coming. If you must:
      </p>
      <ul className="list-disc list-inside space-y-2">
        <li>Raise your mowing height by one notch</li>
        <li>Sharpen your blades (dull blades tear wet grass worse)</li>
        <li>Mow slowly and make narrower passes</li>
        <li>Clean the mower deck frequently during the job</li>
        <li>Rake up the clumps afterward so they don&apos;t smother the lawn</li>
      </ul>
    </>
  );
}

function LawnMowingHeightGuide() {
  return (
    <>
      <p>
        One of the most common lawn care mistakes is cutting grass too short. It might look tidy for a day, but
        scalping your lawn weakens the root system, encourages weeds, and makes it more vulnerable to heat and drought.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">The One-Third Rule</h2>
      <p>
        Never remove more than <strong>one-third of the grass blade</strong> in a single mowing. If your target
        height is 3 inches, mow when it reaches about 4.5 inches. This keeps the grass healthy and reduces shock.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Recommended Heights by Grass Type</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-grass-200">
              <th className="text-left py-2 pr-4 font-semibold text-grass-800">Grass Type</th>
              <th className="text-left py-2 pr-4 font-semibold text-grass-800">Ideal Height</th>
              <th className="text-left py-2 font-semibold text-grass-800">Season</th>
            </tr>
          </thead>
          <tbody className="text-grass-700">
            <tr className="border-b border-grass-100"><td className="py-2 pr-4">Kentucky Bluegrass</td><td className="py-2 pr-4">2.5 - 3.5&quot;</td><td className="py-2">Cool</td></tr>
            <tr className="border-b border-grass-100"><td className="py-2 pr-4">Tall Fescue</td><td className="py-2 pr-4">3 - 4&quot;</td><td className="py-2">Cool</td></tr>
            <tr className="border-b border-grass-100"><td className="py-2 pr-4">Perennial Ryegrass</td><td className="py-2 pr-4">2 - 3&quot;</td><td className="py-2">Cool</td></tr>
            <tr className="border-b border-grass-100"><td className="py-2 pr-4">Bermuda</td><td className="py-2 pr-4">1 - 2&quot;</td><td className="py-2">Warm</td></tr>
            <tr className="border-b border-grass-100"><td className="py-2 pr-4">St. Augustine</td><td className="py-2 pr-4">2.5 - 4&quot;</td><td className="py-2">Warm</td></tr>
            <tr className="border-b border-grass-100"><td className="py-2 pr-4">Zoysia</td><td className="py-2 pr-4">1 - 2.5&quot;</td><td className="py-2">Warm</td></tr>
            <tr><td className="py-2 pr-4">Centipede</td><td className="py-2 pr-4">1.5 - 2.5&quot;</td><td className="py-2">Warm</td></tr>
          </tbody>
        </table>
      </div>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Seasonal Adjustments</h2>
      <p>
        In <strong>summer heat</strong>, raise your mowing height by half an inch. Taller grass shades the soil,
        retains moisture, and keeps roots cooler. In <strong>fall</strong>, gradually lower the height for the
        last few mows to reduce matting under snow.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Sharp Blades Matter</h2>
      <p>
        Dull mower blades tear grass instead of cutting it cleanly, leaving ragged brown tips. Sharpen your
        blades at least <strong>twice per mowing season</strong> or after every 20-25 hours of use.
      </p>
    </>
  );
}

function CoolVsWarmSeason() {
  return (
    <>
      <p>
        Not all grass is the same. The type growing in your yard determines when it thrives, when it goes dormant,
        and how you should care for it. The biggest distinction is between <strong>cool-season</strong> and
        <strong> warm-season</strong> grasses.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Cool-Season Grasses</h2>
      <p>
        Common in the <strong>northern half of the US</strong> (and the transition zone). They grow most actively
        when air temperatures are between <strong>60-75&deg;F</strong> and soil temperatures are 50-65&deg;F.
      </p>
      <ul className="list-disc list-inside space-y-1">
        <li><strong>Kentucky Bluegrass</strong> &mdash; Dense, dark green, self-repairing via rhizomes. The most popular lawn grass in the north.</li>
        <li><strong>Tall Fescue</strong> &mdash; Deep roots, drought-tolerant, handles shade well. Great for the transition zone.</li>
        <li><strong>Perennial Ryegrass</strong> &mdash; Fast germination, fine texture. Often used for overseeding.</li>
      </ul>
      <p>
        <strong>Peak growth:</strong> Spring (April-June) and fall (September-November). They slow down or go
        dormant in summer heat above 85&deg;F.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Warm-Season Grasses</h2>
      <p>
        Common in the <strong>southern US</strong>. They thrive when air temperatures are between
        <strong> 80-95&deg;F</strong> and soil temperatures are 65&deg;F+.
      </p>
      <ul className="list-disc list-inside space-y-1">
        <li><strong>Bermuda</strong> &mdash; Aggressive grower, full sun, very durable. Used on sports fields and lawns across the south.</li>
        <li><strong>St. Augustine</strong> &mdash; Thick, carpet-like, tolerates shade. Popular in Florida and Gulf Coast.</li>
        <li><strong>Zoysia</strong> &mdash; Slow-growing but forms a dense, weed-resistant mat. Tolerates some cold.</li>
        <li><strong>Centipede</strong> &mdash; Low maintenance, slow-growing, prefers acidic soil. The &quot;lazy man&apos;s grass.&quot;</li>
      </ul>
      <p>
        <strong>Peak growth:</strong> Late spring through summer (May-September). They go dormant and turn brown
        when temperatures drop below 55&deg;F.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">How to Identify Your Grass</h2>
      <p>
        Look at your lawn in winter. If it stays green, you likely have a cool-season grass. If it turns brown,
        it&apos;s probably warm-season. For more precise identification, check the blade shape, growth habit, and
        color, or take a sample to your local extension office.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Why It Matters for Mowing</h2>
      <p>
        Knowing your grass type tells you <strong>when</strong> to mow (during active growth), <strong>how high</strong> to
        cut (warm-season grasses generally shorter), and <strong>when to fertilize and seed</strong> (soil temperature
        thresholds differ). Our Advanced Lawn Care tool adjusts all recommendations based on your grass type.
      </p>
    </>
  );
}

function NoiseOrdinances() {
  return (
    <>
      <p>
        Before you fire up the mower at 7 AM on a Saturday, you might want to check your local rules. Most cities
        and counties have <strong>noise ordinances</strong> that limit when you can operate lawn equipment, and
        violating them can result in fines.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Common Restrictions</h2>
      <p>
        While rules vary by jurisdiction, most follow a similar pattern:
      </p>
      <ul className="list-disc list-inside space-y-2">
        <li><strong>Weekdays:</strong> Lawn equipment typically allowed from 7 AM to 9 PM</li>
        <li><strong>Weekends &amp; holidays:</strong> Often restricted to 8 AM or 9 AM start, ending at 8 or 9 PM</li>
        <li><strong>Decibel limits:</strong> Usually 75-85 dBA at the property line</li>
      </ul>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Gas-Powered Equipment Bans</h2>
      <p>
        A growing number of cities are restricting or banning <strong>gas-powered</strong> lawn equipment specifically.
        California has a statewide ban on the sale of new gas-powered lawn equipment. Cities like Washington D.C.,
        Portland, and Palo Alto have enacted their own restrictions. These bans typically phase in over several years.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">Notable City Restrictions</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b border-grass-200">
              <th className="text-left py-2 pr-4 font-semibold text-grass-800">City</th>
              <th className="text-left py-2 pr-4 font-semibold text-grass-800">Weekday</th>
              <th className="text-left py-2 font-semibold text-grass-800">Weekend</th>
            </tr>
          </thead>
          <tbody className="text-grass-700">
            <tr className="border-b border-grass-100"><td className="py-2 pr-4">New York City</td><td className="py-2 pr-4">8am - 6pm</td><td className="py-2">8am - 6pm</td></tr>
            <tr className="border-b border-grass-100"><td className="py-2 pr-4">Montgomery County, MD</td><td className="py-2 pr-4">7am - 9pm</td><td className="py-2">9am - 9pm</td></tr>
            <tr className="border-b border-grass-100"><td className="py-2 pr-4">Los Angeles</td><td className="py-2 pr-4">8am - 8pm</td><td className="py-2">9am - 8pm</td></tr>
            <tr className="border-b border-grass-100"><td className="py-2 pr-4">Seattle</td><td className="py-2 pr-4">7am - 10pm</td><td className="py-2">9am - 10pm</td></tr>
            <tr><td className="py-2 pr-4">Honolulu</td><td className="py-2 pr-4">7am - 6pm</td><td className="py-2">8am - 6pm</td></tr>
          </tbody>
        </table>
      </div>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">HOA Rules</h2>
      <p>
        If you live in a community with a <strong>Homeowners Association</strong>, there may be additional
        restrictions beyond city ordinances. Some HOAs mandate specific mowing days, grass height maximums,
        or even approved equipment types. Always check your HOA covenants.
      </p>

      <h2 className="text-xl font-semibold text-grass-800 mt-8">How We Can Help</h2>
      <p>
        Our tool checks local ordinance data for your area and displays a warning if you might be outside the
        allowed hours. It covers 20+ major US jurisdictions with static data and searches online for others.
        But always verify with your local government for the most current rules.
      </p>
    </>
  );
}

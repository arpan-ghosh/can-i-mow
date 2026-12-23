import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About',
  description: 'Can I Mow? tells you whether now is a good time to mow your lawn. It is a product of Community AI, LLC.',
  alternates: { canonical: 'https://canimow.com/about' },
};

const linkClass = 'font-semibold underline underline-offset-4';

export default function AboutPage() {
  return (
    <div className="max-w-2xl mx-auto px-5 sm:px-8 py-14 sm:py-20 text-lg leading-relaxed">
      <h1 className="font-display text-4xl sm:text-5xl font-extrabold">About Can I Mow?</h1>
      <p className="mt-6">
        Can I Mow? answers one question: is now a good time to mow your lawn? Enter a US address or
        ZIP code and we check rain, temperature, wind, humidity, daylight and sun, then give you a
        yes or a no with the reasons.
      </p>
      <p className="mt-4">
        If it’s a no, we look through the hourly forecast for the next good times. Where we know
        your local mowing hours, we show those too.
      </p>

      <h2 className="mt-12 font-display text-3xl font-bold">Where the data comes from</h2>
      <p className="mt-3">
        Weather comes from the National Weather Service. Sunrise and sunset are calculated for your
        location. Local mowing hours come from our own research and may be out of date, so confirm
        them with your city, county or HOA.
      </p>

      <h2 className="mt-12 font-display text-3xl font-bold">Who makes it</h2>
      <p className="mt-3">
        Can I Mow? is a product of{' '}
        <a href="https://communityai.tech" className={linkClass}>Community AI, LLC</a>, an
        independent software studio in Maryland.
      </p>

      <p className="mt-12">
        <Link href="/" className={linkClass}>Check your lawn</Link>
      </p>
    </div>
  );
}

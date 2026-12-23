import { THRESHOLDS } from '@/lib/constants';

const { temp, wind, rain, humidity } = THRESHOLDS;

const LIMITS = [
  { name: 'Rain', limit: `${Math.round(rain.bad)}%`, text: 'Above this chance of rain, now or while you’re mowing, the answer is no.' },
  { name: 'Temperature', limit: `${temp.bad_low}–${temp.bad_high}°F`, text: 'Colder stresses the grass. Hotter is dangerous for you.' },
  { name: 'Wind', limit: `${wind.bad} mph`, text: `The most we’ll accept, with gusts up to ${wind.gustBad} mph.` },
  { name: 'Humidity', limit: `${humidity.caution}%`, text: 'Past this, expect wet, clumping grass. With high heat, it’s a no.' },
  { name: 'Daylight', limit: 'Sunset', text: 'You need enough light to finish, based on the size of your lawn.' },
  { name: 'Sun', limit: 'Midday', text: 'Strong sun won’t stop you, but we’ll tell you to wear a hat.' },
];

export default function HowItWorks() {
  return (
    <section aria-labelledby="v2-how" className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
      <h2 id="v2-how" className="font-display text-3xl sm:text-4xl font-bold">Where we draw the line</h2>
      <p className="mt-3 max-w-2xl leading-relaxed">
        We read live conditions and the hourly forecast from the National Weather Service, then
        check them against these limits. We’ll also look for local mowing hours. US locations only.
      </p>
      <dl className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {LIMITS.map(({ name, limit, text }) => (
          <div key={name} className="border-t-2 border-lawn-900 pt-4">
            <dt className="font-semibold">{name}</dt>
            <dd>
              <span className="block font-display text-4xl font-bold">{limit}</span>
              <span className="block mt-2 leading-relaxed text-lawn-700">{text}</span>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

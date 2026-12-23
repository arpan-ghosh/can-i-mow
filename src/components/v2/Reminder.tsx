'use client';

import { useState } from 'react';
import type { DayOfWeek, MowFrequency } from '@/lib/types';
import { downloadICS, generateGoogleCalendarURL } from '@/lib/calendar';
import { formatHourOfDay } from '@/lib/local-time';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const selectClass =
  'inline-block align-baseline max-w-full h-12 px-3 rounded-lg bg-white font-bold cursor-pointer focus:outline-3 focus:outline-lawn-900';

export default function Reminder({ mowMinutes }: { mowMinutes: number }) {
  const [frequency, setFrequency] = useState<MowFrequency>('weekly');
  const [day, setDay] = useState<DayOfWeek>(6);
  const [hour, setHour] = useState(9);
  const config = { frequency, preferredDay: day, preferredHour: hour };

  return (
    <section aria-labelledby="v2-reminder" className="bg-sun-400 text-lawn-950">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <h2 id="v2-reminder" className="font-display text-3xl sm:text-4xl font-bold">Put it on the calendar</h2>
        <p className="mt-6 text-xl sm:text-2xl leading-[3]">
          Remind me to mow{' '}
          <select id="v2-frequency" aria-label="How often" value={frequency} onChange={(e) => setFrequency(e.target.value as MowFrequency)} className={selectClass}>
            <option value="weekly">every week</option>
            <option value="biweekly">every two weeks</option>
          </select>{' '}
          on{' '}
          <select id="v2-day" aria-label="Day" value={day} onChange={(e) => setDay(Number(e.target.value) as DayOfWeek)} className={selectClass}>
            {DAYS.map((label, i) => <option key={label} value={i}>{label}</option>)}
          </select>{' '}
          at{' '}
          <select id="v2-hour" aria-label="Time" value={hour} onChange={(e) => setHour(Number(e.target.value))} className={selectClass}>
            {Array.from({ length: 13 }, (_, i) => i + 6).map((h) => (
              <option key={h} value={h}>{formatHourOfDay(h)}</option>
            ))}
          </select>
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={() => downloadICS(config, mowMinutes)} className="h-12 px-6 rounded-xl bg-lawn-900 text-white font-bold hover:bg-lawn-700">
            Add to Apple Calendar
          </button>
          <button
            type="button"
            onClick={() => window.open(generateGoogleCalendarURL(config, mowMinutes), '_blank', 'noopener')}
            className="h-12 px-6 rounded-xl ring-2 ring-inset ring-lawn-900 font-bold hover:bg-white/40"
          >
            Add to Google Calendar
          </button>
        </div>
      </div>
    </section>
  );
}

import type { MowCheckResponse, MowWindow, OrdinanceInfo, ReasonStatus } from '@/lib/types';
import { formatClock, formatDayHour, formatHour, formatHourOfDay } from '@/lib/local-time';

const FACTOR_LABELS: Record<string, string> = {
  rain: 'Rain now',
  temperature: 'Temperature',
  wind: 'Wind',
  humidity: 'Humidity',
  daylight: 'Daylight',
  forecast: 'Rain while you mow',
  'sun exposure': 'Sun',
};

const STATUS: Record<ReasonStatus, { label: string; mark: string; className: string }> = {
  good: { label: 'Good', mark: 'M5 12.5l4.5 4.5L19 7.5', className: 'bg-lawn-700 text-white' },
  caution: { label: 'Caution', mark: 'M12 6v7M12 17.5v.01', className: 'bg-sun-400 text-lawn-950' },
  bad: { label: 'Problem', mark: 'M7 7l10 10M17 7L7 17', className: 'bg-mower-600 text-white' },
};

function StatusMark({ status }: { status: ReasonStatus }) {
  const s = STATUS[status];
  return (
    <span className={`shrink-0 w-8 h-8 rounded-full grid place-items-center ${s.className}`}>
      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={s.label}>
        <path d={s.mark} />
      </svg>
    </span>
  );
}

function HourStrip({ result, offset, mowMinutes }: { result: MowCheckResponse; offset: number; mowMinutes: number }) {
  const hours = result.rainForecast.hourly.slice(0, 8);
  const now = new Date(result.checkedAt).getTime();
  const mowEnd = now + mowMinutes * 60_000;
  const sunrise = new Date(result.sun.sunrise).getTime();
  const sunset = new Date(result.sun.sunset).getTime();
  const DAY = 24 * 60 * 60_000;

  return (
    <ol className="grid grid-cols-8 gap-1 sm:gap-2">
      {hours.map((h) => {
        const start = new Date(h.time).getTime();
        // Tomorrow's sun times differ from today's by a minute or two at most.
        const isDay = [0, DAY].some((d) => start >= sunrise + d - 30 * 60_000 && start < sunset + d);
        const isMowing = start < mowEnd && start + 60 * 60_000 > now;
        return (
          <li key={h.time} className="min-w-0 text-center">
            <span className="block mb-1 text-sm font-semibold">{Math.round(h.probability)}%</span>
            <div className={`relative h-32 rounded-lg overflow-hidden ${isDay ? 'bg-[#d8f0fb]' : 'bg-[#1b2d57]'}`}>
              <div className="absolute inset-x-0 bottom-0 bg-[#2b86c5]" style={{ height: `${h.probability}%` }} />
            </div>
            <div className={`mt-1 h-1.5 rounded-full ${isMowing ? 'bg-lawn-500' : ''}`} />
            <span className="block mt-1 text-[13px] leading-tight">{formatHour(new Date(h.time), offset)}</span>
          </li>
        );
      })}
    </ol>
  );
}

function LocalRules({ ordinance, searching }: { ordinance: OrdinanceInfo | null; searching: boolean }) {
  if (!ordinance?.found || !ordinance.hours) {
    return (
      <p className="leading-relaxed">
        {searching
          ? 'Looking up mowing hours for your area…'
          : 'We didn’t find mowing hours for your area. Check with your city, county or HOA before an early or late mow.'}
      </p>
    );
  }
  const { jurisdiction, allowed, hours, gasOnly, note } = ordinance;
  return (
    <>
      <p className="font-display text-2xl font-bold leading-tight">
        {formatHourOfDay(hours.start)} to {formatHourOfDay(hours.end)}
      </p>
      <p className="mt-2 leading-relaxed">
        {jurisdiction} allows{gasOnly ? ' gas-powered' : ''} lawn equipment during these hours today.{' '}
        <strong>{allowed ? 'You’re inside them now.' : 'You may be outside them now, so mow at your own risk.'}</strong>
      </p>
      {note && <p className="mt-2 text-sm leading-relaxed">{note}</p>}
      <p className="mt-2 text-sm leading-relaxed">
        Based on our research and possibly out of date. Confirm with your local government.
      </p>
    </>
  );
}

interface ConditionsProps {
  result: MowCheckResponse;
  offset: number;
  mowMinutes: number;
  windows: MowWindow[];
  windowsLoading: boolean;
  ordinance: OrdinanceInfo | null;
  ordinanceLoading: boolean;
}

export default function Conditions({
  result, offset, mowMinutes, windows, windowsLoading, ordinance, ordinanceLoading,
}: ConditionsProps) {
  const { sun, rainForecast, weather } = result;
  const outsideHours = !!ordinance?.found && !!ordinance.hours && !ordinance.allowed;

  return (
    <section aria-label="Conditions" className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div className="min-w-0">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">What we checked</h2>
          <p className="mt-2">
            {weather.condition}, {Math.round(weather.temperature)}°F at the nearest weather station.
          </p>
          <ul className="mt-6 divide-y divide-lawn-900/15">
            {result.reasons.map((r) => (
              <li key={r.factor} className="flex items-center gap-4 py-3.5">
                <StatusMark status={r.status} />
                <div className="min-w-0">
                  <p className="font-semibold">{FACTOR_LABELS[r.factor] ?? r.factor}</p>
                  <p className="text-lawn-700">{r.message}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0">
          <h2 className="font-display text-3xl sm:text-4xl font-bold">Chance of rain</h2>
          <p className="mt-2 mb-6">
            {!rainForecast.nextRainAt
              ? 'No likely rain in the forecast.'
              : new Date(rainForecast.nextRainAt) <= new Date(result.checkedAt)
                ? 'Rain is likely this hour.'
                : `Rain is next likely ${formatDayHour(new Date(rainForecast.nextRainAt), offset)}.`}
          </p>
          <HourStrip result={result} offset={offset} mowMinutes={mowMinutes} />
          <p className="mt-4 text-sm text-lawn-700">
            The green line marks your {mowMinutes}-minute mow if you start now. Dark hours are night:
            sunrise {formatClock(new Date(sun.sunrise), offset)}, sunset {formatClock(new Date(sun.sunset), offset)}.
          </p>

          <div className="mt-8 rounded-2xl bg-lawn-100 p-6">
            <h2 className="font-display text-2xl font-bold">Next good times to mow</h2>
            {windows.length > 0 ? (
              <ol className="mt-4 grid gap-5 sm:grid-cols-3">
                {windows.map((w) => (
                  <li key={w.startTime}>
                    <p className="font-semibold">{w.localDay}</p>
                    <p className="font-display text-3xl font-bold whitespace-nowrap">{w.localTime}</p>
                    <p className="mt-1 text-sm leading-relaxed">
                      {w.condition}, {w.temperature}°F, wind {w.windSpeed} mph, {w.precipitation}% rain
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-4">
                {windowsLoading ? 'Scanning the hourly forecast…' : 'Nothing suitable in the current forecast. Check back tomorrow.'}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className={`mt-14 rounded-2xl p-6 sm:p-8 grid gap-4 lg:grid-cols-2 lg:gap-20 ${outsideHours ? 'bg-sun-400' : 'bg-[#d8f0fb]'}`}>
        <h2 className="font-display text-2xl sm:text-3xl font-bold">Local mowing hours</h2>
        <div className="min-w-0">
          <LocalRules ordinance={ordinance} searching={ordinanceLoading} />
        </div>
      </div>
    </section>
  );
}

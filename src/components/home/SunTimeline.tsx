import { format } from 'date-fns';
import type { SunData } from '@/lib/types';

interface SunTimelineProps {
  sun: SunData;
  mowMinutes: number;
}

export default function SunTimeline({ sun, mowMinutes }: SunTimelineProps) {
  const now = new Date();
  const sunrise = new Date(sun.sunrise);
  const sunset = new Date(sun.sunset);
  const dayLength = sunset.getTime() - sunrise.getTime();
  const elapsed = now.getTime() - sunrise.getTime();
  const mowEnd = new Date(now.getTime() + mowMinutes * 60 * 1000);

  // Calculate positions as percentages
  const nowPct = Math.max(0, Math.min(100, (elapsed / dayLength) * 100));
  const mowEndPct = Math.max(0, Math.min(100, ((mowEnd.getTime() - sunrise.getTime()) / dayLength) * 100));

  return (
    <div className="w-full max-w-md mx-auto">
      <h3 className="text-sm font-medium text-grass-700 mb-3 text-center">Daylight Window</h3>
      <div className="bg-white rounded-xl border border-grass-100 p-4">
        {/* Timeline bar */}
        <div className="relative h-6 rounded-full bg-gradient-to-r from-sky-200 via-sky-100 to-amber-200 overflow-hidden">
          {/* Mow window overlay */}
          {nowPct < 100 && (
            <div
              className="absolute top-0 bottom-0 bg-grass-300/30 border-x-2 border-grass-400"
              style={{
                left: `${nowPct}%`,
                width: `${Math.max(0, mowEndPct - nowPct)}%`,
              }}
            />
          )}
          {/* Now marker */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-grass-600"
            style={{ left: `${nowPct}%` }}
          >
            <div className="absolute -top-1 -translate-x-1/2 w-3 h-3 rounded-full bg-grass-500 border-2 border-white" />
          </div>
        </div>

        {/* Labels */}
        <div className="flex justify-between mt-2 text-xs">
          <div className="text-grass-500">
            <span className="block font-medium">Sunrise</span>
            <span className="text-grass-400">{format(sunrise, 'h:mm a')}</span>
          </div>
          <div className="text-center text-grass-600 font-medium text-[11px]">
            {sun.isDaylight ? 'Now' : 'After dark'}
          </div>
          <div className="text-right text-grass-500">
            <span className="block font-medium">Sunset</span>
            <span className="text-grass-400">{format(sunset, 'h:mm a')}</span>
          </div>
        </div>

        {/* Mow window note */}
        <p className="mt-2 text-center text-xs text-grass-400">
          {mowEndPct <= 100
            ? `Mow window: ~${mowMinutes} min (finishes by ${format(mowEnd, 'h:mm a')})`
            : `Mowing would extend past sunset`}
        </p>
      </div>
    </div>
  );
}

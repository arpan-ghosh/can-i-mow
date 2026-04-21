import { format } from 'date-fns';
import type { RainForecastData } from '@/lib/types';

interface RainForecastProps {
  rainForecast: RainForecastData;
  mowMinutes: number;
}

export default function RainForecast({ rainForecast, mowMinutes }: RainForecastProps) {
  const hours = rainForecast.hourly.slice(0, 8);
  const maxProb = Math.max(...hours.map(h => h.probability), 10);
  const now = new Date();
  const mowEndTime = new Date(now.getTime() + mowMinutes * 60 * 1000);

  return (
    <div className="w-full max-w-md mx-auto">
      <h3 className="text-sm font-medium text-grass-700 mb-3 text-center">Rain Forecast</h3>
      <div className="bg-white rounded-xl border border-grass-100 p-4">
        <div className="flex items-end gap-1 h-24">
          {hours.map((hour, i) => {
            const heightPct = (hour.probability / maxProb) * 100;
            const hourTime = new Date(hour.time);
            const isInMowWindow = hourTime <= mowEndTime;

            let barColor: string;
            if (hour.probability > 60) barColor = 'bg-sky-400';
            else if (hour.probability > 30) barColor = 'bg-sky-300';
            else barColor = 'bg-sky-200';

            return (
              <div key={i} className="flex-1 flex flex-col items-center gap-1">
                <span className="text-[10px] text-grass-500 font-medium">
                  {Math.round(hour.probability)}%
                </span>
                <div className="w-full relative">
                  <div
                    className={`w-full rounded-t-sm ${barColor} transition-all ${isInMowWindow ? 'ring-2 ring-grass-300' : ''}`}
                    style={{ height: `${Math.max(4, heightPct * 0.6)}px` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
        {/* Time labels */}
        <div className="flex gap-1 mt-1">
          {hours.map((hour, i) => (
            <div key={i} className="flex-1 text-center text-[10px] text-grass-400">
              {format(new Date(hour.time), 'ha').toLowerCase()}
            </div>
          ))}
        </div>

        {rainForecast.nextRainAt && (
          <p className="mt-3 text-center text-xs text-sky-500 font-medium">
            Next rain expected at {format(new Date(rainForecast.nextRainAt), 'h:mm a')}
          </p>
        )}
      </div>
    </div>
  );
}

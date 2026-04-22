import type { SoilTemperatureData } from '@/lib/types';

interface SoilTempProps {
  soilTemp: SoilTemperatureData;
}

export default function SoilTemp({ soilTemp }: SoilTempProps) {
  if (!soilTemp.available || soilTemp.temperatureF == null) {
    return (
      <div className="p-3 rounded-xl border border-grass-100 bg-grass-50/30 text-center">
        <p className="text-xs text-grass-500">Soil temperature data not available for this location</p>
      </div>
    );
  }

  const temp = Math.round(soilTemp.temperatureF);
  let statusColor: string;
  let statusText: string;

  if (temp < 45) {
    statusColor = 'text-sky-500';
    statusText = 'Cold';
  } else if (temp < 55) {
    statusColor = 'text-amber-500';
    statusText = 'Cool';
  } else if (temp <= 70) {
    statusColor = 'text-grass-500';
    statusText = 'Ideal';
  } else {
    statusColor = 'text-amber-500';
    statusText = 'Warm';
  }

  return (
    <div className="flex items-center gap-3 p-3 rounded-xl border border-grass-100 bg-white">
      <div className="text-grass-500 shrink-0">
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" />
        </svg>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-grass-500">Soil Temperature ({soilTemp.depth})</p>
        <p className="text-sm font-semibold text-grass-800">
          {temp}{'\u00B0'}F <span className={`font-normal ${statusColor}`}>{'\u2014'} {statusText}</span>
        </p>
      </div>
    </div>
  );
}

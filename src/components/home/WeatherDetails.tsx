import type { WeatherData } from '@/lib/types';

interface WeatherDetailsProps {
  weather: WeatherData;
}

function WeatherCard({ icon, label, value, unit, status }: {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  unit: string;
  status: 'good' | 'caution' | 'bad';
}) {
  const statusColors = {
    good: 'border-grass-200 bg-grass-50/50',
    caution: 'border-amber-200 bg-amber-50/50',
    bad: 'border-red-200 bg-red-50/50',
  };
  const dotColors = {
    good: 'bg-grass-400',
    caution: 'bg-amber-400',
    bad: 'bg-red-400',
  };

  return (
    <div className={`flex items-center gap-3 p-3 rounded-xl border ${statusColors[status]}`}>
      <div className="text-grass-500 shrink-0">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-grass-500">{label}</p>
        <p className="text-sm font-semibold text-grass-800">
          {value}<span className="font-normal text-grass-500">{unit}</span>
        </p>
      </div>
      <span className={`w-2.5 h-2.5 rounded-full ${dotColors[status]} shrink-0`} />
    </div>
  );
}

function getTempStatus(temp: number): 'good' | 'caution' | 'bad' {
  if (temp < 40 || temp > 100) return 'bad';
  if (temp < 50 || temp > 90) return 'caution';
  return 'good';
}

function getWindStatus(speed: number, gust: number | null): 'good' | 'caution' | 'bad' {
  if (speed > 25 || (gust && gust > 35)) return 'bad';
  if (speed > 15) return 'caution';
  return 'good';
}

function getHumidityStatus(humidity: number): 'good' | 'caution' | 'bad' {
  if (humidity > 90) return 'caution';
  return 'good';
}

function getPrecipStatus(precip: number): 'good' | 'caution' | 'bad' {
  if (precip > 60) return 'bad';
  if (precip > 30) return 'caution';
  return 'good';
}

export default function WeatherDetails({ weather }: WeatherDetailsProps) {
  return (
    <div className="w-full max-w-md mx-auto">
      <h3 className="text-sm font-medium text-grass-700 mb-3 text-center">Current Conditions</h3>
      <div className="grid grid-cols-2 gap-2">
        <WeatherCard
          icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" /></svg>}
          label="Temperature"
          value={Math.round(weather.temperature)}
          unit="&deg;F"
          status={getTempStatus(weather.temperature)}
        />
        <WeatherCard
          icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9.59 4.59A2 2 0 1 1 11 8H2m10.59 11.41A2 2 0 1 0 14 16H2m15.73-8.27A2.5 2.5 0 1 1 19.5 12H2" strokeLinecap="round" strokeLinejoin="round" /></svg>}
          label="Wind"
          value={Math.round(weather.windSpeed)}
          unit=" mph"
          status={getWindStatus(weather.windSpeed, weather.windGust)}
        />
        <WeatherCard
          icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" /></svg>}
          label="Humidity"
          value={Math.round(weather.humidity)}
          unit="%"
          status={getHumidityStatus(weather.humidity)}
        />
        <WeatherCard
          icon={<svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 17.58A5 5 0 0 0 18 8h-1.26A8 8 0 1 0 4 16.25" strokeLinecap="round" strokeLinejoin="round" /><path d="M8 16l-2 3m7-3l-2 3m7-3l-2 3" strokeLinecap="round" /></svg>}
          label="Rain Chance"
          value={Math.round(weather.precipitation)}
          unit="%"
          status={getPrecipStatus(weather.precipitation)}
        />
      </div>
      <p className="mt-2 text-center text-xs text-grass-500">{weather.condition} &middot; {Math.round(weather.cloudCover)}% cloud cover</p>
    </div>
  );
}

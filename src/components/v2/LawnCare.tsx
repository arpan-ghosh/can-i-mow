import type { GrassTypeConfig, MowCheckResponse } from '@/lib/types';
import { GRASS_PRESETS } from '@/lib/constants';
import { generateRecommendations } from '@/lib/lawn-care';

const DOT = { good: 'bg-lawn-300', caution: 'bg-sun-400', bad: 'bg-[#ff8a70]' } as const;

interface LawnCareProps {
  result: MowCheckResponse;
  grass: GrassTypeConfig;
  onGrassChange: (config: GrassTypeConfig) => void;
}

export default function LawnCare({ result, grass, onGrassChange }: LawnCareProps) {
  const soilTemp = result.advancedData?.soilTemperature;
  if (!soilTemp) return null;

  const recommendations = generateRecommendations({
    weather: result.weather,
    rainForecast: result.rainForecast,
    soilTemp,
    thresholds: grass.thresholds,
  });

  return (
    <section aria-labelledby="v2-care" className="bg-lawn-900 text-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-20">
          <div>
            <h2 id="v2-care" className="font-display text-3xl sm:text-4xl font-bold">Beyond mowing</h2>
            <p className="mt-3 text-white/85 leading-relaxed">
              Pick your grass and we’ll say whether to water, feed or seed today.{' '}
              {soilTemp.available && soilTemp.temperatureF != null
                ? `Your soil is ${Math.round(soilTemp.temperatureF)}°F near the surface.`
                : 'There’s no soil temperature reading for this spot, so these lean on air temperature.'}
            </p>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {(['cool-season', 'warm-season'] as const).map((category) => {
              const preset = GRASS_PRESETS[category];
              return (
                <fieldset key={category} className="min-w-0">
                  <legend className="font-semibold mb-2">{preset.label} grass</legend>
                  <div className="flex flex-wrap gap-2">
                    {preset.varieties.map((v) => {
                      const selected = grass.variety === v.value;
                      return (
                        <button
                          key={v.value}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => onGrassChange({ category, variety: v.value, thresholds: preset.thresholds })}
                          className={`h-11 px-4 rounded-lg text-[15px] font-medium transition-colors ${
                            selected ? 'bg-sun-400 text-lawn-950' : 'bg-lawn-700 hover:bg-lawn-500'
                          }`}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}
          </div>
        </div>

        <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {recommendations.map((rec) => {
            const [topic, verdict] = rec.title.split(': ');
            return (
              <li key={rec.category} className="border-t-2 border-white/25 pt-4">
                <p className="flex items-center gap-2 text-white/85">
                  <span className={`w-3 h-3 rounded-full ${DOT[rec.status]}`} />
                  {topic}
                </p>
                <p className="mt-1 font-display text-2xl font-bold">{verdict}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-white/85">{rec.message}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

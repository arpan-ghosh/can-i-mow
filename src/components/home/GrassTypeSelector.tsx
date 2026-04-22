'use client';

import type { GrassCategory, GrassTypeConfig } from '@/lib/types';
import { GRASS_PRESETS } from '@/lib/constants';

interface GrassTypeSelectorProps {
  value: GrassTypeConfig;
  onChange: (config: GrassTypeConfig) => void;
}

export default function GrassTypeSelector({ value, onChange }: GrassTypeSelectorProps) {
  const categories: Exclude<GrassCategory, 'custom'>[] = ['cool-season', 'warm-season'];

  const handleCategoryClick = (cat: Exclude<GrassCategory, 'custom'>) => {
    const preset = GRASS_PRESETS[cat];
    onChange({
      category: cat,
      variety: preset.varieties[0].value,
      thresholds: preset.thresholds,
    });
  };

  return (
    <div>
      <label className="block text-xs font-medium text-grass-600 mb-2">Grass Type</label>
      <div className="grid grid-cols-2 gap-2">
        {categories.map((cat) => {
          const preset = GRASS_PRESETS[cat];
          const isSelected = value.category === cat;
          return (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all text-sm ${
                isSelected
                  ? 'border-grass-400 bg-grass-50 text-grass-700'
                  : 'border-grass-100 bg-white text-grass-500 hover:border-grass-200'
              }`}
            >
              <span className="font-semibold">{preset.label}</span>
              <span className="text-[11px] text-grass-400 text-center leading-tight">{preset.description}</span>
            </button>
          );
        })}
      </div>

      {/* Variety chips */}
      {value.category !== 'custom' && (
        <div className="flex flex-wrap gap-1.5 mt-2">
          {GRASS_PRESETS[value.category].varieties.map((v) => (
            <button
              key={v.value}
              onClick={() => onChange({ ...value, variety: v.value })}
              className={`px-2.5 py-1 rounded-full text-xs transition-all ${
                value.variety === v.value
                  ? 'bg-grass-500 text-white'
                  : 'bg-grass-50 text-grass-600 hover:bg-grass-100'
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

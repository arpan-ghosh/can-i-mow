'use client';

import { useState } from 'react';
import type { YardSize } from '@/lib/types';
import { YARD_PRESETS } from '@/lib/constants';

interface YardSizeSelectorProps {
  value: YardSize;
  onChange: (size: YardSize, customSqFt?: number) => void;
}

const sizeIcons: Record<Exclude<YardSize, 'custom'>, string> = {
  small: 'S',
  medium: 'M',
  large: 'L',
  xl: 'XL',
};

export default function YardSizeSelector({ value, onChange }: YardSizeSelectorProps) {
  const [customSqFt, setCustomSqFt] = useState('');
  const [showCustom, setShowCustom] = useState(value === 'custom');

  const handlePresetClick = (size: Exclude<YardSize, 'custom'>) => {
    setShowCustom(false);
    onChange(size);
  };

  const handleCustomToggle = () => {
    setShowCustom(true);
    onChange('custom', customSqFt ? parseInt(customSqFt) : undefined);
  };

  const handleCustomChange = (val: string) => {
    setCustomSqFt(val);
    if (val) {
      onChange('custom', parseInt(val));
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <label className="block text-sm font-medium text-grass-700 mb-2 text-center">
        Yard Size
      </label>
      <div className="grid grid-cols-4 gap-2">
        {(Object.keys(YARD_PRESETS) as Exclude<YardSize, 'custom'>[]).map((size) => (
          <button
            key={size}
            onClick={() => handlePresetClick(size)}
            className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 transition-all text-sm ${
              value === size && !showCustom
                ? 'border-grass-400 bg-grass-50 text-grass-700'
                : 'border-grass-100 bg-white text-grass-500 hover:border-grass-200 hover:bg-grass-50/50'
            }`}
          >
            <span className="text-lg font-bold">{sizeIcons[size]}</span>
            <span className="font-medium">{YARD_PRESETS[size].label}</span>
            <span className="text-xs text-grass-400">{YARD_PRESETS[size].sqFt}</span>
          </button>
        ))}
      </div>

      <button
        onClick={handleCustomToggle}
        className={`mt-2 w-full text-center text-xs py-1.5 rounded-lg transition-colors ${
          showCustom ? 'text-grass-600 font-medium' : 'text-grass-400 hover:text-grass-500'
        }`}
      >
        {showCustom ? 'Custom size selected' : 'Enter custom square footage'}
      </button>

      {showCustom && (
        <div className="mt-2">
          <input
            type="number"
            value={customSqFt}
            onChange={(e) => handleCustomChange(e.target.value)}
            placeholder="Square footage..."
            min="500"
            max="100000"
            className="w-full h-10 px-4 rounded-xl border-2 border-grass-200 bg-white text-grass-800 placeholder:text-grass-300 text-sm focus:outline-none focus:border-grass-400 focus:ring-2 focus:ring-grass-100 transition-all"
          />
        </div>
      )}
    </div>
  );
}

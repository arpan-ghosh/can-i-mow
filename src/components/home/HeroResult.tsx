'use client';

import type { MowCheckResponse } from '@/lib/types';

interface HeroResultProps {
  result: MowCheckResponse | null;
  loading: boolean;
}

export default function HeroResult({ result, loading }: HeroResultProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 animate-pulse">
        <div className="w-40 h-40 rounded-full bg-grass-100 flex items-center justify-center">
          <svg className="w-16 h-16 text-grass-300 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
        <p className="text-grass-600 font-medium">Checking conditions...</p>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center gap-4 py-12">
        <div className="w-40 h-40 rounded-full bg-grass-50 border-4 border-dashed border-grass-200 flex items-center justify-center">
          <svg className="w-16 h-16 text-grass-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 17h1l2-6h6l1 3h5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="7" cy="19" r="2" />
            <circle cx="17" cy="19" r="2" />
            <path d="M12 11V5h2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <p className="text-grass-600/60 text-lg">Enter your location to find out</p>
      </div>
    );
  }

  const { canMow, confidence, reasons } = result;

  // Determine display state
  const isYes = canMow;
  const isMaybe = canMow && confidence === 'low';

  let bgColor: string, borderColor: string, textColor: string, label: string, sublabel: string;

  if (!isYes) {
    bgColor = 'bg-red-50';
    borderColor = 'border-red-400';
    textColor = 'text-red-500';
    label = 'NOT NOW';
    sublabel = 'Conditions aren\'t ideal for mowing';
  } else if (isMaybe) {
    bgColor = 'bg-amber-50';
    borderColor = 'border-amber-400';
    textColor = 'text-amber-500';
    label = 'MAYBE';
    sublabel = 'Proceed with caution';
  } else {
    bgColor = 'bg-grass-50';
    borderColor = 'border-grass-400';
    textColor = 'text-grass-500';
    label = 'YES!';
    sublabel = confidence === 'high' ? 'Perfect conditions to mow!' : 'Conditions look good';
  }

  const badReasons = reasons.filter(r => r.status === 'bad');
  const cautionReasons = reasons.filter(r => r.status === 'caution');

  return (
    <div className="flex flex-col items-center gap-6 py-8 animate-in fade-in duration-500">
      {/* Big result circle */}
      <div className={`w-44 h-44 rounded-full ${bgColor} border-4 ${borderColor} flex flex-col items-center justify-center text-center transition-all duration-300`}>
        <span className={`text-3xl font-extrabold leading-tight ${textColor}`}>{label}</span>
      </div>
      <p className="text-lg text-grass-700 font-medium">{sublabel}</p>

      {/* Reason pills */}
      {(badReasons.length > 0 || cautionReasons.length > 0) && (
        <div className="flex flex-wrap justify-center gap-2 max-w-md">
          {badReasons.map((r, i) => (
            <span key={`bad-${i}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-red-50 text-red-700 border border-red-200">
              <span className="w-2 h-2 rounded-full bg-red-400" />
              {r.message}
            </span>
          ))}
          {cautionReasons.map((r, i) => (
            <span key={`caution-${i}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-amber-50 text-amber-700 border border-amber-200">
              <span className="w-2 h-2 rounded-full bg-amber-400" />
              {r.message}
            </span>
          ))}
        </div>
      )}

      {/* Good factors */}
      {reasons.filter(r => r.status === 'good').length > 0 && canMow && (
        <div className="flex flex-wrap justify-center gap-2 max-w-md">
          {reasons.filter(r => r.status === 'good').map((r, i) => (
            <span key={`good-${i}`} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-grass-50 text-grass-700 border border-grass-200">
              <span className="w-2 h-2 rounded-full bg-grass-400" />
              {r.message}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

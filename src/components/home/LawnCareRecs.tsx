import type { LawnCareRecommendation, GrowthRate } from '@/lib/types';

interface LawnCareRecsProps {
  recommendations: LawnCareRecommendation[];
  growthRate: GrowthRate;
}

const categoryIcons: Record<string, React.ReactNode> = {
  growth: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 20h10M12 20V8m-4 4 4-4 4 4" />
    </svg>
  ),
  watering: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
    </svg>
  ),
  fertilizing: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M11 20A7 7 0 0 1 9.8 6.9C15.5 4.9 17 3.5 17 3.5s.5 3 .5 6c0 3-2 5-4 6.5" />
      <path d="M12 20v-8" />
    </svg>
  ),
  seeding: (
    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v4m0 8v4m-6-10H2m20 0h-4" />
    </svg>
  ),
};

const statusColors: Record<string, string> = {
  good: 'border-grass-200 bg-grass-50/50',
  caution: 'border-amber-200 bg-amber-50/50',
  bad: 'border-red-200 bg-red-50/50',
};

const dotColors: Record<string, string> = {
  good: 'bg-grass-400',
  caution: 'bg-amber-400',
  bad: 'bg-red-400',
};

const growthBarColors: Record<GrowthRate, { width: string; color: string }> = {
  dormant: { width: 'w-1/6', color: 'bg-red-400' },
  slow: { width: 'w-2/6', color: 'bg-amber-400' },
  active: { width: 'w-4/6', color: 'bg-grass-400' },
  peak: { width: 'w-full', color: 'bg-grass-500' },
};

export default function LawnCareRecs({ recommendations, growthRate }: LawnCareRecsProps) {
  const growthRec = recommendations.find((r) => r.category === 'growth');
  const otherRecs = recommendations.filter((r) => r.category !== 'growth');

  return (
    <div>
      <label className="block text-xs font-medium text-grass-600 mb-2">Lawn Care Insights</label>

      {/* Growth rate bar */}
      {growthRec && (
        <div className="p-3 rounded-xl border border-grass-100 bg-white mb-2">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-medium text-grass-700">{growthRec.title}</span>
          </div>
          <div className="h-2 bg-grass-100 rounded-full overflow-hidden">
            <div className={`h-full rounded-full ${growthBarColors[growthRate].color} ${growthBarColors[growthRate].width} transition-all duration-500`} />
          </div>
          <p className="text-[11px] text-grass-500 mt-1.5">{growthRec.message}</p>
        </div>
      )}

      {/* Other recommendation cards */}
      <div className="space-y-2">
        {otherRecs.map((rec) => (
          <div key={rec.category} className={`flex items-start gap-2.5 p-3 rounded-xl border ${statusColors[rec.status]}`}>
            <div className="text-grass-500 shrink-0 mt-0.5">
              {categoryIcons[rec.category]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-grass-700">{rec.title}</span>
                <span className={`w-2 h-2 rounded-full ${dotColors[rec.status]} shrink-0`} />
              </div>
              <p className="text-[11px] text-grass-600 mt-0.5 leading-relaxed">{rec.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

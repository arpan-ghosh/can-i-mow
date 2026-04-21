import type { OrdinanceInfo } from '@/lib/types';

interface OrdinanceWarningProps {
  ordinance: OrdinanceInfo;
}

function formatHour(h: number): string {
  if (h === 0) return '12am';
  if (h === 12) return '12pm';
  return h > 12 ? `${h - 12}pm` : `${h}am`;
}

export default function OrdinanceWarning({ ordinance }: OrdinanceWarningProps) {
  if (!ordinance.found || !ordinance.hours) return null;

  const { jurisdiction, allowed, hours, gasOnly, note } = ordinance;

  return (
    <div className={`w-full max-w-md mx-auto mt-4 rounded-xl border-2 p-4 ${
      allowed
        ? 'border-grass-200 bg-grass-50/50'
        : 'border-amber-300 bg-amber-50'
    }`}>
      <div className="flex items-start gap-3">
        {/* Gavel / legal icon */}
        <div className={`shrink-0 mt-0.5 ${allowed ? 'text-grass-500' : 'text-amber-500'}`}>
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 10l-1.5 1.5L17 16l3-3-4.5-4.5L17 7l-3-3-1.5 1.5" />
            <path d="M9.5 13.5 6 17l3 3 3.5-3.5" />
            <path d="M3 21h4" />
          </svg>
        </div>

        <div className="flex-1">
          {!allowed ? (
            <>
              <p className="text-sm font-semibold text-amber-700">
                Local Ordinance Warning
              </p>
              <p className="text-sm text-amber-600 mt-1">
                Based on our research, <strong>{jurisdiction}</strong> restricts
                {gasOnly ? ' gas-powered' : ''} lawn equipment to{' '}
                <strong>{formatHour(hours.start)} {'\u2013'} {formatHour(hours.end)}</strong>.
                You may be outside the allowed window. <strong>Mow at your own risk.</strong>
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-grass-700">
                Local Ordinance {'\u2014'} You&apos;re Within Allowed Hours
              </p>
              <p className="text-sm text-grass-600 mt-1">
                <strong>{jurisdiction}</strong> allows
                {gasOnly ? ' gas-powered' : ''} lawn equipment{' '}
                <strong>{formatHour(hours.start)} {'\u2013'} {formatHour(hours.end)}</strong> today.
              </p>
            </>
          )}

          {note && (
            <p className="text-xs text-grass-500/60 mt-2 italic">
              {note}
            </p>
          )}

          <p className="text-xs text-grass-500/50 mt-2">
            This is based on our research and may not reflect the latest regulations.
            Always verify with your local government.
          </p>
        </div>
      </div>
    </div>
  );
}

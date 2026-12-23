import type { SkyMode } from './LawnScene';

const SKY: Record<SkyMode, string> = {
  day: 'from-[#74c3f2] to-[#d8f0fb]',
  golden: 'from-[#8fc4e8] via-[#ffdca0] to-[#ffc07a]',
  cloudy: 'from-[#a9bfcb] to-[#dfe8ea]',
  rain: 'from-[#8fa6b4] to-[#c3d1d6]',
  night: 'from-[#0f1c3f] to-[#2c4a72]',
};

const STARS = [[8, 12], [31, 9], [44, 22], [57, 8], [66, 38], [73, 16], [91, 30], [96, 10], [38, 44]];

function Cloud({ className, dim }: { className: string; dim: boolean }) {
  return (
    <svg viewBox="0 0 220 80" className={`absolute ${className}`} fill={dim ? '#eef3f5' : '#fff'}>
      <path d="M36 76C-4 76-4 36 32 36C36 8 78-2 98 22C122 6 154 18 156 42C196 34 214 76 180 76Z" />
    </svg>
  );
}

interface SkyProps {
  mode: SkyMode;
  /** 0 at sunrise, 1 at sunset. */
  dayFraction: number;
}

/** The sun sits where it really is between sunrise (left) and sunset (right). */
export default function Sky({ mode, dayFraction }: SkyProps) {
  const f = Math.min(1, Math.max(0, dayFraction));
  const top = 58 - 48 * (1 - (2 * f - 1) ** 2);
  const overcast = mode === 'cloudy' || mode === 'rain';

  return (
    <div aria-hidden="true" className={`absolute inset-0 overflow-hidden bg-gradient-to-b ${SKY[mode]}`}>
      {mode === 'night' ? (
        <>
          {STARS.map(([x, y]) => (
            <span key={x} className="absolute w-1 h-1 rounded-full bg-white/80" style={{ left: `${x}%`, top: `${y}%` }} />
          ))}
          <svg viewBox="0 0 100 100" className="absolute right-[10%] top-[14%] w-20 sm:w-28">
            <path d="M62 8A44 44 0 1 0 92 66A36 36 0 0 1 62 8Z" fill="#fdf3c8" />
          </svg>
        </>
      ) : (
        <>
          <div
            className={`absolute w-24 h-24 sm:w-36 sm:h-36 -translate-x-1/2 rounded-full bg-sun-400 ring-[18px] ring-sun-400/25 ${overcast ? 'opacity-40' : ''}`}
            style={{ left: `${10 + f * 80}%`, top: `${top}%` }}
          />
          <Cloud dim={overcast} className="w-24 sm:w-56 right-[22%] sm:right-[3%] top-[2%] sm:top-[16%]" />
          <Cloud dim={overcast} className="hidden sm:block w-32 left-[62%] top-[3%]" />
          {overcast && (
            <>
              <Cloud dim className="w-56 sm:w-96 left-[58%] top-[16%]" />
              <Cloud dim className="hidden sm:block w-72 right-[-4%] top-[10%]" />
            </>
          )}
        </>
      )}
      {mode === 'rain' && (
        <div
          className="v2-rain absolute -inset-y-20 inset-x-0 opacity-50"
          style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='80'%3E%3Cpath d='M20 8l-4 18M62 44l-4 18M84 4l-3 13' stroke='%23fff' stroke-width='2.5' stroke-linecap='round'/%3E%3C/svg%3E\")",
          }}
        />
      )}
    </div>
  );
}

export type SkyMode = 'day' | 'golden' | 'cloudy' | 'rain' | 'night';

interface Palette {
  hillFar: string;
  hillNear: string;
  bands: [string, string];
  uncut: string;
  blades: string;
  tree: string;
  treeLight: string;
  wall: string;
  wallShade: string;
  roof: string;
  window: string;
}

const DAY: Palette = {
  hillFar: '#a9d8b4', hillNear: '#7cc07f',
  bands: ['#5fb53a', '#4ba332'],
  uncut: '#35852b', blades: '#2c7426',
  tree: '#2f7d3a', treeLight: '#469a47',
  wall: '#fffaf0', wallShade: '#e3dccb', roof: '#46566b', window: '#8cc4e6',
};

const PALETTES: Record<SkyMode, Palette> = {
  day: DAY,
  golden: { ...DAY, hillFar: '#d9c08f', hillNear: '#9db566', bands: ['#7fb23a', '#67a033'], wall: '#fff0d2', window: '#ffd873' },
  cloudy: { ...DAY, hillFar: '#a3bfb5', hillNear: '#7ba987', bands: ['#58a340', '#479238'], wall: '#f1efe8' },
  rain: { ...DAY, hillFar: '#8ba8a5', hillNear: '#658f78', bands: ['#468c3a', '#3a7c33'], uncut: '#2b6a29', blades: '#235a22', wall: '#dfe0da', wallShade: '#c5c8c1', window: '#ffd873' },
  night: {
    hillFar: '#1f3f5c', hillNear: '#1b4a4a',
    bands: ['#23613a', '#1d5433'], uncut: '#164329', blades: '#123822',
    tree: '#123a2c', treeLight: '#1a4a37',
    wall: '#7487a0', wallShade: '#5d7089', roof: '#22314a', window: '#ffd873',
  },
};

const W = 1440;
const H = 460;
const BAND_OFFSETS = [0, 14, 34, 62, 100, 152, 220];
const MOWER_X = 860;

/** Height of the lawn's curved horizon at x, shifted down by `offset`. */
function lawnY(x: number, offset: number): number {
  const t = x / W;
  return (1 - t) ** 2 * 190 + 2 * t * (1 - t) * 110 + t ** 2 * 180 + offset;
}

const bandPath = (offset: number) =>
  `M0 ${190 + offset}Q720 ${110 + offset} ${W} ${180 + offset}V${H}H0Z`;

/** Deterministic grass blades, so server and client render the same path. */
function blades(from: number, to: number, step: number, height: number, baseY: (x: number) => number): string {
  let d = '';
  for (let i = 0, x = from; x < to; i++, x += step) {
    const h = height * (0.7 + 0.3 * Math.sin(i * 2.4)) + height * 0.2 * Math.sin(i * 5.1);
    const lean = Math.sin(i * 1.7) * step * 0.7;
    const y = baseY(x);
    d += `M${x.toFixed(1)} ${(y + 3).toFixed(1)}L${(x + step / 2 + lean).toFixed(1)} ${(y - h).toFixed(1)}L${(x + step * 1.2).toFixed(1)} ${(y + 3).toFixed(1)}Z`;
  }
  return d;
}

function uncutPath(): string {
  const xs = Array.from({ length: 21 }, (_, i) => (i * MOWER_X) / 20);
  const top = xs.map((x) => `${x.toFixed(1)} ${lawnY(x, 100).toFixed(1)}`);
  const bottom = [...xs].reverse().map((x) => `${x.toFixed(1)} ${lawnY(x, 152).toFixed(1)}`);
  return `M${[...top, ...bottom].join('L')}Z`;
}

const UNCUT = uncutPath();
const UNCUT_BLADES = blades(0, MOWER_X - 10, 9, 20, (x) => lawnY(x, 102));
const FRONT_BLADES = blades(-10, W, 17, 46, () => H - 3);

function Tree({ x, y, s, p }: { x: number; y: number; s: number; p: Palette }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-6 0V-46H6V0Z" fill="#6b4a32" />
      <path d="M0-150C34-150 44-124 42-108C62-98 58-58 26-52C10-44-14-44-28-52C-60-58-62-96-42-108C-46-128-32-150 0-150Z" fill={p.tree} />
      <path d="M-6-144C-30-142-38-122-34-106C-52-98-52-70-32-64C-20-84-10-110-6-144Z" fill={p.treeLight} />
    </g>
  );
}

function Mower() {
  return (
    <g transform={`translate(${MOWER_X} ${(lawnY(MOWER_X, 148)).toFixed(1)})`}>
      <ellipse cx="62" cy="4" rx="108" ry="9" fill="#0d2814" opacity=".3" />
      {/* handle and grip */}
      <path d="M104-34L196-150H222" fill="none" stroke="#26332c" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M202-150H224" stroke="#ffcf33" strokeWidth="11" strokeLinecap="round" />
      {/* grass bag */}
      <path d="M106-58L158-84Q178-60 170-22Q138-10 108-20Z" fill="#33443a" />
      <path d="M106-58L158-84L161-72L107-44Z" fill="#4b6155" />
      {/* engine */}
      <rect x="30" y="-78" width="50" height="34" rx="6" fill="#26332c" />
      <rect x="24" y="-88" width="62" height="14" rx="7" fill="#3d5045" />
      <rect x="82" y="-66" width="13" height="16" rx="3" fill="#a9b5ae" />
      {/* deck */}
      <path d="M-22-14Q-22-46 14-48H98Q118-46 120-14Z" fill="#d93a24" />
      <path d="M-22-14Q-22-20-20-25H119L120-14Z" fill="#a92716" />
      <path d="M-8-36Q0-44 16-44H92" fill="none" stroke="#ff8a70" strokeWidth="4" strokeLinecap="round" />
      {/* wheels */}
      {[{ x: 0, r: 19 }, { x: 102, r: 23 }].map(({ x, r }) => (
        <g key={x} transform={`translate(${x} ${2 - r})`}>
          <circle r={r} fill="#1b2620" />
          <circle r={r * 0.55} fill="#f4f1e6" />
          <circle r={r * 0.2} fill="#1b2620" />
        </g>
      ))}
    </g>
  );
}

export default function LawnScene({ mode, mowing }: { mode: SkyMode; mowing: boolean }) {
  const p = PALETTES[mode];

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMax slice"
      className="block overflow-visible w-full h-[250px] sm:h-[320px] lg:h-[clamp(320px,28vw,520px)]"
      aria-hidden="true"
    >
      <path d="M0 130Q200 50 460 104T980 84T1440 110V260H0Z" fill={p.hillFar} />
      <path d="M0 168Q260 96 560 138T1100 118T1440 152V280H0Z" fill={p.hillNear} />

      <Tree x={150} y={176} s={0.95} p={p} />
      <Tree x={395} y={160} s={0.8} p={p} />
      <Tree x={1140} y={166} s={0.72} p={p} />
      <Tree x={1270} y={176} s={1.05} p={p} />

      {/* house */}
      <g transform="translate(450 0)">
        <path d="M112 26H132V62H112Z" fill={p.wallShade} />
        <path d="M0 88H104V168H0Z" fill={p.wall} />
        <path d="M104 88H188V168H104Z" fill={p.wallShade} />
        <path d="M52 34L-10 92H114Z" fill={p.wall} />
        <path d="M52 30H150L202 92H112Z" fill={p.roof} />
        <path d="M52 28L-14 90L-6 97L52 43L108 97L116 90Z" fill={p.roof} />
        <path d="M18 104H46V130H18Z" fill={p.window} />
        <path d="M124 106H168V130H124Z" fill={p.window} />
        <path d="M32 104V130M18 117H46M146 106V130" stroke={p.wall} strokeWidth="3" />
        <path d="M64 108H88V168H64Z" fill="#c9301c" />
        <circle cx="83" cy="138" r="2.5" fill="#ffcf33" />
      </g>

      {BAND_OFFSETS.map((offset, i) => (
        <path key={offset} d={bandPath(offset)} fill={p.bands[i % 2]} />
      ))}

      {!mowing && (
        <>
          <path d={UNCUT} fill={p.uncut} />
          <path d={UNCUT_BLADES} fill={p.uncut} />
        </>
      )}

      <g className={mowing ? 'v2-mowing' : undefined}>
        <Mower />
      </g>

      <path d={FRONT_BLADES} fill={p.blades} />
    </svg>
  );
}

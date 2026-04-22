# CanIMow.com - Project Guide

## Overview
**canimow.com** / **canicutthegrass.com** — A website that tells you if you can mow your lawn right now, based on weather, daylight, rain forecast, sun exposure, soil temperature, local noise ordinances, and grass type.

## Tech Stack
- **Next.js 16** (App Router, TypeScript, `src/` directory)
- **Tailwind CSS v4** with custom grass-green theme (`@theme inline` in globals.css)
- **suncalc** — sunrise/sunset calculation (no API call)
- **date-fns** — date formatting
- **@vercel/analytics** — visitor tracking
- No database, no ORM, no state management library

## Hosting & Deployment
- **Vercel** (free tier) — auto-deploys on push to `main`
- **Domains**: `canimow.com` and `canicutthegrass.com` (Namecheap DNS → Vercel)
- `canicutthegrass.com` 301-redirects to `canimow.com` via `src/proxy.ts`
- Vercel handles HTTPS automatically

## Git Rules — CRITICAL

### Never commit these:
- **`package-lock.json`** — gitignored because local installs go through [REDACTED] [REDACTED] (`[REDACTED].eng.[REDACTED].com`) which embeds auth tokens and corporate registry URLs into the lockfile. Vercel generates its own clean lockfile from `package.json`.
- **`.npmrc`** — same reason, corporate registry config breaks Vercel builds
- **Any file containing `[REDACTED].eng.[REDACTED].com`** — causes E401 on Vercel deploy

### Commit author:
- **Name**: Arpan Ghosh
- **Email**: arpanghosh95@gmail.com
- **No co-authors** — do not add `Co-Authored-By` lines

### Git config (run once per clone):
```bash
git config user.name "Arpan Ghosh"
git config user.email "arpanghosh95@gmail.com"
```

### SSH remote uses personal GitHub alias:
```
origin  git@github.com-personal:arpan-ghosh/can-i-mow.git
```
The `github.com-personal` host alias is defined in `~/.ssh/config` and uses `~/.ssh/id_ed25519_personal` (the `arpan-ghosh` GitHub account). The default `github.com` SSH key authenticates as `aghosh_tenb` ([REDACTED] work account) which does NOT have access to this repo.

## npm Installs (VPN/Corporate Network)
The [REDACTED] VPN blocks `registry.npmjs.org`. When installing packages locally, use:
```bash
npm install --registry=https://[REDACTED].eng.[REDACTED].com/[REDACTED]/api/npm/[REDACTED]-cloud-node/ <package>
```
Do NOT create a project-level `.npmrc` — it will break Vercel.

## Project Structure
```
src/
├── app/
│   ├── layout.tsx              # Root layout, fonts, SEO metadata, cookie consent, analytics
│   ├── page.tsx                # Home: all state management, client-side lawn care computation
│   ├── globals.css             # Tailwind theme: grass-*, earth-*, sky-*, amber-*, red-*
│   ├── sitemap.ts              # Dynamic sitemap
│   ├── privacy/page.tsx        # Privacy policy
│   ├── terms/page.tsx          # Terms with legal disclaimers
│   ├── api/
│   │   ├── geocode/route.ts    # Zippopotam.us (zips) + Nominatim (addresses) + Census fallback
│   │   ├── autocomplete/route.ts # Debounced suggestions as user types
│   │   ├── mow-check/route.ts  # Orchestrator: weather + sun + soil temp + ordinance + engine
│   │   └── ordinance-search/route.ts # Async DuckDuckGo scrape for unknown jurisdictions
│   └── proxy.ts                # canicutthegrass.com → canimow.com redirect
├── components/
│   ├── layout/                 # Header, Footer, AdSlot
│   ├── home/
│   │   ├── HeroResult.tsx      # Big YES/NO/MAYBE circle
│   │   ├── LocationInput.tsx   # Address/zip input with autocomplete dropdown
│   │   ├── YardSizeSelector.tsx # S/M/L/XL grid
│   │   ├── WeatherDetails.tsx  # 4-card weather grid
│   │   ├── SunTimeline.tsx     # Sunrise-to-sunset bar
│   │   ├── RainForecast.tsx    # 8-hour rain bar chart
│   │   ├── OrdinanceWarning.tsx # Legal ordinance advisory
│   │   ├── DisclaimerBanner.tsx # Legal disclaimers
│   │   ├── AdvancedSection.tsx # Collapsible wrapper
│   │   ├── SoilTemp.tsx        # Soil temperature card
│   │   ├── GrassTypeSelector.tsx # Cool/warm season + variety chips
│   │   ├── LawnCareRecs.tsx    # Watering/fertilizing/seeding/growth cards
│   │   └── CalendarScheduler.tsx # Weekly/biweekly schedule + .ics + Google Calendar
│   └── shared/
│       └── CookieConsent.tsx   # GDPR/CCPA banner
├── lib/
│   ├── types.ts                # All TypeScript interfaces
│   ├── constants.ts            # Thresholds, yard presets, grass presets
│   ├── weather.ts              # Weather.gov API client + soil temp + caching
│   ├── geocode.ts              # Zippopotam.us + Nominatim + Census geocoder
│   ├── sun.ts                  # suncalc wrapper
│   ├── mow-engine.ts           # Decision algorithm (7 factors → YES/NO)
│   ├── ordinances.ts           # Static ordinance DB lookup (20 jurisdictions)
│   ├── ordinances.json         # Ordinance data
│   ├── ordinance-search.ts     # Async web search for unknown jurisdictions
│   ├── lawn-care.ts            # Growth rate + watering/fertilizing/seeding recommendations
│   └── calendar.ts             # .ics generation + Google Calendar URL builder
└── hooks/
    └── useGeolocation.ts       # Browser Geolocation API wrapper
```

## API Strategy
All external calls proxied through Next.js route handlers.

| Data | Source | Fallback |
|------|--------|----------|
| Zip codes | Zippopotam.us | Nominatim → Census |
| Addresses | Nominatim | Census |
| Weather | Weather.gov | — |
| Soil temp | Weather.gov raw gridpoints | Graceful `available: false` |
| Sunrise/sunset | suncalc (local calc) | — |
| Ordinances | Static JSON (20 cities) | DuckDuckGo scrape |

Caching: in-memory `Map` with TTL. Grid info: 24h. Observations: 10min. Forecast: 30min. Soil temp: 30min.

## Mow Decision Engine (`mow-engine.ts`)
7 factors, each returns `good` / `caution` / `bad`:
1. Rain (currently raining or high probability)
2. Temperature (too cold < 40°F, too hot > 100°F)
3. Wind (> 25 mph or gusts > 35)
4. Humidity (> 90% or dangerous heat index)
5. Daylight (before dawn, can't finish before sunset)
6. Rain forecast (during mow window)
7. Sun exposure (peak sun + clear sky → wear sunscreen)

Any `bad` → NOT NOW. All `good` → YES (high confidence). Mix → YES with scaled confidence.

Ordinances are **advisory only** — never change the YES/NO answer.

## Advanced Mode (collapsible section)
- Lawn care recommendations computed **client-side** in `page.tsx` using `useMemo`
- Changing grass type recalculates instantly (no API call)
- Only soil temperature comes from the API
- Grass type persisted in `localStorage` key `canimow-grass-type`
- Calendar .ics files generated client-side as Blob downloads

## Key Decisions
- US-only for now (Weather.gov is US-only)
- No component library (Tailwind utilities only)
- No database needed (everything is stateless)
- Nominatim rate limited to 1 req/sec (server-side timestamp check)
- `proxy.ts` replaces deprecated `middleware.ts` in Next.js 16

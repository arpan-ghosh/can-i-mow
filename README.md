# Can I Mow? 

**Real-time lawn mowing conditions at a glance.**

[canimow.com](https://www.canimow.com) · [mylawnforecast.com](https://www.mylawnforecast.com) · [canicutthegrass.com](https://www.canicutthegrass.com) · [iOS App](https://apps.apple.com/nz/app/can-i-mow/id6771126397)*

---

## What is this?

**Can I Mow?** answers the question every homeowner asks before stepping outside: *"Is now actually a good time to mow?"*

Enter your ZIP code or city, tap the GPS button, and the app checks 7 real-time weather factors to give you a clear **YES**, **MAYBE**, or **NOT NOW** answer — with the reasoning behind it, a 7-day forecast of your next best windows, local noise ordinance warnings, and a full suite of lawn care insights.

Powered by [Weather.gov](https://weather.gov). US locations only. No account required, no ads, no data sold.

---

## Screenshots

<table>
  <tr>
    <td align="center"><img src="screenshots/01-home.png" width="180"/><br/><sub>Home screen</sub></td>
    <td align="center"><img src="screenshots/02-result-yes.png" width="180"/><br/><sub>YES result + conditions</sub></td>
    <td align="center"><img src="screenshots/03-next-windows.png" width="180"/><br/><sub>Next recommended windows</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="screenshots/04-weather-details.png" width="180"/><br/><sub>Weather details + ordinance</sub></td>
    <td align="center"><img src="screenshots/05-advanced.png" width="180"/><br/><sub>Advanced lawn care insights</sub></td>
    <td align="center"><img src="screenshots/06-schedule.png" width="180"/><br/><sub>Mow schedule planner</sub></td>
  </tr>
</table>

---

## Features

### Core mowing check
- **YES / MAYBE / NOT NOW** answer with confidence level
- **7-factor analysis** runs on every check (see [How it works](#how-it-works))
- **Reason pills** — each factor shown as a green / amber / red tag so you know exactly what's holding you back
- **Yard size selector** — Small (< 3,000 sq ft) · Medium (3,000–8,000) · Large (8,000–20,000) · XL (20,000+) — adjusts the mow window duration used in daylight and rain calculations

### Location
- **Text search** — ZIP code or city name with live autocomplete suggestions
- **GPS** — one-tap location detection via browser or native device location
- Geocoded via Zippopotam.us (ZIP codes) + Nominatim + US Census fallback

### Next recommended windows
- Scans the **next 7 days** of hourly Weather.gov forecasts
- Surfaces the **next 3 ideal mowing windows** with temperature, wind speed, and rain probability for each
- Auto-expands when the current answer is NOT NOW; collapses when YES

### Local ordinances
- **Static database** of noise ordinances for 20+ US cities (San Francisco, NYC, Chicago, etc.)
- **Async web search fallback** for locations not in the database
- Ordinances are advisory — they never change the YES/NO answer, only surface a warning

### Weather details
- Temperature (°F), humidity (%), wind speed + gusts (mph), rain chance (%)
- **8-hour rain bar chart** with your mow window highlighted in green
- **Sunrise-to-sunset timeline** showing your current position, mow window finish time, and a warning if mowing would extend past sunset

### Advanced lawn care *(collapsible)*
- **Grass type selector** — Cool-season (Kentucky Bluegrass, Fescue, Ryegrass) or Warm-season (Bermuda, St. Augustine, Zoysia, Centipede)
- **Growth rate indicator** — Dormant → Slow → Active → Peak, calculated from air and soil temperature against your grass type's ideal thresholds
- **Watering recommendation** — based on rain forecast and current humidity
- **Fertilizing guidance** — soil temperature vs. ideal fertilizer uptake range for your grass variety
- **Seeding conditions** — soil temperature vs. germination threshold for your grass
- Grass type preference saved locally; changing it recalculates instantly with no API call

### Mow schedule planner
- Pick frequency: **Weekly** or **Bi-Weekly**
- Pick preferred **day of week** and **time of day** (6 AM – 6 PM)
- **Add to iPhone Calendar** — creates a native recurring calendar event with a 30-minute pre-mow reminder (iOS app)
- **Add to Google Calendar** — opens Google Calendar with the recurring event pre-filled (web + iOS)

---

## How it works

Every mow check runs 7 independent factors. Each returns `good`, `caution`, or `bad`:

| # | Factor | Bad condition |
|---|--------|---------------|
| 1 | **Rain (current)** | Currently raining or precipitation probability ≥ 56.8% |
| 2 | **Temperature** | Below 40°F or above 100°F |
| 3 | **Wind** | Speed > 25 mph or gusts > 35 mph |
| 4 | **Humidity** | > 90% or dangerous heat index combination |
| 5 | **Daylight** | Before dawn, or not enough daylight remaining to finish the mow |
| 6 | **Rain forecast** | Rain likely during your mow window |
| 7 | **Sun exposure** | Peak sun + clear sky — caution, wear sunscreen |

**Decision logic:**
- Any `bad` factor → **NOT NOW**
- All `good` → **YES** (high confidence)
- Mix of `good` + `caution` → **YES** or **MAYBE** with scaled confidence

Ordinances are evaluated separately and surface an advisory banner — they never override the weather verdict.

---

## Tech stack

### Web (`/src`)

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS v4 with custom grass-green theme |
| Weather data | [Weather.gov API](https://www.weather.gov/documentation/services-web-api) |
| Geocoding | Zippopotam.us · Nominatim · US Census |
| Sun calculations | `suncalc` (computed locally, no API call) |
| Date formatting | `date-fns` |
| Analytics | Vercel Analytics |
| Hosting | Vercel (free tier, auto-deploys on push to `main`) |

### iOS app (`/mobile`)

| Layer | Technology |
|-------|-----------|
| Framework | Expo 54 / React Native 0.81 |
| Navigation | Expo Router |
| Location | `expo-location` |
| Calendar | `expo-calendar` |
| Icons | `@expo/vector-icons` (Ionicons + MaterialCommunityIcons) |
| Build + deploy | EAS Build → App Store |

### Data sources

| Data | Source | Fallback |
|------|--------|---------|
| ZIP code lookup | Zippopotam.us | Nominatim → US Census |
| Address geocoding | Nominatim | US Census |
| Weather observations | Weather.gov `/observations` | — |
| Hourly forecast | Weather.gov `/gridpoints/{id}/forecast/hourly` | — |
| Soil temperature | Weather.gov raw gridpoints | Graceful `available: false` |
| Sunrise / sunset | `suncalc` (computed locally) | — |
| Ordinances | Static JSON (20+ cities) | DuckDuckGo async scrape |

**Server-side caching** (in-memory Map with TTL):

| Data | TTL |
|------|-----|
| Grid info | 24 hours |
| Weather observations | 10 minutes |
| Hourly forecast | 30 minutes |
| Soil temperature | 30 minutes |

---

## Project structure

```
can-i-mow/
├── src/
│   ├── app/
│   │   ├── page.tsx                 # Home page — all state, layout, API orchestration
│   │   ├── layout.tsx               # Root layout, SEO metadata, analytics
│   │   ├── globals.css              # Tailwind v4 theme (grass-*, earth-*, sky-*, amber-*)
│   │   ├── api/
│   │   │   ├── mow-check/           # Main decision engine — weather + sun + ordinance
│   │   │   ├── geocode/             # ZIP code + address → lat/lng
│   │   │   ├── autocomplete/        # Live location suggestions as user types
│   │   │   ├── next-windows/        # Next 3 ideal mow windows from 7-day hourly forecast
│   │   │   └── ordinance-search/    # Async DuckDuckGo ordinance lookup
│   │   ├── privacy/                 # Privacy policy
│   │   ├── terms/                   # Terms of use
│   │   ├── blog/                    # SEO lawn care articles
│   │   └── sitemap.ts               # Dynamic sitemap
│   ├── components/
│   │   └── home/
│   │       ├── HeroResult.tsx       # Big YES/MAYBE/NOT NOW circle
│   │       ├── LocationInput.tsx    # Address/ZIP input with autocomplete
│   │       ├── YardSizeSelector.tsx # S/M/L/XL size grid
│   │       ├── WeatherDetails.tsx   # 4-card weather grid
│   │       ├── SunTimeline.tsx      # Sunrise-to-sunset bar
│   │       ├── RainForecast.tsx     # 8-hour rain bar chart
│   │       ├── NextMowWindows.tsx   # Next 3 good windows
│   │       ├── OrdinanceWarning.tsx # Local ordinance advisory
│   │       ├── AdvancedSection.tsx  # Collapsible wrapper
│   │       ├── GrassTypeSelector.tsx
│   │       ├── SoilTemp.tsx
│   │       ├── LawnCareRecs.tsx
│   │       └── CalendarScheduler.tsx
│   └── lib/
│       ├── mow-engine.ts            # 7-factor decision algorithm
│       ├── weather.ts               # Weather.gov client + in-memory cache
│       ├── geocode.ts               # Multi-source geocoder with fallbacks
│       ├── sun.ts                   # suncalc wrapper
│       ├── ordinances.ts            # Static ordinance DB lookup
│       ├── ordinance-search.ts      # Async web search for unknown jurisdictions
│       ├── lawn-care.ts             # Growth rate + watering/fertilizing/seeding logic
│       ├── calendar.ts              # .ics generation + Google Calendar URL builder
│       └── types.ts                 # All TypeScript interfaces
│
├── mobile/                          # Expo React Native iOS app
│   ├── app/
│   │   ├── _layout.tsx              # Expo Router root layout
│   │   └── index.tsx                # Main screen — all state + UI
│   ├── components/
│   │   ├── HeroResult.tsx           # YES/MAYBE/NOT NOW circle
│   │   ├── WeatherCards.tsx         # 4-card weather grid
│   │   ├── SunTimeline.tsx          # Daylight window bar
│   │   ├── RainBars.tsx             # 8-hour rain chart
│   │   ├── NextMowWindows.tsx       # Next 3 recommended windows
│   │   ├── OrdinanceWarning.tsx     # Ordinance advisory banner
│   │   ├── GrassTypeSelector.tsx    # Grass type + variety picker
│   │   ├── LawnCareRecs.tsx         # Growth rate + care cards
│   │   └── MowScheduler.tsx         # Weekly/biweekly schedule + calendar export
│   └── lib/
│       ├── api.ts                   # All calls to https://www.canimow.com
│       ├── types.ts                 # TypeScript interfaces
│       ├── constants.ts             # Colors, yard/grass presets
│       └── calendar.ts              # Google Calendar URL + iOS Calendar event builder
│
└── screenshots/                     # App screenshots (README + App Store)
```

---

## Local development

```bash
# Install dependencies
npm install

# Start dev server on port 3000
npm run dev
```

No environment variables are required for local development. Weather.gov and the geocoding APIs are public and key-free.

> **Important:** Never run `npm run build` locally — it corrupts the Next.js dev cache. If accidentally run, delete `.next/` and restart the dev server.

---

## Deployment

The web app auto-deploys to Vercel on every push to `main`. If the auto-deploy doesn't trigger, deploy manually:

```bash
vercel --prod
```

---

## iOS app development

```bash
cd mobile
npm install

# Run on iOS Simulator (first run compiles native project, ~10 min)
npx expo run:ios

# Press 'r' in Metro terminal to hot-reload JS changes
# Native module changes require a full expo run:ios rebuild

# Build production .ipa on Expo cloud and submit to App Store
npx eas-cli@latest build --platform ios --profile production --auto-submit
```

---

## Privacy

- No user accounts or login of any kind
- Location coordinates are used only to call Weather.gov — never stored or logged
- Grass type preference is stored in `localStorage` (web) / `AsyncStorage` (iOS) — never sent to any server
- Calendar events are created entirely on-device; no event data leaves the device
- Full privacy policy: [canimow.com/privacy](https://www.canimow.com/privacy)

---

## License

MIT — personal project by [Arpan Ghosh](https://github.com/arpan-ghosh).

import ordinanceData from './ordinances.json';

export interface Ordinance {
  name: string;
  state: string;
  weekday: { start: number; end: number };
  weekend: { start: number; end: number };
  gasOnly: boolean;
  note: string;
}

export interface OrdinanceCheck {
  found: boolean;
  jurisdiction: string | null;
  allowed: boolean;
  hours: { start: number; end: number } | null;
  gasOnly: boolean;
  note: string | null;
}

const jurisdictions: Ordinance[] = ordinanceData.jurisdictions;

// Build lookup keys: "city,state" and "county,state" normalized
const lookupMap = new Map<string, Ordinance>();
for (const j of jurisdictions) {
  const key = `${j.name.toLowerCase()},${j.state.toLowerCase()}`;
  lookupMap.set(key, j);
}

/**
 * Try to match a reverse-geocoded display name to a jurisdiction in our database.
 * Display names from Nominatim look like:
 *   "Bethesda, Montgomery County, Maryland, 20814, United States"
 *   "Capitol Hill, Washington, District of Columbia, 20003, United States"
 */
export function findOrdinance(displayName: string): Ordinance | null {
  const lower = displayName.toLowerCase();

  // Direct match against each jurisdiction
  for (const j of jurisdictions) {
    const name = j.name.toLowerCase();
    const state = j.state.toLowerCase();

    // Check if jurisdiction name appears in the display string
    // and state abbreviation or full state name appears too
    const stateNames: Record<string, string> = {
      md: 'maryland', dc: 'district of columbia', va: 'virginia',
      ny: 'new york', ca: 'california', il: 'illinois',
      ma: 'massachusetts', wa: 'washington', or: 'oregon',
      co: 'colorado', tx: 'texas', fl: 'florida',
      hi: 'hawaii', az: 'arizona', mn: 'minnesota', tn: 'tennessee',
    };

    const fullState = stateNames[state] || state;
    const nameMatch = lower.includes(name);
    const stateMatch = lower.includes(fullState) || lower.includes(`, ${state},`) || lower.endsWith(`, ${state}`);

    if (nameMatch && stateMatch) {
      return j;
    }
  }

  return null;
}

/**
 * Check if mowing is allowed right now based on local ordinances.
 */
export function checkOrdinance(displayName: string): OrdinanceCheck {
  const ordinance = findOrdinance(displayName);

  if (!ordinance) {
    return {
      found: false,
      jurisdiction: null,
      allowed: true,
      hours: null,
      gasOnly: false,
      note: null,
    };
  }

  const now = new Date();
  const day = now.getDay(); // 0=Sun, 6=Sat
  const hour = now.getHours();
  const isWeekend = day === 0 || day === 6;
  const hours = isWeekend ? ordinance.weekend : ordinance.weekday;
  const allowed = hour >= hours.start && hour < hours.end;

  return {
    found: true,
    jurisdiction: `${ordinance.name}, ${ordinance.state}`,
    allowed,
    hours,
    gasOnly: ordinance.gasOnly,
    note: ordinance.note,
  };
}

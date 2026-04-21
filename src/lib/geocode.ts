export interface GeocodeResult {
  lat: number;
  lng: number;
  displayName: string;
}

const IS_ZIP = /^\d{5}(-\d{4})?$/;

// Simple rate limiter: track last request timestamp
let lastNominatimRequest = 0;

async function waitForRateLimit() {
  const now = Date.now();
  const elapsed = now - lastNominatimRequest;
  if (elapsed < 1100) {
    await new Promise((resolve) => setTimeout(resolve, 1100 - elapsed));
  }
  lastNominatimRequest = Date.now();
}

export async function geocodeNominatim(input: string): Promise<GeocodeResult | null> {
  await waitForRateLimit();

  const params = new URLSearchParams({
    format: 'jsonv2',
    countrycodes: 'us',
    limit: '1',
  });

  if (IS_ZIP.test(input.trim())) {
    params.set('postalcode', input.trim().slice(0, 5));
  } else {
    params.set('q', input);
  }

  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
    headers: {
      'User-Agent': 'CanIMow/1.0 (https://canimow.com)',
    },
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) return null;

  const data = await res.json();
  if (!data.length) return null;

  return {
    lat: parseFloat(data[0].lat),
    lng: parseFloat(data[0].lon),
    displayName: data[0].display_name,
  };
}

export async function geocodeCensus(input: string): Promise<GeocodeResult | null> {
  const params = new URLSearchParams({
    address: input,
    benchmark: 'Public_AR_Current',
    format: 'json',
  });

  const res = await fetch(
    `https://geocoding.geo.census.gov/geocoder/locations/onelineaddress?${params}`,
    { signal: AbortSignal.timeout(8000) }
  );

  if (!res.ok) return null;

  const data = await res.json();
  const match = data?.result?.addressMatches?.[0];
  if (!match) return null;

  return {
    lat: match.coordinates.y,
    lng: match.coordinates.x,
    displayName: match.matchedAddress,
  };
}

export async function geocode(input: string): Promise<GeocodeResult | null> {
  // Try Nominatim first
  try {
    const result = await geocodeNominatim(input);
    if (result) return result;
  } catch {
    // Nominatim failed, fall through to Census
  }

  // Fallback to US Census Geocoder
  try {
    return await geocodeCensus(input);
  } catch {
    return null;
  }
}

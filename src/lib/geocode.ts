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

/**
 * Geocode a US zip code using Zippopotam.us (free, no key, reliable for all US zips).
 */
async function geocodeZip(zip: string): Promise<GeocodeResult | null> {
  const res = await fetch(`https://api.zippopotam.us/us/${zip.slice(0, 5)}`, {
    signal: AbortSignal.timeout(5000),
  });

  if (!res.ok) return null;

  const data = await res.json();
  const place = data?.places?.[0];
  if (!place) return null;

  return {
    lat: parseFloat(place.latitude),
    lng: parseFloat(place.longitude),
    displayName: `${place['place name']}, ${place['state abbreviation']} ${data['post code']}`,
  };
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
  const isZip = IS_ZIP.test(input.trim());

  // For zip codes, use Zippopotam.us first (most reliable for all US zips)
  if (isZip) {
    try {
      const result = await geocodeZip(input.trim());
      if (result) return result;
    } catch {
      // Fall through
    }
  }

  // Try Nominatim for addresses (or as zip fallback)
  try {
    const result = await geocodeNominatim(input);
    if (result) return result;
  } catch {
    // Fall through to Census
  }

  // Last resort: US Census Geocoder
  try {
    return await geocodeCensus(input);
  } catch {
    return null;
  }
}

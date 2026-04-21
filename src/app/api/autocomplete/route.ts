import { NextRequest } from 'next/server';

export interface AutocompleteResult {
  displayName: string;
  lat: number;
  lng: number;
}

// Rate limit Nominatim: 1 req/sec
let lastRequest = 0;

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim();

  if (!q || q.length < 2) {
    return Response.json([]);
  }

  // For very short numeric input (partial zip), wait for at least 3 digits
  if (/^\d+$/.test(q) && q.length < 3) {
    return Response.json([]);
  }

  // Rate limit
  const now = Date.now();
  if (now - lastRequest < 1000) {
    return Response.json([]);
  }
  lastRequest = Date.now();

  try {
    // If it looks like a complete zip code, use Zippopotam.us
    if (/^\d{5}$/.test(q)) {
      const zipRes = await fetch(`https://api.zippopotam.us/us/${q}`, {
        signal: AbortSignal.timeout(3000),
      });
      if (zipRes.ok) {
        const data = await zipRes.json();
        const results: AutocompleteResult[] = (data.places || []).map(
          (p: { 'place name': string; 'state abbreviation': string; latitude: string; longitude: string }) => ({
            displayName: `${p['place name']}, ${p['state abbreviation']} ${data['post code']}`,
            lat: parseFloat(p.latitude),
            lng: parseFloat(p.longitude),
          })
        );
        return Response.json(results);
      }
    }

    // Otherwise use Nominatim for address suggestions
    const params = new URLSearchParams({
      q,
      format: 'jsonv2',
      countrycodes: 'us',
      limit: '5',
      addressdetails: '1',
    });

    const res = await fetch(`https://nominatim.openstreetmap.org/search?${params}`, {
      headers: { 'User-Agent': 'CanIMow/1.0 (https://canimow.com)' },
      signal: AbortSignal.timeout(4000),
    });

    if (!res.ok) return Response.json([]);

    const data = await res.json();

    const results: AutocompleteResult[] = data.map(
      (item: { display_name: string; lat: string; lon: string }) => ({
        displayName: item.display_name,
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon),
      })
    );

    return Response.json(results);
  } catch {
    return Response.json([]);
  }
}

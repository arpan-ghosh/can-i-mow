import { NextRequest } from 'next/server';
import { geocode } from '@/lib/geocode';

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q');
  const lat = request.nextUrl.searchParams.get('lat');
  const lng = request.nextUrl.searchParams.get('lng');

  // If lat/lng provided, do reverse geocode for display name
  if (lat && lng) {
    return reverseGeocode(parseFloat(lat), parseFloat(lng));
  }

  if (!q || q.trim().length === 0) {
    return Response.json({ error: 'Missing query parameter "q"' }, { status: 400 });
  }

  const result = await geocode(q.trim());

  if (!result) {
    return Response.json(
      { error: 'Location not found. Try a zip code or full address.' },
      { status: 404 }
    );
  }

  return Response.json(result);
}

async function reverseGeocode(lat: number, lng: number) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=jsonv2&zoom=10`,
      {
        headers: { 'User-Agent': 'CanIMow/1.0 (https://canimow.com)' },
        signal: AbortSignal.timeout(5000),
      }
    );

    if (!res.ok) {
      return Response.json({ lat, lng, displayName: `${lat.toFixed(2)}, ${lng.toFixed(2)}` });
    }

    const data = await res.json();
    return Response.json({
      lat,
      lng,
      displayName: data.display_name || `${lat.toFixed(2)}, ${lng.toFixed(2)}`,
    });
  } catch {
    return Response.json({ lat, lng, displayName: `${lat.toFixed(2)}, ${lng.toFixed(2)}` });
  }
}

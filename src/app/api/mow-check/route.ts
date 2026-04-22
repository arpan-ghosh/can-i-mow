import { NextRequest } from 'next/server';
import { getWeather, getSoilTemperature } from '@/lib/weather';
import { getSunData } from '@/lib/sun';
import { evaluateMowConditions } from '@/lib/mow-engine';
import { geocode } from '@/lib/geocode';
import { checkOrdinance } from '@/lib/ordinances';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const lat = parseFloat(params.get('lat') || '');
  const lng = parseFloat(params.get('lng') || '');
  const minutes = parseInt(params.get('minutes') || '40');

  if (isNaN(lat) || isNaN(lng)) {
    return Response.json({ error: 'Missing or invalid lat/lng parameters' }, { status: 400 });
  }

  if (lat < 24 || lat > 50 || lng < -125 || lng > -66) {
    return Response.json(
      { error: 'Location appears to be outside the continental US. Weather.gov only covers US locations.' },
      { status: 400 }
    );
  }

  try {
    // Fetch everything in parallel -- soil temp and geocode are non-fatal
    const [weatherResult, sunData, geoResult, soilTemperature] = await Promise.all([
      getWeather(lat, lng),
      Promise.resolve(getSunData(lat, lng)),
      geocode(`${lat}, ${lng}`).catch(() => null),
      getSoilTemperature(lat, lng).catch(() => ({
        available: false, temperatureF: null, depth: null, observedAt: null,
      } as const)),
    ]);

    const location = {
      lat,
      lng,
      displayName: geoResult?.displayName || `${lat.toFixed(2)}, ${lng.toFixed(2)}`,
    };

    const ordinance = checkOrdinance(location.displayName);

    const result = evaluateMowConditions({
      weather: weatherResult.weather,
      sun: sunData,
      rainForecast: weatherResult.rainForecast,
      mowMinutes: Math.max(15, Math.min(180, minutes)),
      location,
      ordinance: ordinance.found ? ordinance : null,
    });

    // Attach advanced data
    result.advancedData = { soilTemperature };

    return Response.json(result);
  } catch (err) {
    console.error('Mow check failed:', err);
    return Response.json(
      { error: 'Unable to fetch weather data. Please try again in a moment.' },
      { status: 502 }
    );
  }
}

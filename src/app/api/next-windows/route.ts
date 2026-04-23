import { NextRequest } from 'next/server';
import { getGridInfo, getHourlyForecast } from '@/lib/weather';
import { findNextMowWindows } from '@/lib/next-windows';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const lat = parseFloat(params.get('lat') || '');
  const lng = parseFloat(params.get('lng') || '');
  const minutes = parseInt(params.get('minutes') || '40');

  if (isNaN(lat) || isNaN(lng)) {
    return Response.json({ windows: [] });
  }

  try {
    // Reuses cached grid info and hourly forecast -- no extra Weather.gov calls
    const grid = await getGridInfo(lat, lng);
    const periods = await getHourlyForecast(grid.gridId, grid.gridX, grid.gridY);
    const windows = findNextMowWindows(periods, lat, lng, minutes, 3);

    return Response.json({ windows });
  } catch {
    return Response.json({ windows: [] });
  }
}

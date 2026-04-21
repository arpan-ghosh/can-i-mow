import { NextRequest } from 'next/server';
import { searchOrdinanceOnline } from '@/lib/ordinance-search';

export async function GET(request: NextRequest) {
  const location = request.nextUrl.searchParams.get('location');

  if (!location) {
    return Response.json({ error: 'Missing location parameter' }, { status: 400 });
  }

  try {
    const result = await searchOrdinanceOnline(location);
    return Response.json(result);
  } catch (err) {
    console.error('Ordinance search failed:', err);
    return Response.json(
      { found: false, jurisdiction: null, allowed: true, hours: null, gasOnly: false, note: null },
    );
  }
}

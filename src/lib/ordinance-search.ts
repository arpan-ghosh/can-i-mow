import type { OrdinanceInfo } from './types';

// Cache search results in memory to avoid repeated lookups
const searchCache = new Map<string, { data: OrdinanceInfo; expires: number }>();

function getCached(key: string): OrdinanceInfo | null {
  const entry = searchCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expires) {
    searchCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCache(key: string, data: OrdinanceInfo) {
  searchCache.set(key, { data, expires: Date.now() + 24 * 60 * 60 * 1000 });
}

/**
 * Extract city/county and state keywords from a Nominatim display name.
 * e.g. "Midtown, Atlanta, Fulton County, Georgia, 30301, US"
 *   -> { jurisdiction: "Atlanta, Georgia", keywords: ["atlanta", "fulton county", "georgia"] }
 */
function parseJurisdiction(displayName: string): { jurisdiction: string; keywords: string[] } {
  const parts = displayName.split(',').map((s) => s.trim());
  // Nominatim format varies but generally: Neighborhood, City, County, State, Zip, Country
  // Filter out zip codes, country, and very short parts
  const meaningful = parts.filter(
    (p) => p.length > 2 && !/^\d+$/.test(p) && !/united states/i.test(p)
  );

  // The jurisdiction label: prefer city + state (indices 1 and 3, or 1 and 2)
  const jurisdiction = meaningful.length >= 3
    ? `${meaningful[1]}, ${meaningful[meaningful.length - 1]}`
    : meaningful.join(', ');

  const keywords = meaningful.map((p) => p.toLowerCase());

  return { jurisdiction, keywords };
}

export async function searchOrdinanceOnline(displayName: string): Promise<OrdinanceInfo> {
  const cacheKey = displayName.toLowerCase().trim();
  const cached = getCached(cacheKey);
  if (cached) return cached;

  const { jurisdiction, keywords } = parseJurisdiction(displayName);

  try {
    const searchQuery = `"${jurisdiction.split(',')[0].trim()}" noise ordinance lawn mower hours residential`;
    const searchUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(searchQuery)}`;

    const res = await fetch(searchUrl, {
      headers: { 'User-Agent': 'CanIMow/1.0 (https://canimow.com)' },
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) return cacheAndReturn(cacheKey, notFound());

    const html = await res.text();
    const snippets = extractSnippets(html);

    // Only use snippets that mention the target jurisdiction
    const relevant = snippets.filter((s) => {
      const lower = s.toLowerCase();
      // Require at least one jurisdiction keyword (city, county, or state) in the snippet
      return keywords.some((kw) => lower.includes(kw));
    });

    if (relevant.length === 0) return cacheAndReturn(cacheKey, notFound());

    const combined = relevant.join(' ').toLowerCase();
    const result = parseOrdinanceFromText(combined, jurisdiction);

    if (result) return cacheAndReturn(cacheKey, result);
  } catch {
    // Search failed
  }

  return cacheAndReturn(cacheKey, notFound());
}

function cacheAndReturn(key: string, data: OrdinanceInfo): OrdinanceInfo {
  setCache(key, data);
  return data;
}

function notFound(): OrdinanceInfo {
  return {
    found: false,
    jurisdiction: null,
    allowed: true,
    hours: null,
    gasOnly: false,
    note: null,
  };
}

function extractSnippets(html: string): string[] {
  const snippets: string[] = [];
  const snippetRegex = /class="result__snippet"[^>]*>([\s\S]*?)<\/a>/g;
  let match;
  while ((match = snippetRegex.exec(html)) !== null) {
    const text = match[1].replace(/<[^>]+>/g, '').trim();
    if (text) snippets.push(text);
  }
  return snippets.slice(0, 10);
}

/**
 * Extract time restrictions from text that is already filtered to be
 * relevant to the target jurisdiction.
 */
function parseOrdinanceFromText(text: string, jurisdiction: string): OrdinanceInfo | null {
  const timePatterns = [
    /(\d{1,2})\s*(?::00)?\s*(a\.?m\.?|p\.?m\.?)\s*(?:to|-|through|until|and)\s*(\d{1,2})\s*(?::00)?\s*(a\.?m\.?|p\.?m\.?)/gi,
    /(\d{1,2}):00\s*(a\.?m\.?|p\.?m\.?)\s*(?:to|-|through|until)\s*(\d{1,2}):00\s*(a\.?m\.?|p\.?m\.?)/gi,
  ];

  const times: { start: number; end: number }[] = [];

  for (const pattern of timePatterns) {
    let match;
    while ((match = pattern.exec(text)) !== null) {
      let startH = parseInt(match[1]);
      const startP = match[2].toLowerCase().replace(/\./g, '');
      let endH = parseInt(match[3]);
      const endP = match[4].toLowerCase().replace(/\./g, '');

      if (startP === 'pm' && startH !== 12) startH += 12;
      if (startP === 'am' && startH === 12) startH = 0;
      if (endP === 'pm' && endH !== 12) endH += 12;
      if (endP === 'am' && endH === 12) endH = 0;

      // Sanity: reasonable lawn care window (start 5-10am, end 5-11pm)
      if (startH >= 5 && startH <= 10 && endH >= 17 && endH <= 23) {
        times.push({ start: startH, end: endH });
      }
    }
  }

  if (times.length === 0) return null;

  // Pick the most common time window, or first one
  const hours = mostCommon(times) || times[0];

  const gasOnly = /gas.?powered|gas\s+leaf\s+blower|gas\s+equipment|gasoline/i.test(text);

  const now = new Date();
  const allowed = now.getHours() >= hours.start && now.getHours() < hours.end;

  return {
    found: true,
    jurisdiction,
    allowed,
    hours,
    gasOnly,
    note: 'Based on web search results. Verify with your local government for the most current regulations.',
  };
}

function mostCommon(times: { start: number; end: number }[]): { start: number; end: number } | null {
  if (times.length <= 1) return null;
  const counts = new Map<string, { count: number; value: { start: number; end: number } }>();
  for (const t of times) {
    const key = `${t.start}-${t.end}`;
    const entry = counts.get(key);
    if (entry) {
      entry.count++;
    } else {
      counts.set(key, { count: 1, value: t });
    }
  }
  let best: { count: number; value: { start: number; end: number } } | null = null;
  for (const entry of counts.values()) {
    if (!best || entry.count > best.count) best = entry;
  }
  return best && best.count > 1 ? best.value : null;
}

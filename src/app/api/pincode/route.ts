import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
// A pincode's district and state do not change. Cached hard so a busy
// checkout does not hammer a free public service.
export const revalidate = 86400;

type Hit = { city: string; state: string; areas: string[] };

/** India Post's own data, free and keyless. */
async function byPin(pin: string): Promise<Hit | null> {
  const r = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
    headers: { accept: 'application/json' },
    next: { revalidate: 86400 },
  });
  if (!r.ok) return null;

  const json = (await r.json()) as Array<{
    Status?: string;
    PostOffice?: Array<{ Name?: string; District?: string; State?: string }> | null;
  }>;

  const offices = json?.[0]?.PostOffice;
  if (json?.[0]?.Status !== 'Success' || !offices?.length) return null;

  return {
    city: offices[0].District ?? '',
    state: offices[0].State ?? '',
    // several localities share one pincode; the customer picks theirs
    areas: [...new Set(offices.map((o) => o.Name ?? '').filter(Boolean))].slice(0, 12),
  };
}

/** Coordinates to a pincode, so "use my location" has something to look up. */
async function byCoords(lat: string, lon: string): Promise<string | null> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=18`;
  const r = await fetch(url, {
    // Nominatim's usage policy requires a real identifying User-Agent
    headers: { 'user-agent': 'ZabhriCreations/1.0 (checkout address lookup)', accept: 'application/json' },
    next: { revalidate: 3600 },
  });
  if (!r.ok) return null;
  const json = (await r.json()) as { address?: { postcode?: string } };
  const pin = (json.address?.postcode ?? '').replace(/\D/g, '');
  return /^\d{6}$/.test(pin) ? pin : null;
}

/**
 * Turns a pincode — or a pair of coordinates — into a city and state.
 *
 * Proxied rather than called from the browser so the cache is shared across
 * everyone's checkout, and so Nominatim gets the identifying User-Agent its
 * policy asks for. Every failure returns 404 rather than an error: the
 * checkout treats a miss as "the customer types it themselves", which is
 * exactly what it did before any of this existed.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const pinParam = (url.searchParams.get('pin') ?? '').replace(/\D/g, '');
  const lat = url.searchParams.get('lat');
  const lon = url.searchParams.get('lon');

  try {
    let pin = pinParam;

    if (!pin && lat && lon) {
      if (!/^-?\d{1,3}(\.\d+)?$/.test(lat) || !/^-?\d{1,3}(\.\d+)?$/.test(lon)) {
        return NextResponse.json({ error: 'Bad coordinates.' }, { status: 400 });
      }
      const found = await byCoords(lat, lon);
      if (!found) return NextResponse.json({ error: 'Could not place you.' }, { status: 404 });
      pin = found;
    }

    if (!/^\d{6}$/.test(pin)) {
      return NextResponse.json({ error: 'Need a 6-digit pincode.' }, { status: 400 });
    }

    const hit = await byPin(pin);
    if (!hit) return NextResponse.json({ error: 'That pincode was not found.' }, { status: 404 });

    return NextResponse.json({ pincode: pin, ...hit });
  } catch {
    // The lookup is a convenience. If it is down, the form still works.
    return NextResponse.json({ error: 'Lookup unavailable.' }, { status: 503 });
  }
}

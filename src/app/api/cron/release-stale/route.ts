import { NextResponse } from 'next/server';
import { releaseStaleOrders, STALE_MINUTES } from '@/lib/stale';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * The scheduled sweep. See src/lib/stale.ts for what it does and why the order
 * route also runs it inline — a daily cron is all Vercel's Hobby plan allows,
 * and a day is too long to leave stock locked up.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'CRON_SECRET is not set.' }, { status: 503 });
  }
  if (req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Not allowed.' }, { status: 401 });
  }

  const released = await releaseStaleOrders(200);
  return NextResponse.json({ ok: true, released, staleAfterMinutes: STALE_MINUTES });
}

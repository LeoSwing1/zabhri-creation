import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase-server';
import { dbConfigured, getProducts } from '@/lib/queries';
import { sendEnquiryAlert, sendEnquiryAck } from '@/lib/email';

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'We could not read that request.' }, { status: 400 });
  }

  const str = (k: string, max = 500) =>
    typeof body[k] === 'string' ? (body[k] as string).trim().slice(0, max) : '';

  const name = str('name', 80);
  const phone = str('phone', 20).replace(/[^\d]/g, '').slice(-10);
  const email = str('email', 120);
  const city = str('city', 80);
  const message = str('message', 1000);
  const slug = str('product_slug', 120);
  const kind = body.kind === 'bulk' ? 'bulk' : 'product';
  const qtyRaw = Number(body.qty);
  const qty = Number.isFinite(qtyRaw) && qtyRaw > 0 ? Math.min(Math.round(qtyRaw), 100000) : null;

  if (name.length < 2) return NextResponse.json({ error: 'Please tell us your name.' }, { status: 400 });
  if (phone.length !== 10) return NextResponse.json({ error: 'Please enter a 10-digit mobile number.' }, { status: 400 });
  if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: 'That email address does not look right.' }, { status: 400 });
  }
  // Honeypot: real people leave this hidden field empty.
  if (str('company', 80)) return NextResponse.json({ ok: true });

  let productName: string | null = null;
  if (slug) {
    const products = await getProducts();
    productName = products.find((p) => p.slug === slug)?.name_en ?? null;
  }

  const record = {
    kind,
    name,
    phone,
    email: email || null,
    city: city || null,
    product_slug: slug || null,
    product_name: productName,
    qty,
    message: message || null,
  };

  if (dbConfigured()) {
    const { error } = await supabaseAdmin().from('enquiries').insert(record);
    if (error) {
      return NextResponse.json({ error: 'We could not save that. Please message us on WhatsApp.' }, { status: 500 });
    }
  }

  await Promise.allSettled([
    sendEnquiryAlert({ ...record, productName, qty }),
    sendEnquiryAck({ ...record, productName, qty }),
  ]);

  return NextResponse.json({ ok: true, saved: dbConfigured() });
}

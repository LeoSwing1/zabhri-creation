/**
 * Razorpay over plain fetch and Web Crypto — no Node-only APIs, so this runs
 * on Cloudflare Workers as well as Node. (The official SDK is Node-only.)
 */

export const razorpayReady = () =>
  !!process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID && !!process.env.RAZORPAY_KEY_SECRET;

const basicAuth = () =>
  'Basic ' + btoa(`${process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`);

/** Creates an order. `amount` is in rupees; Razorpay is told the paise value. */
export async function createRazorpayOrder(opts: {
  amount: number;
  receipt: string;
  notes?: Record<string, string>;
}): Promise<{ id: string } | null> {
  try {
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: { authorization: basicAuth(), 'content-type': 'application/json' },
      body: JSON.stringify({
        amount: Math.round(opts.amount * 100),
        currency: 'INR',
        receipt: opts.receipt,
        notes: opts.notes ?? {},
      }),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { id?: string };
    return data.id ? { id: data.id } : null;
  } catch {
    return null;
  }
}

const hex = (buf: ArrayBuffer) =>
  Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

/** Constant-time compare so a wrong signature leaks nothing through timing. */
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Verifies the checkout callback signature: HMAC-SHA256 of "orderId|paymentId". */
export async function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  signature: string
): Promise<boolean> {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const mac = await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(`${razorpayOrderId}|${razorpayPaymentId}`)
    );
    return safeEqual(hex(mac), signature.toLowerCase());
  } catch {
    return false;
  }
}

/**
 * Verifies a webhook delivery: HMAC-SHA256 of the raw request body, signed
 * with the webhook secret — a different secret from the API key, and set in
 * the Razorpay dashboard when the webhook is created.
 *
 * The body must be the exact bytes Razorpay sent. Parsing it to JSON and
 * re-stringifying changes the whitespace and the signature stops matching.
 */
export async function verifyRazorpayWebhook(rawBody: string, signature: string): Promise<boolean> {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return false;
  try {
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const mac = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(rawBody));
    return safeEqual(hex(mac), signature.toLowerCase());
  } catch {
    return false;
  }
}

export const razorpayWebhookReady = () => !!process.env.RAZORPAY_WEBHOOK_SECRET;

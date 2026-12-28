/**
 * Order updates over WhatsApp, through Brevo.
 *
 * Brevo is already the email provider, so this needs no new vendor, no second
 * bill and no second API key — only a WhatsApp Business number connected in
 * the Brevo panel and two approved templates.
 *
 * WhatsApp requires the customer's explicit consent, so nothing is sent unless
 * they ticked the box at checkout; the choice is stored on the order.
 *
 * Like email, this is best-effort: a WhatsApp failure must never fail an order
 * that has already been paid for. Everything returns a boolean and never
 * throws.
 */

const API = 'https://api.brevo.com/v3/whatsapp/sendMessage';

export const whatsappReady = () =>
  !!process.env.BREVO_API_KEY && !!process.env.BREVO_WHATSAPP_SENDER;

/** Indian mobile to the digits-only form WhatsApp expects, with country code. */
function toWaNumber(phone: string): string | null {
  const d = (phone || '').replace(/\D/g, '');
  if (d.length === 10) return `91${d}`;
  if (d.length === 12 && d.startsWith('91')) return d;
  if (d.length === 11 && d.startsWith('0')) return `91${d.slice(1)}`;
  return null;
}

async function send(templateId: number, phone: string, params: Record<string, string>) {
  if (!whatsappReady() || !templateId) return false;
  const to = toWaNumber(phone);
  if (!to) return false;

  try {
    const r = await fetch(API, {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY as string,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        senderNumber: process.env.BREVO_WHATSAPP_SENDER,
        contactNumbers: [to],
        templateId,
        params,
      }),
    });
    return r.ok;
  } catch {
    return false;
  }
}

const num = (key: string) => Number(process.env[key] || 0);

/** "Your order is confirmed." Sent once the payment is in. */
export const sendOrderWhatsApp = (o: {
  phone: string;
  customerName: string;
  orderNo: string;
  total: number;
}) =>
  send(num('BREVO_WA_TEMPLATE_ORDER'), o.phone, {
    name: o.customerName,
    order_no: o.orderNo,
    amount: String(Math.round(o.total)),
  });

/** "It has shipped, here is the tracking." */
export const sendDispatchWhatsApp = (o: {
  phone: string;
  customerName: string;
  orderNo: string;
  courier: string;
  awb: string;
  trackingUrl: string;
}) =>
  send(num('BREVO_WA_TEMPLATE_DISPATCH'), o.phone, {
    name: o.customerName,
    order_no: o.orderNo,
    courier: o.courier,
    awb: o.awb,
    tracking_url: o.trackingUrl,
  });

/**
 * Transactional email through Brevo.
 * Plain fetch only — runs on Cloudflare Workers, Node and Vercel alike.
 *
 * Email is best-effort: a failure here must never fail an order that was
 * already paid for, so every function returns a boolean and never throws.
 */

import { PERSONALISE_FIELDS } from './personalise';

const API = 'https://api.brevo.com/v3/smtp/email';

type Address = { email: string; name?: string };

const brand = () => ({
  name: 'Zabhri Creations',
  email: process.env.BREVO_FROM_EMAIL ?? 'orders@zabhricreations.com',
});

const storeInbox = () => process.env.STORE_NOTIFY_EMAIL ?? process.env.BREVO_FROM_EMAIL ?? '';

async function send(opts: {
  to: Address[];
  subject: string;
  html: string;
  replyTo?: Address;
}): Promise<boolean> {
  const key = process.env.BREVO_API_KEY;
  if (!key || !opts.to.length || !opts.to[0]?.email) return false;

  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: {
        'api-key': key,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: brand(),
        to: opts.to,
        subject: opts.subject,
        htmlContent: opts.html,
        ...(opts.replyTo ? { replyTo: opts.replyTo } : {}),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** Personalisation, spelled out under the item it belongs to. */
function personalisationRows(p?: Record<string, string> | null) {
  if (!p) return '';
  const rows = PERSONALISE_FIELDS.filter((f) => p[f.key])
    .map((f) => `<div><span style="color:#4A4740">${f.label}:</span> <strong>${esc(p[f.key])}</strong></div>`)
    .join('');
  if (!rows) return '';
  return `<div style="margin-top:6px;padding:7px 10px;border-left:3px solid #98003E;background:#FBF2F6;font-size:13px">
    <div style="color:#98003E;font-weight:600;letter-spacing:.08em;font-size:11px;text-transform:uppercase">Personalise</div>
    ${rows}
  </div>`;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!
  );

const money = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');

function shell(heading: string, body: string) {
  return `<!doctype html><html><body style="margin:0;background:#E9E6DA;font-family:Helvetica,Arial,sans-serif;color:#1A1915">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:28px 14px">
<table role="presentation" width="100%" style="max-width:580px;background:#F5F3EC;border:1px solid #DDD8C8">
  <tr><td style="background:#141B38;padding:22px 26px">
    <div style="color:#fff;font-size:21px;letter-spacing:.04em">Zabhri Creations</div>
    <div style="color:#C7A24B;font-size:12px;letter-spacing:.08em;margin-top:3px">CRAFTING BEAUTY · SPREADING DEVOTION</div>
  </td></tr>
  <tr><td style="padding:26px">
    <h1 style="margin:0 0 14px;font-size:22px;font-weight:normal">${esc(heading)}</h1>
    ${body}
  </td></tr>
  <tr><td style="background:#0C1127;padding:18px 26px;color:#A9B1C9;font-size:12.5px">
    Zabhri Creations · Handmade bracelets · <a href="tel:+919999758527" style="color:#C7A24B;text-decoration:none">+91 99997 58527</a>
  </td></tr>
</table></td></tr></table></body></html>`;
}

type OrderMail = {
  orderNo: string;
  customerName: string;
  email: string | null;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  items: {
    product_name: string; variant_label: string; qty: number; line_total: number;
    personalisation?: Record<string, string> | null;
  }[];
  subtotal: number;
  shipping: number;
  total: number;
  paymentMethod: string;
};

function itemRows(items: OrderMail['items']) {
  return items
    .map(
      (i) => `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #DDD8C8">${esc(i.product_name)}
          ${i.variant_label ? `<br><span style="color:#4A4740;font-size:13px">${esc(i.variant_label)}</span>` : ''}
          ${personalisationRows(i.personalisation)}
        </td>
        <td style="padding:8px 0;border-bottom:1px solid #DDD8C8;text-align:right">${i.qty}</td>
        <td style="padding:8px 0;border-bottom:1px solid #DDD8C8;text-align:right">${money(i.line_total)}</td>
      </tr>`
    )
    .join('');
}

/** Confirmation to the customer. */
export function sendOrderConfirmation(o: OrderMail) {
  if (!o.email) return Promise.resolve(false);
  const body = `
    <p style="margin:0 0 16px">Thank you — we have your order.</p>
    <p style="margin:0 0 18px;font-size:15px">Order number <strong style="font-size:18px">${esc(o.orderNo)}</strong><br>
    <span style="color:#4A4740">Keep this handy — quote it if you message us.</span></p>
    <table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px">
      <tr style="color:#4A4740;font-size:12px;text-align:left">
        <th style="padding-bottom:6px">Item</th><th style="text-align:right;padding-bottom:6px">Qty</th><th style="text-align:right;padding-bottom:6px">Total</th>
      </tr>
      ${itemRows(o.items)}
      <tr><td colspan="2" style="padding:8px 0;text-align:right;color:#4A4740">Subtotal</td><td style="padding:8px 0;text-align:right">${money(o.subtotal)}</td></tr>
      <tr><td colspan="2" style="padding:0 0 8px;text-align:right;color:#4A4740">Shipping</td><td style="padding:0 0 8px;text-align:right">${o.shipping ? money(o.shipping) : 'Free'}</td></tr>
      <tr><td colspan="2" style="padding:10px 0;text-align:right;font-size:16px">Total</td><td style="padding:10px 0;text-align:right;font-size:19px">${money(o.total)}</td></tr>
    </table>
    <p style="margin:22px 0 6px;font-size:13px;color:#4A4740">Delivering to</p>
    <p style="margin:0;font-size:14px;line-height:1.6">${esc(o.customerName)}<br>${esc(o.address)}<br>${esc(o.city)}, ${esc(o.state)} — ${esc(o.pincode)}<br>+91 ${esc(o.phone)}</p>
    <p style="margin:22px 0 0;font-size:14px;color:#4A4740">Payment: ${esc(o.paymentMethod.toUpperCase())}. We'll message you on WhatsApp when it ships.</p>`;
  return send({ to: [{ email: o.email, name: o.customerName }], subject: `Order ${o.orderNo} confirmed · Zabhri Creations`, html: shell('Your order is confirmed', body) });
}

/** Heads-up to the shop. */
export function sendOrderAlert(o: OrderMail) {
  const inbox = storeInbox();
  if (!inbox) return Promise.resolve(false);
  const body = `
    <p style="margin:0 0 16px">New order — ${esc(o.paymentMethod.toUpperCase())} — <strong>${money(o.total)}</strong></p>
    <table role="presentation" width="100%" style="border-collapse:collapse;font-size:14px">${itemRows(o.items)}</table>
    <p style="margin:20px 0 0;font-size:14px;line-height:1.6">${esc(o.customerName)}<br>${esc(o.address)}<br>${esc(o.city)}, ${esc(o.state)} — ${esc(o.pincode)}<br>
    <a href="tel:+91${esc(o.phone)}" style="color:#E2601B;text-decoration:none">+91 ${esc(o.phone)}</a></p>`;
  return send({
    to: [{ email: inbox }],
    subject: `New order ${o.orderNo} · ${money(o.total)}`,
    html: shell(`Order ${o.orderNo}`, body),
    ...(o.email ? { replyTo: { email: o.email, name: o.customerName } } : {}),
  });
}

type EnquiryMail = {
  kind: string;
  name: string;
  phone: string;
  email: string | null;
  city: string | null;
  productName: string | null;
  qty: number | null;
  message: string | null;
};

/** Enquiry alert to the shop — this is the main inbox while prices are on request. */
export function sendEnquiryAlert(e: EnquiryMail) {
  const inbox = storeInbox();
  if (!inbox) return Promise.resolve(false);
  const rows = [
    ['Name', e.name],
    ['Phone', '+91 ' + e.phone],
    ['Email', e.email],
    ['City', e.city],
    ['Product', e.productName],
    ['Quantity', e.qty ? String(e.qty) : null],
    ['Message', e.message],
  ]
    .filter(([, v]) => v)
    .map(
      ([k, v]) =>
        `<tr><td style="padding:7px 14px 7px 0;color:#4A4740;font-size:13px;vertical-align:top">${k}</td><td style="padding:7px 0;font-size:14.5px">${esc(String(v))}</td></tr>`
    )
    .join('');
  return send({
    to: [{ email: inbox }],
    subject: `${e.kind === 'bulk' ? 'Bulk enquiry' : 'Price enquiry'} from ${e.name}`,
    html: shell(e.kind === 'bulk' ? 'New bulk enquiry' : 'New price enquiry', `<table role="presentation">${rows}</table>`),
    ...(e.email ? { replyTo: { email: e.email, name: e.name } } : {}),
  });
}

/** Acknowledgement to whoever enquired. */
export function sendEnquiryAck(e: EnquiryMail) {
  if (!e.email) return Promise.resolve(false);
  const body = `
    <p style="margin:0 0 14px">Thank you for writing to us${e.productName ? ` about the <strong>${esc(e.productName)}</strong>` : ''}.</p>
    <p style="margin:0 0 14px">We'll come back with the rate and availability, usually the same working day.${
      e.kind === 'bulk'
        ? ` If it's urgent, message us on WhatsApp at <a href="https://wa.me/919999758527" style="color:#E2601B;text-decoration:none">+91 99997 58527</a>.`
        : ''
    }</p>
    <p style="margin:0;color:#4A4740;font-size:14px">Every bracelet is hand-strung in our own workshop, so we can also make a design to order.</p>`;
  return send({ to: [{ email: e.email, name: e.name }], subject: 'We have your enquiry · Zabhri Creations', html: shell('Thanks for getting in touch', body) });
}

type DispatchMail = {
  orderNo: string;
  customerName: string;
  email: string | null;
  courier: string;
  awb: string;
  trackingUrl: string | null;
  city: string;
};

/** Sent when the parcel leaves — the one email customers actually open. */
export function sendDispatchNotice(d: DispatchMail) {
  if (!d.email) return Promise.resolve(false);
  const body = `
    <p style="margin:0 0 16px">Your order <strong>${esc(d.orderNo)}</strong> is on its way to ${esc(d.city)}.</p>
    <table role="presentation" style="margin:0 0 20px">
      <tr><td style="padding:7px 16px 7px 0;color:#4A4740;font-size:13px">Courier</td><td style="padding:7px 0;font-size:15px">${esc(d.courier)}</td></tr>
      <tr><td style="padding:7px 16px 7px 0;color:#4A4740;font-size:13px">Tracking number</td><td style="padding:7px 0;font-size:15px;letter-spacing:.04em"><strong>${esc(d.awb)}</strong></td></tr>
    </table>
    ${
      d.trackingUrl
        ? `<a href="${esc(d.trackingUrl)}" style="display:inline-block;background:#E2601B;color:#fff;text-decoration:none;padding:13px 26px;font-size:15px;font-weight:600;letter-spacing:.04em">Track this parcel</a>`
        : ''
    }
    <p style="margin:22px 0 0;font-size:14px;color:#4A4740">
      Tracking can take a few hours to start showing movement. Anything odd, message us on WhatsApp
      with the order number.</p>`;
  return send({
    to: [{ email: d.email, name: d.customerName }],
    subject: `Order ${d.orderNo} has shipped · Zabhri Creations`,
    html: shell('On its way', body),
  });
}

# Zabhri Creations — custom e-commerce

Handmade evil eye bracelets. Next.js 15 + Supabase + Razorpay + Brevo, deployed on Cloudflare.

Runs out of the box in **demo mode** with the real catalogue and photos, so the site can be shown
to the client before any account exists. Wire the services in and it switches over automatically.

---

## 1. Run it locally

```bash
npm install
cp .env.example .env.local      # leave the values as-is for demo mode
npm run dev                     # http://localhost:3000
```

In demo mode the catalogue comes from `src/lib/fallback.ts`. Enquiries and orders are accepted and
validated but not saved. Everything else — cart, filters, gallery, WhatsApp — works for real.

---

## 2. Price on request

Every product currently ships with **no price**. The storefront shows "Price on request" and the
button becomes **Enquire** instead of **Add to basket**. The enquiry form saves to the database and
emails the shop.

**To switch a product to live selling, enter a price.** That is the whole change — Admin → Products
→ edit → Price. The card, the product page, the cart and checkout all follow automatically. Leave
the price empty again and it goes back to enquiry-only.

The server re-prices every cart line from the catalogue before taking payment, so a product with no
price cannot be bought even if someone crafts the request by hand.

---

## 3. Supabase

1. Create a project at supabase.com, region **Mumbai (ap-south-1)**.
2. SQL Editor → paste `supabase/schema.sql` → Run.
3. New query → paste `supabase/seed.sql` → Run. That loads the 9 products.
4. Project Settings → API, and copy into `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
```

The service-role key bypasses all security rules. It is only ever read on the server and must never
get the `NEXT_PUBLIC_` prefix.

Re-running `seed.sql` is safe: it updates names, copy and photos but **does not overwrite prices**
you have entered.

### Make yourself an admin

Authentication → Users → **Add user** (email + password), copy the UID, then:

```sql
insert into admins (id, email) values ('PASTE-THE-UID', 'you@example.com');
```

Sign in at `/admin/login`. Without a row in `admins`, login works but every table returns nothing —
that is row-level security doing its job.

---

## 4. Brevo (email)

Order confirmations, order alerts and enquiry notifications go out through Brevo.

```
BREVO_API_KEY=xkeysib-...
BREVO_FROM_EMAIL=orders@zabhricreations.com
STORE_NOTIFY_EMAIL=orders@zabhricreations.com
```

In Brevo: **Senders & domains** → add the domain → add the DKIM, SPF and DMARC records it gives you
to the domain's DNS. Until the domain is verified, mail either lands in spam or is rejected outright.

Email is deliberately best-effort — `src/lib/email.ts` never throws, so a Brevo outage can never
fail an order that has already been paid for.

---

## 5. Razorpay

```
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_test_xxxx
RAZORPAY_KEY_SECRET=xxxx
```

How the flow works:

1. Browser posts the cart to `POST /api/orders`.
2. The server re-prices every line from the catalogue — browser prices are ignored.
3. The order is written as `unpaid`, then a Razorpay order is created for that exact amount.
4. `POST /api/razorpay/verify` checks the HMAC signature with a constant-time compare before the
   order is marked `paid` and the confirmation email goes out.

This talks to Razorpay over plain `fetch` and signs with Web Crypto — no Node-only APIs — so it runs
on Cloudflare Workers as well as Node.

**Worth adding before heavy traffic:** a `payment.captured` webhook. Today the order is confirmed
from the browser callback; if a customer closes the tab right after paying, the order stays `unpaid`
until someone marks it in the admin.

---

## 6. Deploy to Cloudflare

Built for Cloudflare Workers through OpenNext.

```bash
npx wrangler login
npm run deploy          # builds and deploys
npm run preview         # builds and runs the Workers runtime locally
```

Secrets are **not** kept in `wrangler.jsonc`:

```bash
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put RAZORPAY_KEY_SECRET
npx wrangler secret put BREVO_API_KEY
```

The public `NEXT_PUBLIC_*` values are build-time, so set them in the Cloudflare dashboard
(Workers → Settings → Variables) or in `.env.local` before building.

Then point the domain: Cloudflare → Workers → the worker → **Custom Domains** → add
`zabhricreations.com` and `www`. SSL is issued automatically.

Set `NEXT_PUBLIC_SITE_URL` to the live domain so canonical URLs and Open Graph tags are right.

> Not verified from here: the Cloudflare build and deploy were configured but could not be run in
> the environment this was built in. The first `npm run deploy` should be done with someone watching.

---

## What's in here

```
src/app/            pages — home, shop, product, bulk, about, help, checkout, order, admin
src/app/api/        orders, Razorpay verification, enquiries
src/components/     storefront UI; admin/ holds the admin-only pieces
src/lib/            Supabase clients, queries, server-side pricing, email, Razorpay, demo catalogue
src/store/cart.ts   cart (persists in localStorage, falls back to memory if blocked)
public/products/    product and workshop photography
supabase/           schema.sql and seed.sql
```

### Admin (`/admin`)

- **Orders** — newest first, status and payment chips, one-click WhatsApp reply to the customer.
- **Products** — add and edit, set prices (this is what turns enquiry into checkout), show/hide.
  Sizes are still edited in the Supabase `product_variants` table.
- **Settings** — free-shipping threshold, shipping charge, COD on/off and ceiling, WhatsApp number,
  announcement strip. Applies to the site immediately.

### Three ways to buy

Online (Razorpay), cash on delivery, and WhatsApp — the WhatsApp route builds the full itemised
message with sizes and address fields. While prices are on request, the enquiry form and WhatsApp
are the live paths.

### The opening splash

A ~2 second gold burst with the nazar eye opening. Shows once per browser session, clears on any
click or key, collapses to a plain fade for reduced-motion users, and never blocks the page — the
shop renders underneath, so crawlers see the full content. To remove it, delete `<Splash />` and
`<SplashGate />` from `src/app/layout.tsx`.

---

## Before going live

- [ ] Prices for all 9 products (this is the one thing blocking real checkout)
- [ ] Domain, then business email on it, then Brevo domain verification
- [ ] Razorpay KYC: business PAN, owner PAN and Aadhaar, bank account and IFSC, GST certificate
- [ ] Courier account and pickup address
- [ ] GSTIN into the footer (currently reads "GSTIN pending")
- [ ] Reshoot two photos — the Pearl & Black bracelet and a few others have the brand's own logo
      card in frame, which reads as clutter on a product card
- [ ] Confirm the sizes actually stocked — everything currently says "Free size (stretch)"
- [ ] Real customer reviews, if the client wants a reviews section

# Zabhri Creations — custom e-commerce

Handmade evil eye bracelets and wooden devotional décor. Next.js 15 + Supabase + Razorpay + Brevo.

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

## 2. Products without a price

A product with no price is not broken — it falls back to **"Price on request"**, and its button
becomes **Enquire** instead of **Add to basket**. The enquiry saves to the database and emails
the shop.

This matters because of how the two data sources differ:

- **Demo mode** (no Supabase configured) carries demo rates, so the whole shop works end to end
  the moment you run it.
- **`supabase/seed.sql` deliberately leaves every price null**, so a real store never goes live
  quoting invented numbers. Re-running the seed does not overwrite prices you have entered.

**To put a product on sale, enter a price:** Admin → Products → edit → Price. The card, product
page, cart and checkout all follow. Clear it and the product returns to enquiry-only.

The server re-prices every cart line from the catalogue before taking payment, so a product with
no price cannot be bought even if someone crafts the request by hand.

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

This talks to Razorpay over plain `fetch` and signs with Web Crypto rather than Node's `crypto`,
so it runs unchanged on any runtime — Node, an edge worker, or a managed Node host.

**Worth adding before heavy traffic:** a `payment.captured` webhook. Today the order is confirmed
from the browser callback; if a customer closes the tab right after paying, the order stays `unpaid`
until someone marks it in the admin.

---

## 6. Deploy

The app needs a **Node runtime**. It is not a folder of files you upload over FTP, and it does
not run on PHP shared hosting. There are two supported targets.

### Hostinger (Node.js web app)

Requires a plan that runs Node: **Business / Unlimited**, any **Cloud** plan, or a **VPS**.
The cheapest Premium plan cannot run this, and neither can plain FTP + MySQL hosting.

```bash
npm run build:standalone      # STANDALONE=1 next build
```

That writes a self-contained server to `.next/standalone/`. Two directories are **not** copied
into it by Next.js and must be moved by hand, or the site boots with no CSS and no images:

```bash
cp -r .next/static  .next/standalone/.next/static
cp -r public        .next/standalone/public
```

In hPanel → **Websites → Node.js app**: Node 20 or 22, start file `server.js`, and set every
variable from `.env.example` under the app's Environment Variables. The app reads `PORT` from
the environment, so do not hard-code it.

Nothing else moves. **The database stays on Supabase** — the MySQL database and phpMyAdmin that
come with the hosting plan are not used by this app and never will be. Postgres row-level
security and the stock-claiming functions have no MySQL equivalent.

### Vercel

Connect the GitHub repo, set the same variables in Project → Settings → Environment Variables,
and every push to `main` deploys. This is where the site runs today.

### The nightly sweep

`vercel.json` schedules `/api/cron/release-stale` once a day. **That file only works on Vercel.**
On Hostinger, create a cron job in hPanel instead:

```
curl -s -H "x-cron-secret: $CRON_SECRET" https://yourdomain.com/api/cron/release-stale
```

Either way it is a safety net rather than a dependency — the same sweep also runs inline when an
order is placed, so a missed cron delays stock release, it does not lose it.

### Pointing the domain

Take the exact records from the host you chose — on Vercel, Project → Settings → Domains shows
them, and the CNAME value is per-project, so do not copy one from another site. Add the apex and
`www`. SSL is issued automatically once DNS resolves.

Set `NEXT_PUBLIC_SITE_URL` to the live domain, or canonical URLs, the sitemap and the Open Graph
tags will all point at the wrong place.

> Not verified from here: a real deploy on either host. The standalone build was produced and
> booted in this environment and serves `/` and `/shop`, but the first deploy should be done with
> someone watching. The dispatch flow, `/track` and stock claiming were built and type-checked but
> need a live Supabase to exercise end to end — place one test order, let it take stock, ship it,
> and cancel another before handing the admin to the client.

---

## The visual system

The palette comes from the logo: the wordmark's maroon and the butterfly's pink.

| token | value | used for |
| --- | --- | --- |
| `night` | `#5E0A26` | headings on light, dark grounds, outlines |
| `rani` | `#C8155C` | the single primary action, eyebrows, low-stock |
| `paper` | `#FAF7F2` | the page — warm bone, deliberately **not** pink |
| `marble` | `#F1ECE4` | alternating section bands |
| `ink` | `#241318` | body text |

The brand colour is kept rare on purpose. Pink as a background reads cheap; pink as the one
accent on a bone ground reads expensive. If you add a component, reach for ink and bone first.

Type: Marcellus for display set tight (`-0.012em`), Karla for body, and small caps with wide
tracking (`.eyebrow`, `.label`) for every label. Buttons are uppercase and outline-first —
`.btn-fill` is reserved for the one primary action on a page.

Product photography is cut out of its original background and composited onto one shared
backdrop at a fixed scale with the same soft shadow, so the grid reads as one set. The script
that does it is not in the repo; if you add a product, shoot it on a plain white sheet and the
same treatment can be applied.

## What's in here

```
src/app/            pages — home, shop, product, bulk, about, help, checkout, order, admin
src/app/api/        orders, Razorpay verification, enquiries, order tracking
src/components/     storefront UI; admin/ holds the admin-only pieces
src/lib/            Supabase clients, queries, server-side pricing, email, Razorpay, demo catalogue
src/store/cart.ts   cart (persists in localStorage, falls back to memory if blocked)
public/brand/       logo lockup, butterfly mark (light variant for dark grounds), app icons
public/products/    product and workshop photography, cut out onto one shared backdrop
supabase/           schema.sql, seed.sql, migration-dispatch.sql, migration-stock.sql
```

### Admin (`/admin`)

- **Orders** — newest first, status and payment chips, one-click WhatsApp reply to the customer.
- **Products** — add and edit, set prices (this is what turns enquiry into checkout), show/hide.
  Size *labels* are still edited in the Supabase `product_variants` table; their stock is in Stock.
- **Stock** — counts, low-stock warnings and per-size tracking.
- **Settings** — free-shipping threshold, shipping charge, COD on/off and ceiling, WhatsApp number,
  announcement strip. Applies to the site immediately.

### Dispatch

Admin → an order → **Dispatch**. Choose the courier, paste the AWB, save. That one action:

- marks the order **shipped** and stamps the dispatch time;
- builds the tracking link itself for the nine couriers in `src/lib/couriers.ts`
  (Delhivery, Blue Dart, DTDC, Xpressbees, Ecom Express, Shadowfax, India Post, Shiprocket,
  Amazon Shipping) — or you can paste a link by hand;
- emails the customer the courier, the AWB and a **Track this parcel** button;
- offers a one-click WhatsApp message with the same details.

**Mark delivered** closes the order out and stamps the delivery time.

If you already ran an earlier `schema.sql`, run `supabase/migration-dispatch.sql` once to add the
dispatch columns. A fresh `schema.sql` already has them.

### Customer order tracking

`/track` — the customer enters their order number **and** the mobile number used on the order.
Both must match, so the page cannot be used to look up other people's orders. It shows a stage
timeline, the courier and AWB, and a link straight to the courier's tracking page.

### Analytics

GA4 and the Meta Pixel load **only when their IDs are set**:

```
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX
NEXT_PUBLIC_META_PIXEL_ID=000000000000000
```

Events fired: `view_item`, `add_to_cart`, `begin_checkout`, `purchase` and `generate_lead` (on an
enquiry), with the Meta equivalents. Every call is wrapped so a blocked or missing tag can never
break the shop. `purchase` fires after payment verification, not before, so the numbers are real.

### Stock

Admin → **Stock**. Every size of every product, with filters for tracked, running low and sold out.
Adjust with −/+/+10, or **edit** to set the count, the low-stock warning level, and whether that
size is tracked at all.

- **Tracking off** (the default) — the size always sells, nothing is counted.
- **Tracking on** — stock is claimed the moment an order is placed, through a single Postgres
  function that locks the rows, so two customers cannot both take the last piece. If any line in
  the basket is short, the whole order is refused and nothing is deducted.
- **Cancelling an order** in the admin puts its stock back, once.

On the shop, a sold-out size is struck through in the size picker, the card gets a **Sold out**
panel, and the button becomes **Tell me when it's back**, which opens the enquiry form. At or below
the warning level the card shows "Only N left".

On an existing database run `supabase/migration-stock.sql` once. A fresh `schema.sql` has it all.

> Stock stays claimed on an unpaid online order until someone cancels it in the admin. At this
> volume that is the right trade; a Razorpay webhook that auto-cancels abandoned orders is the fix
> when it starts to matter.

### The product viewer

`src/components/ProductViewer.tsx` is the main image stage on a product page.

- **Tilt** — the image leans toward the pointer with a sheen that follows it, so the surface
  reads as a physical object rather than a flat photo.
- **Magnifier** — a round lens on desktop at 2.4×, sampling the pixel under the pointer.
- **Lightbox** — click or press Enter for a full-screen view; click again for 2× zoom and pan,
  arrow keys move between photos, Escape closes.
- **360 spin** — pass a `spin` array of 8 or more turntable frames and the stage becomes
  drag-to-rotate, with the thumbnails hidden. With fewer frames it stays on tilt and magnify.

A true 360 needs the product shot on a turntable, roughly 24–36 frames at even angles on a plain
white sheet. The component is ready for them; nothing in the code needs to change.

### No root loading.tsx — on purpose

A `loading.tsx` at the app root looks harmless and is not. It makes Next flush
the shell immediately, which commits a 200 before the page body runs — so a
`notFound()` deeper in the tree renders the not-found page under a 200. Every
missing or mistyped product URL becomes a soft 404 that search engines index as
a real page.

Route changes are already covered by `RouteSplash`, and `/shop` has its own
Suspense boundary with `CardSkeleton`, so nothing is lost by leaving it out. A
`loading.tsx` under `/shop` would reintroduce the same problem, because
`/shop/[slug]` sits beneath it.

### Add-to-basket animation

Adding an item flies a round token of the product photo into the header basket, which then pulses,
and the count badge pops as it lands. Cards and sections also settle in as they scroll into view
(`.reveal`, driven by `animation-timeline: view()`, with a static fallback).
It runs on the click, never on load. With "reduce motion" on, only the badge pulses. The basket
drawer deliberately does **not** spring open on add — the flight and the badge are the feedback,
and a drawer would cover both. `src/lib/flyToCart.ts`, and `#cart-button` is the target.

### WhatsApp is for bulk buyers only

Retail customers check out on the site. WhatsApp appears **only** on `/bulk` — the enquiry form's
button and the floating button, both of which open a message pre-filled for bulk rates. It is not
on product pages, the basket, checkout, order confirmation or tracking, and a retail price-enquiry
acknowledgement email does not mention it either. The admin keeps its own one-click WhatsApp for
messaging a customer about their order — that is the shop reaching out, not an inbound channel.

### Two ways to buy

Online (Razorpay) and cash on delivery. While prices are on request, the enquiry form is the live
path for retail and WhatsApp is the live path for bulk.

**Buy now** sits beside **Add to basket** on the product page, and as a small link on each card.
It adds the item and goes straight to checkout, skipping the basket drawer.

### The opening splash

A ~2 second gold burst with the nazar eye opening. Shows once per browser session, clears on any
click or key, collapses to a plain fade for reduced-motion users, and never blocks the page — the
shop renders underneath, so crawlers see the full content. To remove it, delete `<Splash />` and
`<SplashGate />` from `src/app/layout.tsx`.

---

## Payments that finish when nobody is watching

The browser callback at `/api/razorpay/verify` only runs if the customer's tab
survives the trip back from the bank. Two things cover what happens when it
does not.

**The webhook** at `/api/razorpay/webhook` is Razorpay's own account of the
payment, retried until it gets a 2xx, so it is the record to trust. Set it up
in the Razorpay dashboard under Settings → Webhooks:

- URL: `https://<your-domain>/api/razorpay/webhook`
- Events: `payment.captured` and `payment.failed`
- Put the secret the dashboard gives you in `RAZORPAY_WEBHOOK_SECRET` — it is a
  **different** secret from `RAZORPAY_KEY_SECRET`

`payment.captured` marks the order paid and sends the confirmation and the
workshop alert. `payment.failed` marks it failed and puts the stock back. Both
are safe to run twice: whichever of the webhook and the browser callback gets
there first wins, and the other finds the work already done and stops.

**The sweep** at `/api/cron/release-stale` handles the quieter case — a
checkout opened and abandoned, where no payment was ever attempted and so no
webhook fires. Stock is claimed the moment an order is created, so without this
the shop shows sold out while the drawer is full. It cancels orders left unpaid
for 30 minutes and gives the stock back.

It runs two ways.

`vercel.json` schedules it daily. **It cannot be more frequent than that on
Vercel's Hobby plan — an expression that would fire more than once a day fails
the whole deployment, not just the cron.** That is worth knowing because the
failure is silent from the outside: the site simply keeps serving the last
build that worked, and every push after it looks like it did nothing.

A day is far too long to leave the last piece of a size locked to an order
nobody paid for, so the order route also runs the sweep inline just before it
reserves stock. That is the moment the stock matters: the next person who
actually wants the piece frees it themselves. The cron is the floor, not the
mechanism.

Set `CRON_SECRET` to any long random string; Vercel sends it as a Bearer token
and the route refuses anything else. Without that variable the route returns
503 rather than running unprotected.

## Discount codes

Admin → Codes. A code is a percentage or a flat rupee amount, with an optional
minimum order, a cap on what a percentage can be worth, a usage limit and a
start and end time.

Run `supabase/migration-coupons.sql` on an existing database; `schema.sql`
already has it for a fresh one.

Three things worth knowing about how it is wired:

- **The discount is only ever calculated on the server.** The checkout asks
  `/api/coupon`, which re-prices the whole basket from the catalogue and sends
  back a figure. It takes no subtotal from the browser, because a made-up
  subtotal would mint a made-up discount. The order route prices it again when
  the order is placed, so the figure shown and the figure charged come from the
  same code path.
- **A limited code is claimed atomically.** Checking the count and then raising
  it in two steps lets two orders placed in the same second both pass. The
  `claim_coupon` function only matches a row that still has room, so the second
  one gets nothing back and that order is stopped. Cancelling an order gives
  the redemption back.
- **The shipping threshold is judged before the discount**, so applying a code
  cannot quietly cost the customer their free delivery.

Codes are never listed publicly — all reads go through the service role, and a
wrong code and an unknown code give the same message, so the box cannot be used
to guess live codes.

Two demo codes work without a database: `WELCOME10` (10% off over ₹499, capped
at ₹150) and `NAZAR50` (₹50 off over ₹599).

## Personalised ornaments

Tick **Can be personalised** on a product in Admin → Products and the product
page grows a short form: name or initials (required), colour, occasion and a
gift note. What the customer types rides along with the order item, so it
appears on the order in admin, next to the piece it belongs to, and in the
email that reaches the workshop.

Run `supabase/migration-personalise.sql` on an existing database.

The field list and its limits live in `src/lib/personalise.ts`, used by both
the form and the server, so the two cannot drift. The server sanitises again on
arrival — a browser can send anything, and a 10,000-character "gift note" would
land in an email and on a worksheet.

Two personalisations of the same product stay separate basket lines. One
bracelet engraved "Aarav" and another engraved "Diya" are the same product in
the same size, but merging them would lose one of the two names.

## Checkout address lookup

The customer types a pincode and the city and state fill themselves, from India
Post's own free service, proxied through `/api/pincode` so the cache is shared
and Nominatim gets the identifying User-Agent its policy asks for. **Locate**
asks the browser for a position and works back to the pincode.

Both fields stay editable and nothing is blocked on the lookup: if the service
is down or the pincode is unusual, the customer types the city and state as
they always could. Email and the order note start collapsed — a shorter form is
a form more people finish.

## Shiprocket

Set `SHIPROCKET_EMAIL` and `SHIPROCKET_PASSWORD` (an API user from Settings →
API → Configure, not the owner's login) and the order page grows a **Book with
Shiprocket** button: it creates the shipment, assigns a courier, takes the AWB
and books the pickup in one go, then writes the AWB into the same fields a
hand-typed dispatch uses. The tracking page, the dispatch email and the courier
link behave identically either way.

Without the credentials the button is not shown and the panel works exactly as
before. This never becomes the only way to ship an order.

Two details worth knowing. The token is cached for under a day and any 401
triggers one fresh login and one retry, because sources disagree on whether it
lasts 24 hours or 10 days — correct under either. And the three API steps are
not rolled back if a later one fails: a shipment with no AWB can be fixed from
the Shiprocket panel, a half-deleted one cannot. If the AWB comes back but the
database write fails, the error carries the AWB rather than swallowing it.

`SHIPROCKET_PICKUP_LOCATION` must match a pickup location saved in the panel.
The parcel defaults describe a bracelet in a pouch; set them higher once the
devotional line ships, since wooden pieces are charged on volumetric weight.

## Product feed

`/feed.xml` is one feed for both Google Merchant Center and Meta's catalogue —
both read Google's RSS 2.0 shape. Paste the URL into either as a scheduled
fetch and Shopping, free listings, Instagram Shopping and dynamic Meta ads stay
current on their own, with no CSV to re-upload when a price changes.

Products without a price are left out rather than sent at zero: a feed that
lies about price gets the whole account warned. Availability follows real
stock, and `identifier_exists: no` is set because handmade pieces carry no
barcode — Google expects that stated rather than left blank.

## WhatsApp order updates

Through Brevo, which already sends the email — so no new vendor, no second
bill and no second API key. It needs a WhatsApp Business number connected in
the Brevo panel and two approved templates, whose IDs go in
`BREVO_WA_TEMPLATE_ORDER` and `BREVO_WA_TEMPLATE_DISPATCH`.

WhatsApp requires the customer's own consent, so the checkout has a real
checkbox they can see and clear, and the answer is stored per order in
`wa_optin`. Nothing is sent to anyone who cleared it. Run
`supabase/migration-whatsapp.sql` on an existing database.

Confirmation goes out from all three places an order can be confirmed — cash
on delivery, the browser callback, and the webhook for when the tab closed —
so a customer gets it once however their payment completed. Dispatch goes out
from both the hand-typed and the Shiprocket route.

Like email, it is best-effort: a WhatsApp failure never fails an order that
has already been paid for.

## The shop's own email

Set it in Admin → Settings once the business inbox exists. Until then it is
blank, and every place that would show it renders nothing — the contact page
card, the footer line, and the closing paragraph of each policy.

That is deliberate. Printing an address nobody reads is worse than printing
none: the customer writes, it bounces, and they conclude the shop is dead. The
footer previously carried a hard-coded address that did not exist yet.

Run `supabase/migration-store-email.sql` on an existing database.

### Pages that quote settings revalidate

The policy pages state the free-shipping threshold, the flat rate and the
shop's contact details, all of which live in store settings. Fully static they
would keep showing whatever was true at the last build — a policy page quoting
a shipping rate the shop no longer charges, which is a published commitment
rather than a cosmetic slip.

Saving settings in admin calls `revalidatePath('/', 'layout')`, so changes
appear at once; the five-minute `revalidate` on those pages is the safety net
behind it.

## Still to come

- **Devotional décor** — their own banners advertise it and the workshop photos show Khatu Shyam
  pieces being made, but there are no product photos of them yet. The category and cards are a
  half-day's work once the photos exist.
- **360 turntable frames** for the viewer (see above).

## Before going live

- [ ] **Real prices for all 9 products.** The demo catalogue carries placeholder rates so the full
      shop works out of the box; the database seed leaves price empty on purpose, so a live store
      never inherits them. Put the real rates in Admin → Products.
- [ ] Domain, then business email on it, then Brevo domain verification
- [ ] Razorpay KYC: business PAN, owner PAN and Aadhaar, bank account and IFSC, GST certificate
- [ ] Courier account and pickup address
- [ ] GSTIN into the footer (currently reads "GSTIN pending")
- [ ] Reshoot two photos — **Royal Blue** and **Pearl & Black** have the brand's own logo card
      resting against the beads. Everything else has been cut out and placed on one shared
      backdrop; these two cannot be, because the card touches the product. A plain white-sheet
      reshoot of those two is all that is missing for a fully uniform grid.
- [ ] Confirm the sizes actually stocked — everything currently says "Free size (stretch)"
- [ ] Real customer reviews, if the client wants a reviews section

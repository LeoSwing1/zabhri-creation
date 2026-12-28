-- =============================================================
-- Zabhri Creations — database schema
-- Run this once in Supabase → SQL Editor → New query
-- =============================================================

create extension if not exists "pgcrypto";

-- ---------- admins -------------------------------------------------
create table if not exists admins (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create or replace function is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where id = auth.uid());
$$;

-- ---------- categories ---------------------------------------------
create table if not exists categories (
  id        uuid primary key default gen_random_uuid(),
  slug      text unique not null,
  name_en   text not null,
  name_hi   text not null,
  icon      text not null default 'i-kada',
  sort      int  not null default 0
);

-- ---------- products -------------------------------------------------
create table if not exists products (
  id          uuid primary key default gen_random_uuid(),
  slug        text unique not null,
  name_en     text not null,
  name_hi     text not null,
  blurb       text not null default '',
  description text not null default '',
  category_id uuid references categories(id) on delete set null,
  price       int,                       -- null = "Price on request" (enquiry flow)
  mrp         int,
  tag         text default null,
  icon        text not null default 'i-kada',
  images      text[] not null default '{}',
  metal       text default null,
  is_featured boolean not null default false,
  is_active   boolean not null default true,
  sort        int not null default 0,
  created_at  timestamptz not null default now()
);
create index if not exists products_category_idx on products(category_id);
create index if not exists products_active_idx on products(is_active);

-- ---------- variants (size / length / chain) ---------------------------
create table if not exists product_variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products(id) on delete cascade,
  label       text not null,
  price_delta int  not null default 0,
  stock        int  not null default 0,
  track_stock  boolean not null default false,
  low_stock_at int  not null default 5,
  sort         int  not null default 0
);
create index if not exists variants_product_idx on product_variants(product_id);

-- ---------- orders ----------------------------------------------------
create type order_status  as enum ('pending','confirmed','packed','shipped','delivered','cancelled');
create type payment_state as enum ('unpaid','paid','refunded','failed');

create table if not exists orders (
  id                  uuid primary key default gen_random_uuid(),
  order_no            text unique not null,
  customer_name       text not null,
  phone               text not null,
  email               text,
  address             text not null,
  city                text not null,
  state               text not null,
  pincode             text not null,
  subtotal            int not null,
  shipping            int not null default 0,
  total               int not null,
  payment_method      text not null default 'razorpay',   -- razorpay | cod | whatsapp
  payment_status      payment_state not null default 'unpaid',
  razorpay_order_id   text,
  razorpay_payment_id text,
  status              order_status not null default 'pending',
  notes               text,
  -- dispatch
  courier             text,
  awb                 text,
  tracking_url        text,
  dispatched_at       timestamptz,
  delivered_at        timestamptz,
  -- did the customer agree to order updates on WhatsApp
  wa_optin            boolean not null default false,
  coupon_code         text,
  discount            int not null default 0,
  created_at          timestamptz not null default now()
);
create index if not exists orders_created_idx on orders(created_at desc);

create table if not exists order_items (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references orders(id) on delete cascade,
  product_id    uuid references products(id) on delete set null,
  product_name  text not null,
  variant_label text not null default '',
  unit_price    int not null,
  qty           int not null,
  line_total    int not null,
  -- what the customer asked to have personalised on this piece
  personalisation jsonb
);
create index if not exists order_items_order_idx on order_items(order_id);

-- products that can be personalised (see migration-personalise.sql)
alter table products add column if not exists personalisable boolean not null default false;

-- order number: ZC-YYMMDD-XXXX
create sequence if not exists order_seq start 1001;
create or replace function next_order_no() returns text language sql as $$
  select 'ZB-' || to_char(now() at time zone 'Asia/Kolkata','YYMMDD') || '-' || nextval('order_seq')::text;
$$;

-- ---------- stock claiming ----------------------------------------------
-- One atomic claim for a whole basket: either every line is reserved, or none is.
create or replace function reserve_stock(lines jsonb)
returns text language plpgsql security definer set search_path = public as $$
declare
  item   jsonb;
  v      product_variants%rowtype;
  p_name text;
begin
  for item in select * from jsonb_array_elements(lines)
  loop
    select * into v from product_variants where id = (item->>'variant_id')::uuid for update;
    if not found then
      return 'An item in your basket is no longer available.';
    end if;
    if v.track_stock then
      select name_en into p_name from products where id = v.product_id;
      if v.stock < (item->>'qty')::int then
        return coalesce(p_name, 'An item') || ' (' || v.label || ') has only ' || v.stock || ' left.';
      end if;
      update product_variants set stock = stock - (item->>'qty')::int where id = v.id;
    end if;
  end loop;
  return null;
end;
$$;

create or replace function release_stock(lines jsonb)
returns void language plpgsql security definer set search_path = public as $$
declare item jsonb;
begin
  for item in select * from jsonb_array_elements(lines)
  loop
    update product_variants set stock = stock + (item->>'qty')::int
     where id = (item->>'variant_id')::uuid and track_stock;
  end loop;
end;
$$;

revoke execute on function reserve_stock(jsonb) from anon, authenticated;
revoke execute on function release_stock(jsonb) from anon, authenticated;

-- ---------- store settings (single row) ---------------------------------
create table if not exists store_settings (
  id               int primary key default 1 check (id = 1),
  free_ship_above  int  not null default 999,
  ship_flat        int  not null default 79,
  cod_enabled      boolean not null default false,
  cod_max          int  not null default 5000,
  whatsapp_number  text not null default '919999758527',
  store_phone      text not null default '+91 99997 58527',
  store_email      text not null default '',
  announcement     text not null default 'Handmade in our own workshop · Bulk orders welcome',
  updated_at       timestamptz not null default now()
);
insert into store_settings (id) values (1) on conflict (id) do nothing;

-- ---------- enquiries (price-on-request and bulk) -----------------------
create table if not exists enquiries (
  id            uuid primary key default gen_random_uuid(),
  kind          text not null default 'product',   -- product | bulk
  name          text not null,
  phone         text not null,
  email         text,
  city          text,
  product_slug  text,
  product_name  text,
  qty           int,
  message       text,
  handled       boolean not null default false,
  created_at    timestamptz not null default now()
);
create index if not exists enquiries_created_idx on enquiries(created_at desc);

-- =============================================================
-- Row level security
-- =============================================================
alter table categories       enable row level security;
alter table products         enable row level security;
alter table product_variants enable row level security;
alter table orders           enable row level security;
alter table order_items      enable row level security;
alter table store_settings   enable row level security;
alter table enquiries        enable row level security;
alter table admins           enable row level security;

-- public can read the shop
create policy "public read categories" on categories for select using (true);
create policy "public read products"   on products   for select using (is_active);
create policy "public read variants"   on product_variants for select using (
  exists (select 1 from products p where p.id = product_id and p.is_active)
);
create policy "public read settings"   on store_settings for select using (true);

-- admins manage everything
create policy "admin all categories" on categories       for all using (is_admin()) with check (is_admin());
create policy "admin all products"   on products         for all using (is_admin()) with check (is_admin());
create policy "admin all variants"   on product_variants for all using (is_admin()) with check (is_admin());
create policy "admin all orders"     on orders           for all using (is_admin()) with check (is_admin());
create policy "admin all items"      on order_items      for all using (is_admin()) with check (is_admin());
create policy "admin all settings"   on store_settings   for all using (is_admin()) with check (is_admin());
create policy "admin all enquiries"  on enquiries        for all using (is_admin()) with check (is_admin());
create policy "admin read admins"    on admins           for select using (is_admin());

-- Orders and enquiries are written only by the server (the service-role key
-- bypasses RLS), so there is deliberately no public insert policy here.

-- =============================================================
-- Storage bucket for product photos
-- =============================================================
insert into storage.buckets (id, name, public)
values ('products', 'products', true)
on conflict (id) do nothing;

create policy "public read product images" on storage.objects
  for select using (bucket_id = 'products');
create policy "admin write product images" on storage.objects
  for insert with check (bucket_id = 'products' and is_admin());
create policy "admin update product images" on storage.objects
  for update using (bucket_id = 'products' and is_admin());
create policy "admin delete product images" on storage.objects
  for delete using (bucket_id = 'products' and is_admin());


-- ---------------------------------------------------------------
-- Discount codes (see migration-coupons.sql for an existing database)
-- ---------------------------------------------------------------
create table if not exists coupons (
  id            uuid primary key default gen_random_uuid(),
  code          text not null unique,          -- stored upper case
  kind          text not null default 'percent',  -- percent | flat
  value         int  not null,                 -- percent (1-90) or rupees
  min_order     int  not null default 0,       -- on the subtotal, before shipping
  max_discount  int,                           -- caps a percent code; null = no cap
  usage_limit   int,                           -- total redemptions allowed; null = unlimited
  used_count    int  not null default 0,
  starts_at     timestamptz,
  expires_at    timestamptz,
  active        boolean not null default true,
  created_at    timestamptz not null default now()
);

create index if not exists coupons_code_idx on coupons(code);

alter table orders add column if not exists coupon_code text;
alter table orders add column if not exists discount int not null default 0;

alter table coupons enable row level security;
-- Codes are never listed publicly: a visitor could read every unredeemed
-- code straight out of the API. All reads go through the service role.
drop policy if exists "coupons are admin only" on coupons;
create policy "coupons are admin only" on coupons
  for all using (exists (select 1 from admins a where a.user_id = auth.uid()));

-- ---------------------------------------------------------------
-- Claim one redemption, atomically.
--
-- Checking the limit and then incrementing in two steps lets two orders
-- placed in the same second both pass the check. The update below only
-- matches a row that still has room, so the second one gets nothing back
-- and the caller knows the code is spent.
-- ---------------------------------------------------------------
create or replace function claim_coupon(p_code text)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  claimed int;
begin
  update coupons
     set used_count = used_count + 1
   where code = upper(p_code)
     and active
     and (starts_at is null or starts_at <= now())
     and (expires_at is null or expires_at > now())
     and (usage_limit is null or used_count < usage_limit);
  get diagnostics claimed = row_count;
  return claimed > 0;
end;
$$;

-- Giving a redemption back when an order is cancelled before payment.
create or replace function release_coupon(p_code text)
returns void
language sql
security definer
set search_path = public
as $$
  update coupons set used_count = greatest(used_count - 1, 0) where code = upper(p_code);
$$;

revoke execute on function claim_coupon(text) from anon, authenticated;
revoke execute on function release_coupon(text) from anon, authenticated;

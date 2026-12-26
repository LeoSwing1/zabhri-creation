-- ---------------------------------------------------------------
-- Discount codes.
-- Run once on an existing database; schema.sql has the same thing
-- for a fresh one.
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

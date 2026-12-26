-- =============================================================
-- Run this ONLY if you already ran an earlier schema.sql.
-- A fresh schema.sql already has these columns.
-- =============================================================

alter table orders add column if not exists courier       text;
alter table orders add column if not exists awb           text;
alter table orders add column if not exists tracking_url  text;
alter table orders add column if not exists dispatched_at timestamptz;
alter table orders add column if not exists delivered_at  timestamptz;

create index if not exists orders_awb_idx on orders(awb);

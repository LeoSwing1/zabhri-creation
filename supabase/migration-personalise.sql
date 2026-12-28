-- ---------------------------------------------------------------
-- Personalised ornaments.
--
-- A product can be marked personalisable; what the customer typed
-- rides along with the order item, so the workshop has it in front
-- of them when they make the piece.
--
-- Run once on an existing database; schema.sql has the same thing
-- for a fresh one.
-- ---------------------------------------------------------------

alter table products    add column if not exists personalisable boolean not null default false;
alter table order_items add column if not exists personalisation jsonb;

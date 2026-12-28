-- ---------------------------------------------------------------
-- A public email for the shop, shown on the contact page and in the
-- policies. Left blank until the business email on the new domain
-- exists; nothing renders an empty address.
-- ---------------------------------------------------------------

alter table store_settings add column if not exists store_email text not null default '';

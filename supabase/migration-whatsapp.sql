-- ---------------------------------------------------------------
-- WhatsApp order updates.
--
-- WhatsApp requires explicit consent, so the customer's choice at
-- checkout is stored per order rather than assumed.
-- ---------------------------------------------------------------

alter table orders add column if not exists wa_optin boolean not null default false;

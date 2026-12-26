-- =============================================================
-- Stock handling. Safe to run on an existing database.
-- =============================================================

alter table product_variants add column if not exists low_stock_at int not null default 5;

-- One atomic claim for a whole basket: either every line is reserved, or none is.
-- Called from the server with the service-role key while an order is being placed.
create or replace function reserve_stock(lines jsonb)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  item   jsonb;
  v      product_variants%rowtype;
  p_name text;
begin
  -- Lock the rows in a stable order so two concurrent orders cannot deadlock.
  for item in select * from jsonb_array_elements(lines)
  loop
    select * into v
      from product_variants
     where id = (item->>'variant_id')::uuid
     for update;

    if not found then
      return 'An item in your basket is no longer available.';
    end if;

    if v.track_stock then
      select name_en into p_name from products where id = v.product_id;

      if v.stock < (item->>'qty')::int then
        return coalesce(p_name, 'An item') || ' (' || v.label || ') has only '
               || v.stock || ' left.';
      end if;

      update product_variants
         set stock = stock - (item->>'qty')::int
       where id = v.id;
    end if;
  end loop;

  return null;   -- null means every line was reserved
end;
$$;

-- Puts stock back when an order is cancelled.
create or replace function release_stock(lines jsonb)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare item jsonb;
begin
  for item in select * from jsonb_array_elements(lines)
  loop
    update product_variants
       set stock = stock + (item->>'qty')::int
     where id = (item->>'variant_id')::uuid
       and track_stock;
  end loop;
end;
$$;

revoke execute on function reserve_stock(jsonb) from anon, authenticated;
revoke execute on function release_stock(jsonb) from anon, authenticated;

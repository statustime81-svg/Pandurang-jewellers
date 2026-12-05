-- Secure inventory adjustments and public jewellery media bucket
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'pandurang-media',
  'pandurang-media',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "pandurang media public read" on storage.objects;
create policy "pandurang media public read"
on storage.objects for select to anon, authenticated
using (bucket_id = 'pandurang-media');

drop policy if exists "pandurang media admin insert" on storage.objects;
create policy "pandurang media admin insert"
on storage.objects for insert to authenticated
with check (bucket_id = 'pandurang-media' and public.is_admin());

drop policy if exists "pandurang media admin update" on storage.objects;
create policy "pandurang media admin update"
on storage.objects for update to authenticated
using (bucket_id = 'pandurang-media' and public.is_admin())
with check (bucket_id = 'pandurang-media' and public.is_admin());

drop policy if exists "pandurang media admin delete" on storage.objects;
create policy "pandurang media admin delete"
on storage.objects for delete to authenticated
using (bucket_id = 'pandurang-media' and public.is_admin());

create or replace function public.admin_adjust_inventory(
  p_product_id uuid,
  p_variant_id uuid,
  p_quantity_change integer,
  p_reason text,
  p_actor_id uuid
)
returns table (product_id uuid, variant_id uuid, new_stock integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  current_stock integer;
  resulting_stock integer;
begin
  if p_quantity_change is null or p_quantity_change = 0 then
    raise exception 'Quantity change must be a non-zero whole number.';
  end if;

  if p_reason is null or length(trim(p_reason)) < 3 then
    raise exception 'Please provide an inventory adjustment reason.';
  end if;

  if not exists (
    select 1 from public.profiles
    where id = p_actor_id and role = 'admin' and is_active = true
  ) then
    raise exception 'Active administrator is required for inventory adjustments.';
  end if;

  if p_variant_id is null then
    select p.stock_quantity into current_stock
    from public.products p
    where p.id = p_product_id
    for update;

    if current_stock is null then
      raise exception 'Product not found.';
    end if;

    resulting_stock := current_stock + p_quantity_change;
    if resulting_stock < 0 then
      raise exception 'Stock cannot become negative.';
    end if;

    update public.products set stock_quantity = resulting_stock where id = p_product_id;
  else
    select v.stock_quantity into current_stock
    from public.product_variants v
    where v.id = p_variant_id and v.product_id = p_product_id
    for update;

    if current_stock is null then
      raise exception 'Product variant not found.';
    end if;

    resulting_stock := current_stock + p_quantity_change;
    if resulting_stock < 0 then
      raise exception 'Variant stock cannot become negative.';
    end if;

    update public.product_variants set stock_quantity = resulting_stock where id = p_variant_id;
  end if;

  insert into public.inventory_movements (
    product_id, variant_id, quantity_change, reason, actor_id
  ) values (
    p_product_id, p_variant_id, p_quantity_change, trim(p_reason), p_actor_id
  );

  insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
  values (
    p_actor_id,
    'inventory.adjusted',
    'product',
    p_product_id,
    jsonb_build_object('variant_id', p_variant_id, 'quantity_change', p_quantity_change, 'reason', trim(p_reason))
  );

  return query select p_product_id, p_variant_id, resulting_stock;
end;
$$;

revoke all on function public.admin_adjust_inventory(uuid, uuid, integer, text, uuid) from public;
revoke all on function public.admin_adjust_inventory(uuid, uuid, integer, text, uuid) from anon, authenticated;
grant execute on function public.admin_adjust_inventory(uuid, uuid, integer, text, uuid) to service_role;

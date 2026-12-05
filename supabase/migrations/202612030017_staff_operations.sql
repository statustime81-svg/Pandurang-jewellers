-- Allow designated staff to adjust inventory through the trusted operations API.
create or replace function public.admin_adjust_inventory(
  p_product_id uuid, p_variant_id uuid, p_quantity_change integer, p_reason text, p_actor_id uuid
)
returns table (product_id uuid, variant_id uuid, new_stock integer)
language plpgsql security definer set search_path = public as $$
declare current_stock integer; resulting_stock integer; actor_role text;
begin
  if p_quantity_change is null or p_quantity_change = 0 then raise exception 'Quantity change must be a non-zero whole number.'; end if;
  if p_reason is null or length(trim(p_reason)) < 3 or length(trim(p_reason)) > 500 then raise exception 'A valid inventory adjustment reason is required.'; end if;
  select role into actor_role from public.profiles where id = p_actor_id and is_active = true;
  if actor_role is null or not (
    actor_role = 'admin' or (actor_role = 'staff' and exists (
      select 1 from public.admin_staff_permissions where user_id = p_actor_id and module = 'inventory' and can_manage = true
    ))
  ) then raise exception 'Inventory management permission is required.'; end if;
  if p_variant_id is null then
    select stock_quantity into current_stock from public.products where id = p_product_id for update;
    if current_stock is null then raise exception 'Product not found.'; end if;
    resulting_stock := current_stock + p_quantity_change;
    if resulting_stock < 0 then raise exception 'Stock cannot become negative.'; end if;
    update public.products set stock_quantity = resulting_stock, updated_at = now() where id = p_product_id;
  else
    select stock_quantity into current_stock from public.product_variants where id = p_variant_id and product_id = p_product_id for update;
    if current_stock is null then raise exception 'Product variant not found.'; end if;
    resulting_stock := current_stock + p_quantity_change;
    if resulting_stock < 0 then raise exception 'Variant stock cannot become negative.'; end if;
    update public.product_variants set stock_quantity = resulting_stock, updated_at = now() where id = p_variant_id;
  end if;
  insert into public.inventory_movements(product_id, variant_id, quantity_change, reason, actor_id)
    values (p_product_id, p_variant_id, p_quantity_change, trim(p_reason), p_actor_id);
  insert into public.audit_logs(actor_id, action, entity_type, entity_id, metadata)
    values (p_actor_id, 'inventory.adjusted', 'product', p_product_id,
      jsonb_build_object('variant_id', p_variant_id, 'quantity_change', p_quantity_change, 'reason', trim(p_reason)));
  return query select p_product_id, p_variant_id, resulting_stock;
end;
$$;
revoke all on function public.admin_adjust_inventory(uuid,uuid,integer,text,uuid) from public, anon, authenticated;
grant execute on function public.admin_adjust_inventory(uuid,uuid,integer,text,uuid) to service_role;

-- Keep status changes atomic and append a history record across supported order-history column variants.
create or replace function public.staff_update_order_fulfillment(
  p_order_id uuid, p_status text, p_note text, p_courier text, p_tracking text, p_actor_id uuid
)
returns void language plpgsql security definer set search_path = public as $$
declare previous_status text; current_payment_status text; actor_role text; from_col text; to_col text; note_col text; actor_col text; insert_cols text; insert_vals text;
begin
  select role into actor_role from public.profiles where id = p_actor_id and is_active = true;
  if actor_role is null or not (
    actor_role = 'admin' or (actor_role = 'staff' and exists (
      select 1 from public.admin_staff_permissions where user_id = p_actor_id and module = 'orders' and can_manage = true
    ))
  ) then raise exception 'Order management permission is required.'; end if;
  if p_status not in ('confirmed','processing','shipped','delivered') then raise exception 'Staff cannot set this order status.'; end if;
  if p_status = 'shipped' and (length(trim(coalesce(p_courier,''))) = 0 or length(trim(coalesce(p_tracking,''))) = 0) then raise exception 'Courier and tracking are required before shipping.'; end if;
  select order_status, payment_status into previous_status, current_payment_status from public.orders where id = p_order_id for update;
  if previous_status is null then raise exception 'Order not found.'; end if;
  if current_payment_status <> 'paid' then raise exception 'Only paid orders can enter fulfilment.'; end if;
  if not ((previous_status = 'pending' and p_status = 'confirmed') or (previous_status = 'confirmed' and p_status = 'processing') or (previous_status = 'processing' and p_status = 'shipped') or (previous_status = 'shipped' and p_status = 'delivered')) then
    raise exception 'Order must move to the next fulfilment status in sequence.';
  end if;
  update public.orders set order_status = p_status,
    courier_name = case when p_status = 'shipped' then trim(p_courier) else courier_name end,
    tracking_number = case when p_status = 'shipped' then trim(p_tracking) else tracking_number end,
    updated_at = now() where id = p_order_id;
  select case when exists(select 1 from information_schema.columns where table_schema='public' and table_name='order_status_history' and column_name='from_status') then 'from_status' else 'old_status' end into from_col;
  select case when exists(select 1 from information_schema.columns where table_schema='public' and table_name='order_status_history' and column_name='to_status') then 'to_status' else 'new_status' end into to_col;
  select column_name into note_col from information_schema.columns where table_schema='public' and table_name='order_status_history' and column_name='note';
  select column_name into actor_col from information_schema.columns where table_schema='public' and table_name='order_status_history' and column_name='actor_id';
  insert_cols := 'order_id,' || quote_ident(from_col) || ',' || quote_ident(to_col);
  insert_vals := '$1,$2,$3';
  if note_col is not null then insert_cols := insert_cols || ',' || quote_ident(note_col); insert_vals := insert_vals || ',$4'; end if;
  if actor_col is not null then insert_cols := insert_cols || ',' || quote_ident(actor_col); insert_vals := insert_vals || ',$5'; end if;
  execute 'insert into public.order_status_history(' || insert_cols || ') values (' || insert_vals || ')'
    using p_order_id, previous_status, p_status, nullif(trim(coalesce(p_note,'')),''), p_actor_id;
  insert into public.audit_logs(actor_id, action, entity_type, entity_id, metadata)
    values (p_actor_id, 'order.fulfilment_updated', 'order', p_order_id,
      jsonb_build_object('from_status', previous_status, 'to_status', p_status, 'courier', nullif(trim(coalesce(p_courier,'')),''), 'tracking', nullif(trim(coalesce(p_tracking,'')),'')));
end;
$$;
revoke all on function public.staff_update_order_fulfillment(uuid,text,text,text,text,uuid) from public, anon, authenticated;
grant execute on function public.staff_update_order_fulfillment(uuid,text,text,text,text,uuid) to service_role;

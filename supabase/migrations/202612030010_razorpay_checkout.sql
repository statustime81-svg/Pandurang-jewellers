-- Secure Razorpay checkout with a short stock reservation.
-- Apply after the initial catalogue/order migrations. Secrets remain in Vercel env vars.
alter table public.payments
  add column if not exists idempotency_key text,
  add column if not exists checkout_expires_at timestamptz,
  add column if not exists reservation_status text not null default 'none'
    check (reservation_status in ('none','reserved','committed','released'));
create unique index if not exists payments_idempotency_key_uidx
  on public.payments(idempotency_key) where idempotency_key is not null;
create unique index if not exists payments_provider_order_uidx
  on public.payments(provider_order_id) where provider_order_id is not null;
create table if not exists public.payment_webhook_events (
  event_id text primary key,
  event_type text not null,
  received_at timestamptz not null default now()
);
alter table public.payment_webhook_events enable row level security;

create or replace function public.checkout_create_pending_order(
  p_customer jsonb, p_address jsonb, p_items jsonb, p_idempotency_key text, p_user_id uuid
) returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_user uuid := p_user_id; v_order uuid := gen_random_uuid(); v_payment uuid := gen_random_uuid();
  v_number text := 'PJ-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  v_item jsonb; v_product public.products%rowtype; v_variant public.product_variants%rowtype;
  v_product_id uuid; v_variant_id uuid; v_qty integer; v_price numeric(12,2);
  v_subtotal numeric(12,2) := 0; v_name text; v_sku text;
begin
  if length(trim(coalesce(p_idempotency_key,''))) < 12 then raise exception 'A valid checkout key is required.'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 20 then
    raise exception 'Cart must contain between 1 and 20 items.';
  end if;
  perform public.checkout_release_expired_reservations();
  select o.id, o.order_number, p.id, o.total_amount into v_order, v_number, v_payment, v_subtotal
    from public.payments p join public.orders o on o.id = p.order_id where p.idempotency_key = p_idempotency_key;
  if found then return jsonb_build_object('orderId',v_order,'orderNumber',v_number,'paymentId',v_payment,'amount',v_subtotal); end if;
  insert into public.orders(id, order_number, user_id, customer_name, customer_email, customer_phone, shipping_address, subtotal, total_amount, payment_status, order_status)
  values (v_order, v_number, v_user, trim(p_customer->>'name'), lower(trim(p_customer->>'email')), trim(p_customer->>'phone'), p_address, 0, 0, 'pending', 'pending');
  for v_item in select value from jsonb_array_elements(p_items) loop
    v_product_id := nullif(v_item->>'productId','')::uuid;
    v_variant_id := nullif(v_item->>'variantId','')::uuid;
    v_qty := (v_item->>'quantity')::integer;
    if v_product_id is null or v_qty is null or v_qty < 1 or v_qty > 10 then raise exception 'Invalid item or quantity.'; end if;
    select * into v_product from public.products where id = v_product_id and status = 'published' and is_active = true for update;
    if not found then raise exception 'A product is no longer available.'; end if;
    v_price := coalesce(v_product.sale_price, v_product.price); v_name := v_product.name; v_sku := v_product.sku;
    if v_variant_id is not null then
      select * into v_variant from public.product_variants where id = v_variant_id and product_id = v_product_id and is_active = true for update;
      if not found then raise exception 'A selected option is no longer available.'; end if;
      if v_variant.stock_quantity < v_qty then raise exception 'Not enough stock for %.', v_product.name; end if;
      update public.product_variants set stock_quantity = stock_quantity - v_qty, updated_at = now() where id = v_variant_id;
      v_price := greatest(0, v_price + v_variant.price_adjustment); v_sku := coalesce(v_variant.sku, v_sku);
      v_name := v_name || ' - ' || v_variant.name;
      insert into public.inventory_movements(product_id, variant_id, quantity_change, reason, reference_type, reference_id)
      values (v_product_id, v_variant_id, -v_qty, 'Checkout stock reservation', 'order', v_order);
    else
      if v_product.stock_quantity < v_qty then raise exception 'Not enough stock for %.', v_product.name; end if;
      update public.products set stock_quantity = stock_quantity - v_qty, updated_at = now() where id = v_product_id;
      insert into public.inventory_movements(product_id, quantity_change, reason, reference_type, reference_id)
      values (v_product_id, -v_qty, 'Checkout stock reservation', 'order', v_order);
    end if;
    v_subtotal := v_subtotal + v_price * v_qty;
    insert into public.order_items(order_id, product_id, variant_id, product_name_snapshot, sku_snapshot, price_snapshot, quantity, line_total)
    values (v_order, v_product_id, v_variant_id, v_name, v_sku, v_price, v_qty, v_price * v_qty);
  end loop;
  update public.orders set subtotal = v_subtotal, total_amount = v_subtotal where id = v_order;
  insert into public.payments(id, order_id, provider, amount, currency, status, idempotency_key, checkout_expires_at, reservation_status)
  values (v_payment, v_order, 'razorpay', v_subtotal, 'INR', 'created', p_idempotency_key, now() + interval '15 minutes', 'reserved');
  return jsonb_build_object('orderId',v_order,'orderNumber',v_number,'paymentId',v_payment,'amount',v_subtotal);
exception when unique_violation then
  select o.id, o.order_number, p.id, o.total_amount into v_order, v_number, v_payment, v_subtotal
    from public.payments p join public.orders o on o.id = p.order_id where p.idempotency_key = p_idempotency_key;
  if found then return jsonb_build_object('orderId',v_order,'orderNumber',v_number,'paymentId',v_payment,'amount',v_subtotal); end if;
  raise;
end; $$;

create or replace function public.checkout_release_order(p_order_id uuid, p_reason text default 'Payment not completed')
returns void language plpgsql security definer set search_path = public as $$
declare v_payment public.payments%rowtype; v_item record;
begin
  select * into v_payment from public.payments where order_id = p_order_id for update;
  if not found or v_payment.reservation_status <> 'reserved' then return; end if;
  for v_item in select product_id, variant_id, quantity from public.order_items where order_id = p_order_id loop
    if v_item.variant_id is not null then
      update public.product_variants set stock_quantity = stock_quantity + v_item.quantity, updated_at = now() where id = v_item.variant_id;
      insert into public.inventory_movements(product_id, variant_id, quantity_change, reason, reference_type, reference_id)
      values(v_item.product_id, v_item.variant_id, v_item.quantity, left(coalesce(p_reason,'Payment not completed'),180), 'order', p_order_id);
    else
      update public.products set stock_quantity = stock_quantity + v_item.quantity, updated_at = now() where id = v_item.product_id;
      insert into public.inventory_movements(product_id, quantity_change, reason, reference_type, reference_id)
      values(v_item.product_id, v_item.quantity, left(coalesce(p_reason,'Payment not completed'),180), 'order', p_order_id);
    end if;
  end loop;
  update public.payments set status = 'failed', reservation_status = 'released', updated_at = now() where id = v_payment.id;
  update public.orders set payment_status = 'failed', updated_at = now() where id = p_order_id and payment_status = 'pending';
end; $$;

create or replace function public.checkout_release_expired_reservations()
returns integer language plpgsql security definer set search_path = public as $$
declare v_id uuid; v_count integer := 0;
begin
  for v_id in select order_id from public.payments where reservation_status = 'reserved' and checkout_expires_at < now() and status in ('created','pending') for update skip locked loop
    perform public.checkout_release_order(v_id, 'Checkout expired'); v_count := v_count + 1;
  end loop;
  return v_count;
end; $$;

create or replace function public.checkout_confirm_razorpay_payment(
  p_provider_order_id text, p_provider_payment_id text, p_signature text, p_event_id text default null
) returns uuid language plpgsql security definer set search_path = public as $$
declare v_payment public.payments%rowtype;
begin
  select * into v_payment from public.payments where provider_order_id = p_provider_order_id for update;
  if not found then raise exception 'Payment order not found.'; end if;
  if v_payment.status = 'succeeded' then return v_payment.order_id; end if;
  if v_payment.reservation_status <> 'reserved' then raise exception 'Checkout reservation expired.'; end if;
  if p_event_id is not null then
    insert into public.payment_webhook_events(event_id,event_type) values(p_event_id,'payment.captured') on conflict do nothing;
    if not found then return v_payment.order_id; end if;
  end if;
  update public.payments set provider_payment_id = p_provider_payment_id, status = 'succeeded', verified_at = now(), reservation_status = 'committed', raw_event_id = coalesce(p_event_id,raw_event_id), updated_at = now() where id = v_payment.id;
  update public.orders set payment_status = 'paid', order_status = 'confirmed', payment_method = 'razorpay', payment_provider = 'razorpay', payment_reference = p_provider_payment_id, updated_at = now() where id = v_payment.order_id;
  return v_payment.order_id;
end; $$;

create or replace function public.checkout_mark_razorpay_failed(p_provider_order_id text, p_event_id text default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_order uuid;
begin
  select order_id into v_order from public.payments where provider_order_id = p_provider_order_id;
  if v_order is null then return; end if;
  if p_event_id is not null then
    insert into public.payment_webhook_events(event_id,event_type) values(p_event_id,'payment.failed') on conflict do nothing;
    if not found then return; end if;
  end if;
  perform public.checkout_release_order(v_order,'Razorpay payment failed');
end; $$;

revoke all on function public.checkout_create_pending_order(jsonb,jsonb,jsonb,text,uuid) from public, anon, authenticated;
revoke all on function public.checkout_release_order(uuid,text) from public, anon, authenticated;
revoke all on function public.checkout_release_expired_reservations() from public, anon, authenticated;
revoke all on function public.checkout_confirm_razorpay_payment(text,text,text,text) from public, anon, authenticated;
revoke all on function public.checkout_mark_razorpay_failed(text,text) from public, anon, authenticated;
grant execute on function public.checkout_create_pending_order(jsonb,jsonb,jsonb,text,uuid) to service_role;
grant execute on function public.checkout_release_order(uuid,text) to service_role;
grant execute on function public.checkout_release_expired_reservations() to service_role;
grant execute on function public.checkout_confirm_razorpay_payment(text,text,text,text) to service_role;
grant execute on function public.checkout_mark_razorpay_failed(text,text) to service_role;

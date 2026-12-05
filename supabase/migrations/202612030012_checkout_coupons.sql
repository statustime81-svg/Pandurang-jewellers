-- Coupon checkout extension. Keeps admin coupon fields compatible with both schema batches.
alter table public.coupons
  add column if not exists max_discount numeric(12,2),
  add column if not exists ends_at timestamptz,
  add column if not exists usage_count integer not null default 0,
  add column if not exists is_combinable boolean not null default false;
update public.coupons c set
  max_discount = coalesce(c.max_discount, nullif(to_jsonb(c)->>'maximum_discount','')::numeric),
  ends_at = coalesce(c.ends_at, nullif(to_jsonb(c)->>'expires_at','')::timestamptz),
  usage_count = greatest(c.usage_count, coalesce(nullif(to_jsonb(c)->>'used_count','')::integer, 0));
alter table public.orders add column if not exists coupon_id uuid references public.coupons(id) on delete set null;
alter table public.orders add column if not exists discount_amount numeric(12,2) not null default 0;
alter table public.coupon_uses add column if not exists user_id uuid references public.profiles(id) on delete set null;
alter table public.coupon_uses add column if not exists customer_id uuid references public.profiles(id) on delete set null;
update public.coupon_uses cu set
  user_id = coalesce(cu.user_id, nullif(to_jsonb(cu)->>'customer_id','')::uuid),
  customer_id = coalesce(cu.customer_id, nullif(to_jsonb(cu)->>'user_id','')::uuid);
create index if not exists coupon_uses_customer_idx on public.coupon_uses(user_id, created_at desc);

create or replace function public.checkout_quote_cart(p_items jsonb, p_coupon_code text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  v_item jsonb; v_product public.products%rowtype; v_variant public.product_variants%rowtype;
  v_product_id uuid; v_variant_id uuid; v_qty integer; v_price numeric(12,2);
  v_subtotal numeric(12,2) := 0; v_discount numeric(12,2) := 0; v_code text;
  v_coupon public.coupons%rowtype;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 20 then raise exception 'Cart must contain between 1 and 20 items.'; end if;
  for v_item in select value from jsonb_array_elements(p_items) order by value->>'productId', coalesce(value->>'variantId','') loop
    v_product_id := nullif(v_item->>'productId','')::uuid; v_variant_id := nullif(v_item->>'variantId','')::uuid; v_qty := (v_item->>'quantity')::integer;
    if v_product_id is null or v_qty is null or v_qty < 1 or v_qty > 10 then raise exception 'Invalid cart item or quantity.'; end if;
    select * into v_product from public.products where id=v_product_id and status='published' and is_active for share;
    if not found then raise exception 'A product is no longer available.'; end if;
    v_price := coalesce(v_product.sale_price,v_product.price);
    if v_variant_id is not null then
      select * into v_variant from public.product_variants where id=v_variant_id and product_id=v_product_id and is_active for share;
      if not found then raise exception 'A selected product option is unavailable.'; end if;
      if v_variant.stock_quantity < v_qty then raise exception 'Not enough stock for %.',v_product.name; end if;
      v_price := greatest(0,v_price+v_variant.price_adjustment);
    else
      if v_product.stock_quantity < v_qty then raise exception 'Not enough stock for %.',v_product.name; end if;
    end if;
    v_subtotal := v_subtotal + v_price*v_qty;
  end loop;
  v_code := upper(trim(coalesce(p_coupon_code,'')));
  if v_code <> '' then
    select * into v_coupon from public.coupons where upper(code)=v_code for share;
    if not found or not v_coupon.is_active then raise exception 'This coupon code is invalid or inactive.'; end if;
    if v_coupon.starts_at is not null and v_coupon.starts_at > now() then raise exception 'This coupon is not active yet.'; end if;
    if v_coupon.ends_at is not null and v_coupon.ends_at <= now() then raise exception 'This coupon has expired.'; end if;
    if v_subtotal < v_coupon.minimum_order_value then raise exception 'Minimum order value for this coupon is ₹%.' , to_char(v_coupon.minimum_order_value,'FM999999990'); end if;
    if v_coupon.usage_limit is not null and v_coupon.usage_count >= v_coupon.usage_limit then raise exception 'This coupon has reached its usage limit.'; end if;
    if v_coupon.discount_type='percentage' then v_discount := round(v_subtotal*v_coupon.discount_value/100,2); else v_discount := v_coupon.discount_value; end if;
    if v_coupon.max_discount is not null then v_discount := least(v_discount,v_coupon.max_discount); end if;
    v_discount := least(v_subtotal,greatest(0,v_discount));
  end if;
  return jsonb_build_object('subtotal',round(v_subtotal,2),'discountAmount',round(v_discount,2),'totalAmount',round(v_subtotal-v_discount,2),'couponCode',nullif(v_code,''),'couponId',case when v_code='' then null else v_coupon.id end);
end; $$;

-- Atomic order creation: final totals and coupon limit are rechecked while inventory/coupon rows are locked.
drop function if exists public.checkout_create_pending_order(jsonb,jsonb,jsonb,text,uuid);
create or replace function public.checkout_create_pending_order(
 p_customer jsonb,p_address jsonb,p_items jsonb,p_idempotency_key text,p_user_id uuid,p_coupon_code text default null
) returns jsonb language plpgsql security definer set search_path=public as $$
declare
 v_order uuid:=gen_random_uuid();v_payment uuid:=gen_random_uuid();v_number text:='PJ-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,10));
 v_item jsonb;v_product public.products%rowtype;v_variant public.product_variants%rowtype;v_coupon public.coupons%rowtype;
 v_product_id uuid;v_variant_id uuid;v_qty integer;v_price numeric(12,2);v_user uuid:=p_user_id;v_name text;v_sku text;
 v_quote jsonb;v_subtotal numeric(12,2);v_discount numeric(12,2);v_total numeric(12,2);v_coupon_code text;v_coupon_id uuid;
begin
 if length(trim(coalesce(p_idempotency_key,'')))<12 then raise exception 'A valid checkout key is required.';end if;
 perform public.checkout_release_expired_reservations();
 select o.id,o.order_number,p.id,o.total_amount into v_order,v_number,v_payment,v_total from public.payments p join public.orders o on o.id=p.order_id where p.idempotency_key=p_idempotency_key;
 if found then return jsonb_build_object('orderId',v_order,'orderNumber',v_number,'paymentId',v_payment,'amount',v_total,'totalAmount',v_total);end if;
 v_quote:=public.checkout_quote_cart(p_items,p_coupon_code);
 v_subtotal:=(v_quote->>'subtotal')::numeric;v_discount:=(v_quote->>'discountAmount')::numeric;v_total:=(v_quote->>'totalAmount')::numeric;
 v_coupon_code:=nullif(v_quote->>'couponCode','');v_coupon_id:=nullif(v_quote->>'couponId','')::uuid;
 if v_coupon_id is not null then
   select * into v_coupon from public.coupons where id=v_coupon_id for update;
   if not found or not v_coupon.is_active or (v_coupon.ends_at is not null and v_coupon.ends_at<=now()) or (v_coupon.usage_limit is not null and v_coupon.usage_count>=v_coupon.usage_limit) then raise exception 'Coupon is no longer available. Remove it and retry.';end if;
 end if;
 insert into public.orders(id,order_number,user_id,customer_name,customer_email,customer_phone,shipping_address,subtotal,discount_amount,total_amount,coupon_code,coupon_id,payment_status,order_status)
 values(v_order,v_number,v_user,trim(p_customer->>'name'),lower(trim(p_customer->>'email')),trim(p_customer->>'phone'),p_address,v_subtotal,v_discount,v_total,v_coupon_code,v_coupon_id,'pending','pending');
 for v_item in select value from jsonb_array_elements(p_items) order by value->>'productId',coalesce(value->>'variantId','') loop
   v_product_id:=nullif(v_item->>'productId','')::uuid;v_variant_id:=nullif(v_item->>'variantId','')::uuid;v_qty:=(v_item->>'quantity')::integer;
   if v_product_id is null or v_qty is null or v_qty<1 or v_qty>10 then raise exception 'Invalid item or quantity.';end if;
   select * into v_product from public.products where id=v_product_id and status='published' and is_active for update;
   if not found then raise exception 'A product is no longer available.';end if;
   v_price:=coalesce(v_product.sale_price,v_product.price);v_name:=v_product.name;v_sku:=v_product.sku;
   if v_variant_id is not null then
     select * into v_variant from public.product_variants where id=v_variant_id and product_id=v_product_id and is_active for update;
     if not found or v_variant.stock_quantity<v_qty then raise exception 'Not enough stock for selected option.';end if;
     update public.product_variants set stock_quantity=stock_quantity-v_qty,updated_at=now() where id=v_variant_id;
     v_price:=greatest(0,v_price+v_variant.price_adjustment);v_name:=v_name||' - '||v_variant.name;v_sku:=coalesce(v_variant.sku,v_sku);
     insert into public.inventory_movements(product_id,variant_id,quantity_change,reason,reference_type,reference_id) values(v_product_id,v_variant_id,-v_qty,'Checkout stock reservation','order',v_order);
   else
     if v_product.stock_quantity<v_qty then raise exception 'Not enough stock for %.',v_product.name;end if;
     update public.products set stock_quantity=stock_quantity-v_qty,updated_at=now() where id=v_product_id;
     insert into public.inventory_movements(product_id,quantity_change,reason,reference_type,reference_id) values(v_product_id,-v_qty,'Checkout stock reservation','order',v_order);
   end if;
   insert into public.order_items(order_id,product_id,variant_id,product_name_snapshot,sku_snapshot,price_snapshot,quantity,line_total) values(v_order,v_product_id,v_variant_id,v_name,v_sku,v_price,v_qty,v_price*v_qty);
 end loop;
 insert into public.payments(id,order_id,provider,amount,currency,status,idempotency_key,checkout_expires_at,reservation_status)
 values(v_payment,v_order,'razorpay',v_total,'INR','created',p_idempotency_key,now()+interval '15 minutes','reserved');
 if v_coupon_id is not null then
   insert into public.coupon_uses(coupon_id,order_id,user_id,customer_id) values(v_coupon_id,v_order,v_user,v_user);
   update public.coupons set usage_count=usage_count+1,updated_at=now() where id=v_coupon_id;
 end if;
 return jsonb_build_object('orderId',v_order,'orderNumber',v_number,'paymentId',v_payment,'amount',v_total,'subtotal',v_subtotal,'discountAmount',v_discount,'totalAmount',v_total,'couponCode',v_coupon_code);
exception when unique_violation then
 select o.id,o.order_number,p.id,o.total_amount into v_order,v_number,v_payment,v_total from public.payments p join public.orders o on o.id=p.order_id where p.idempotency_key=p_idempotency_key;
 if found then return jsonb_build_object('orderId',v_order,'orderNumber',v_number,'paymentId',v_payment,'amount',v_total,'totalAmount',v_total);end if;raise;
end; $$;

create or replace function public.checkout_release_order(p_order_id uuid,p_reason text default 'Payment not completed')
returns void language plpgsql security definer set search_path=public as $$
declare v_payment public.payments%rowtype;v_item record;v_coupon_id uuid;
begin
 select * into v_payment from public.payments where order_id=p_order_id for update;
 if not found or v_payment.reservation_status<>'reserved' then return;end if;
 for v_item in select product_id,variant_id,quantity from public.order_items where order_id=p_order_id loop
  if v_item.variant_id is not null then update public.product_variants set stock_quantity=stock_quantity+v_item.quantity,updated_at=now() where id=v_item.variant_id;
  else update public.products set stock_quantity=stock_quantity+v_item.quantity,updated_at=now() where id=v_item.product_id;end if;
  insert into public.inventory_movements(product_id,variant_id,quantity_change,reason,reference_type,reference_id) values(v_item.product_id,v_item.variant_id,v_item.quantity,left(coalesce(p_reason,'Payment not completed'),180),'order',p_order_id);
 end loop;
 select coupon_id into v_coupon_id from public.orders where id=p_order_id;
 if v_coupon_id is not null then
  update public.coupons set usage_count=greatest(0,usage_count-1),updated_at=now() where id=v_coupon_id;
  delete from public.coupon_uses where order_id=p_order_id;
 end if;
 update public.payments set status='failed',reservation_status='released',updated_at=now() where id=v_payment.id;
 update public.orders set payment_status='failed',updated_at=now() where id=p_order_id and payment_status='pending';
end; $$;

revoke all on function public.checkout_quote_cart(jsonb,text) from public,anon,authenticated;
revoke all on function public.checkout_create_pending_order(jsonb,jsonb,jsonb,text,uuid,text) from public,anon,authenticated;
grant execute on function public.checkout_quote_cart(jsonb,text) to service_role;
grant execute on function public.checkout_create_pending_order(jsonb,jsonb,jsonb,text,uuid,text) to service_role;

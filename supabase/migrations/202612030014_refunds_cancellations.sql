-- Auditable cancellation and refund operations with idempotent stock restoration.
alter table public.refunds
  add column if not exists requested_by uuid references public.profiles(id) on delete set null,
  add column if not exists restock_requested boolean not null default false,
  add column if not exists restocked boolean not null default false,
  add column if not exists idempotency_key text,
  add column if not exists processed_at timestamptz;
create unique index if not exists refunds_provider_refund_id_uidx on public.refunds(provider_refund_id) where provider_refund_id is not null;
create unique index if not exists refunds_idempotency_key_uidx on public.refunds(idempotency_key) where idempotency_key is not null;
create index if not exists refunds_created_order_idx on public.refunds(payment_id,created_at desc);

create or replace function public.admin_cancel_order(p_order_id uuid,p_reason text,p_actor_id uuid)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_order public.orders%rowtype;v_payment public.payments%rowtype;v_history_from text;
begin
 if length(trim(coalesce(p_reason,'')))<3 then raise exception 'Add a cancellation reason.';end if;
 select * into v_order from public.orders where id=p_order_id for update;
 if not found then raise exception 'Order was not found.';end if;
 if v_order.order_status='cancelled' then return jsonb_build_object('orderId',p_order_id,'status','cancelled','alreadyCancelled',true);end if;
 if v_order.order_status in ('shipped','delivered') then raise exception 'Shipped or delivered orders cannot be cancelled here.';end if;
 if v_order.order_status not in ('pending','confirmed','processing') then raise exception 'This order cannot be cancelled in its current state.';end if;
 update public.orders set order_status='cancelled',cancellation_reason=trim(p_reason),updated_at=now() where id=p_order_id;
 if exists(select 1 from information_schema.columns where table_schema='public' and table_name='order_status_history' and column_name='from_status') then
   execute 'insert into public.order_status_history(order_id,from_status,to_status,note,actor_id) values($1,$2,$3,$4,$5)' using p_order_id,v_order.order_status,'cancelled',trim(p_reason),p_actor_id;
 else
   execute 'insert into public.order_status_history(order_id,old_status,new_status,note,actor_id) values($1,$2,$3,$4,$5)' using p_order_id,v_order.order_status,'cancelled',trim(p_reason),p_actor_id;
 end if;
 select * into v_payment from public.payments where order_id=p_order_id and reservation_status='reserved' and status in ('created','pending') order by created_at desc limit 1 for update;
 if found then perform public.checkout_release_order(p_order_id,'Order cancelled: '||left(trim(p_reason),150));end if;
 insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata) values(p_actor_id,'order_cancelled','order',p_order_id,jsonb_build_object('reason',trim(p_reason)));
 return jsonb_build_object('orderId',p_order_id,'status','cancelled','paymentStatus',v_order.payment_status);
end; $$;

create or replace function public.admin_prepare_refund(
 p_order_id uuid,p_amount numeric,p_reason text,p_actor_id uuid,p_idempotency_key text,p_restock boolean default false
) returns jsonb language plpgsql security definer set search_path=public as $$
declare v_order public.orders%rowtype;v_payment public.payments%rowtype;v_existing public.refunds%rowtype;v_reserved numeric(12,2);v_processed numeric(12,2);
begin
 if length(trim(coalesce(p_idempotency_key,'')))<12 then raise exception 'A valid refund request key is required.';end if;
 select * into v_existing from public.refunds where idempotency_key=p_idempotency_key;
 if found then
  select * into v_payment from public.payments where id=v_existing.payment_id;
  return jsonb_build_object('refundId',v_existing.id,'paymentId',v_existing.payment_id,'providerPaymentId',v_payment.provider_payment_id,'providerRefundId',v_existing.provider_refund_id,'amount',v_existing.amount,'status',v_existing.status,'alreadyRequested',true);
 end if;
 select * into v_order from public.orders where id=p_order_id for update;if not found then raise exception 'Order was not found.';end if;
 if v_order.order_status not in ('cancelled','confirmed','processing') then raise exception 'Refund cannot be started for this order status.';end if;
 if p_restock and v_order.order_status<>'cancelled' then raise exception 'Inventory can be restored only for a cancelled, not-yet-shipped order.';end if;
 select * into v_payment from public.payments where order_id=p_order_id and status in ('succeeded','refunded') order by created_at desc limit 1 for update;
 if not found then raise exception 'There is no successfully captured payment to refund.';end if;
 if v_payment.provider_payment_id is null then raise exception 'Razorpay payment reference is missing for this order.';end if;
 if p_amount<=0 then raise exception 'Refund amount must be greater than zero.';end if;
 select coalesce(sum(amount),0) into v_reserved from public.refunds where payment_id=v_payment.id and status in ('pending','processed');
 select coalesce(sum(amount),0) into v_processed from public.refunds where payment_id=v_payment.id and status='processed';
 if round(p_amount,2)>round(v_payment.amount-v_reserved,2) then raise exception 'Refund exceeds the remaining captured amount.';end if;
 if p_restock and round(v_processed+v_reserved+p_amount,2)<>round(v_payment.amount,2) then raise exception 'Inventory restoration is allowed only with the final full refund.';end if;
 insert into public.refunds(payment_id,amount,reason,status,requested_by,restock_requested,idempotency_key)
 values(v_payment.id,round(p_amount,2),trim(p_reason),'pending',p_actor_id,p_restock,p_idempotency_key) returning * into v_existing;
 insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata)
  values(p_actor_id,'refund_requested','refund',v_existing.id,jsonb_build_object('order_id',p_order_id,'amount',v_existing.amount,'reason',trim(p_reason),'restock_requested',p_restock));
 return jsonb_build_object('refundId',v_existing.id,'orderId',p_order_id,'paymentId',v_payment.id,'providerPaymentId',v_payment.provider_payment_id,'amount',v_existing.amount,'status',v_existing.status,'alreadyRequested',false);
end; $$;

create or replace function public.admin_finalize_refund(p_provider_refund_id text,p_status text,p_event_id text default null)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_refund public.refunds%rowtype;v_payment public.payments%rowtype;v_order public.orders%rowtype;v_total numeric(12,2);v_full boolean;v_should_restock boolean;v_item record;
begin
 if p_status not in ('processed','failed','pending') then raise exception 'Unsupported refund status.';end if;
 if p_event_id is not null then
  insert into public.payment_webhook_events(event_id,event_type) values(p_event_id,'refund.'||p_status) on conflict do nothing;
  if not found then return jsonb_build_object('duplicate',true);end if;
 end if;
 select * into v_refund from public.refunds where provider_refund_id=p_provider_refund_id for update;
 if not found then raise exception 'Refund request was not found.';end if;
 select * into v_payment from public.payments where id=v_refund.payment_id for update;
 select * into v_order from public.orders where id=v_payment.order_id for update;
 if p_status='pending' then update public.refunds set status='pending' where id=v_refund.id;return jsonb_build_object('status','pending','orderId',v_order.id);end if;
 if p_status='failed' then
  update public.refunds set status='failed' where id=v_refund.id;
  insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata) values(v_refund.requested_by,'refund_failed','refund',v_refund.id,jsonb_build_object('provider_refund_id',p_provider_refund_id));
  return jsonb_build_object('status','failed','orderId',v_order.id);
 end if;
 update public.refunds set status='processed',processed_at=coalesce(processed_at,now()) where id=v_refund.id;
 select coalesce(sum(amount),0) into v_total from public.refunds where payment_id=v_payment.id and status='processed';
 v_full:=round(v_total,2)>=round(v_payment.amount,2);
 update public.orders set payment_status=case when v_full then 'refunded' else 'partially_refunded' end,refund_reason=coalesce(refund_reason,v_refund.reason),updated_at=now() where id=v_order.id;
 if v_full then update public.payments set status='refunded',updated_at=now() where id=v_payment.id;end if;
 select bool_or(restock_requested) into v_should_restock from public.refunds where payment_id=v_payment.id and status='processed';
 if v_full and coalesce(v_should_restock,false) and not exists(select 1 from public.refunds where payment_id=v_payment.id and restocked) then
  if v_order.order_status<>'cancelled' then raise exception 'Only cancelled, unshipped orders can restore stock.';end if;
  for v_item in select product_id,variant_id,quantity from public.order_items where order_id=v_order.id loop
   if v_item.variant_id is not null then update public.product_variants set stock_quantity=stock_quantity+v_item.quantity,updated_at=now() where id=v_item.variant_id;
   else update public.products set stock_quantity=stock_quantity+v_item.quantity,updated_at=now() where id=v_item.product_id;end if;
   insert into public.inventory_movements(product_id,variant_id,quantity_change,reason,reference_type,reference_id)
   values(v_item.product_id,v_item.variant_id,v_item.quantity,'Stock restored after full refund','refund',v_refund.id);
  end loop;
  update public.refunds set restocked=true where payment_id=v_payment.id and status='processed' and restock_requested;
 end if;
 insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata) values(v_refund.requested_by,'refund_processed','refund',v_refund.id,jsonb_build_object('amount',v_refund.amount,'restocked',v_refund.restocked));
 return jsonb_build_object('status','processed','orderId',v_order.id,'paymentStatus',case when v_full then 'refunded' else 'partially_refunded' end,'restocked',v_should_restock);
end; $$;

create or replace function public.admin_attach_refund(p_refund_id uuid,p_provider_refund_id text,p_provider_status text)
returns jsonb language plpgsql security definer set search_path=public as $$
declare v_status text;
begin
 if p_provider_status not in ('pending','processed','failed') then raise exception 'Unsupported provider refund status.';end if;
 update public.refunds set provider_refund_id=coalesce(provider_refund_id,p_provider_refund_id),status='pending' where id=p_refund_id returning status into v_status;
 if not found then raise exception 'Refund request was not found.';end if;
 return public.admin_finalize_refund(p_provider_refund_id,p_provider_status,null);
end; $$;

create or replace function public.admin_fail_refund(p_refund_id uuid,p_reason text)
returns void language plpgsql security definer set search_path=public as $$
declare v_actor uuid;
begin
 update public.refunds set status='failed',reason=coalesce(nullif(trim(p_reason),''),reason) where id=p_refund_id and provider_refund_id is null returning requested_by into v_actor;
 if found then insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata) values(v_actor,'refund_request_failed','refund',p_refund_id,jsonb_build_object('reason',trim(p_reason)));end if;
end; $$;

revoke all on function public.admin_cancel_order(uuid,text,uuid) from public,anon,authenticated;
revoke all on function public.admin_prepare_refund(uuid,numeric,text,uuid,text,boolean) from public,anon,authenticated;
revoke all on function public.admin_finalize_refund(text,text,text) from public,anon,authenticated;
revoke all on function public.admin_attach_refund(uuid,text,text) from public,anon,authenticated;
revoke all on function public.admin_fail_refund(uuid,text) from public,anon,authenticated;
grant execute on function public.admin_cancel_order(uuid,text,uuid) to service_role;
grant execute on function public.admin_prepare_refund(uuid,numeric,text,uuid,text,boolean) to service_role;
grant execute on function public.admin_finalize_refund(text,text,text) to service_role;
grant execute on function public.admin_attach_refund(uuid,text,text) to service_role;
grant execute on function public.admin_fail_refund(uuid,text) to service_role;

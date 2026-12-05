-- Customer account query indexes and safe address constraints.
create index if not exists orders_customer_history_idx on public.orders(user_id, created_at desc);
create index if not exists order_items_customer_order_idx on public.order_items(order_id, created_at);
create index if not exists order_history_customer_timeline_idx on public.order_status_history(order_id, created_at);
create index if not exists addresses_customer_default_idx on public.addresses(user_id, is_default desc, created_at desc);

-- The existing owner policies remain the access boundary. This constraint protects the
-- account form from accidentally saving non-Indian or malformed PIN codes.
alter table public.addresses
  add constraint addresses_pincode_india_format check (pincode ~ '^[0-9]{6}$') not valid;

-- Existing test data can be cleaned before validating this constraint if needed.

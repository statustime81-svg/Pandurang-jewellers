create table if not exists public.metal_pricing_rates (
  id uuid primary key default gen_random_uuid(),
  metal_type text not null check (metal_type in ('gold', 'silver')),
  purity text not null check (length(trim(purity)) between 1 and 24),
  rate_per_gram numeric(12,2) not null check (rate_per_gram >= 0),
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (metal_type, purity)
);

create table if not exists public.product_price_history (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  metal_type text,
  purity text,
  weight_grams numeric(10,3),
  metal_rate_per_gram numeric(12,2),
  metal_value numeric(14,2) not null,
  making_charge numeric(12,2) not null,
  making_charge_type text not null check (making_charge_type in ('fixed', 'percentage')),
  calculated_price numeric(14,2) not null,
  previous_price numeric(14,2),
  created_at timestamptz not null default now()
);

create index if not exists product_price_history_product_created_idx
  on public.product_price_history(product_id, created_at desc);

alter table public.metal_pricing_rates enable row level security;
alter table public.product_price_history enable row level security;
drop policy if exists "admins manage metal rates" on public.metal_pricing_rates;
create policy "admins manage metal rates" on public.metal_pricing_rates
  for all to authenticated using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and p.is_active)
  ) with check (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and p.is_active)
  );
drop policy if exists "admins read price history" on public.product_price_history;
create policy "admins read price history" on public.product_price_history
  for select to authenticated using (
    exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin' and p.is_active)
  );
comment on table public.metal_pricing_rates is 'Admin-maintained reference rates; updating a rate does not automatically change existing product prices.';
comment on table public.product_price_history is 'Admin audit trail for calculated product prices.';

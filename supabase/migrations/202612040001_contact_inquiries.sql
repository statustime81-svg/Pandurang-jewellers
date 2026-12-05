create table if not exists public.contact_inquiries (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  email text not null,
  phone text,
  topic text not null,
  message text not null,
  status text not null default 'new'
    check (status in ('new', 'in_progress', 'resolved')),
  created_at timestamptz not null default now(),
  constraint contact_inquiries_name_length check (char_length(btrim(customer_name)) between 1 and 120),
  constraint contact_inquiries_email_length check (char_length(btrim(email)) between 3 and 254),
  constraint contact_inquiries_phone_length check (phone is null or char_length(phone) <= 20),
  constraint contact_inquiries_topic_length check (char_length(btrim(topic)) between 1 and 80),
  constraint contact_inquiries_message_length check (char_length(btrim(message)) between 10 and 3000)
);

create index if not exists contact_inquiries_created_at_idx
  on public.contact_inquiries (created_at desc);

create index if not exists contact_inquiries_status_created_at_idx
  on public.contact_inquiries (status, created_at desc);

alter table public.contact_inquiries enable row level security;

grant insert (customer_name, email, phone, topic, message)
  on public.contact_inquiries to anon, authenticated;
grant select, update on public.contact_inquiries to authenticated;

create policy "public_submit_contact_inquiry"
  on public.contact_inquiries
  for insert
  to anon, authenticated
  with check (
    char_length(btrim(customer_name)) between 1 and 120
    and char_length(btrim(email)) between 3 and 254
    and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    and (phone is null or char_length(phone) <= 20)
    and char_length(btrim(topic)) between 1 and 80
    and char_length(btrim(message)) between 10 and 3000
    and status = 'new'
  );

create policy "admins_read_contact_inquiries"
  on public.contact_inquiries
  for select
  to authenticated
  using (public.is_admin());

create policy "admins_update_contact_inquiries"
  on public.contact_inquiries
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

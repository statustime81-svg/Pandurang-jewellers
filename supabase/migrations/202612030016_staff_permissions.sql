create table if not exists public.admin_staff_accounts (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  email text not null unique,
  invited_by uuid references public.profiles(id) on delete set null,
  invited_at timestamptz not null default now()
);

create table if not exists public.admin_staff_permissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  module text not null check (module in ('orders','inventory','products','categories','pricing','reviews','cms','customers','coupons','refunds','media')),
  can_view boolean not null default false,
  can_manage boolean not null default false,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now(),
  unique (user_id, module),
  check (not can_manage or can_view)
);

create index if not exists admin_staff_permissions_user_idx on public.admin_staff_permissions(user_id);
alter table public.admin_staff_accounts enable row level security;
alter table public.admin_staff_permissions enable row level security;

-- Browser-side access is limited to a staff member reading their own permission rows.
drop policy if exists "staff read own module permissions" on public.admin_staff_permissions;
create policy "staff read own module permissions" on public.admin_staff_permissions
  for select to authenticated using (user_id = auth.uid());
drop policy if exists "admins manage staff accounts" on public.admin_staff_accounts;
create policy "admins manage staff accounts" on public.admin_staff_accounts
  for all to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admins manage staff permissions" on public.admin_staff_permissions;
create policy "admins manage staff permissions" on public.admin_staff_permissions
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

create or replace function public.has_admin_module_permission(p_module text, p_action text default 'view')
returns boolean language sql stable security definer set search_path = public as $$
  select case
    when public.is_admin() then true
    when p_action not in ('view','manage') then false
    else exists (
      select 1 from public.profiles p
      join public.admin_staff_permissions a on a.user_id = p.id
      where p.id = auth.uid() and p.role = 'staff' and p.is_active
        and a.module = p_module
        and ((p_action = 'view' and a.can_view) or (p_action = 'manage' and a.can_manage))
    )
  end;
$$;
revoke all on function public.has_admin_module_permission(text,text) from public;
grant execute on function public.has_admin_module_permission(text,text) to authenticated;

-- Row-level security: public catalogue is read-only; customer and admin data is isolated
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.product_images enable row level security;
alter table public.product_variants enable row level security;
alter table public.inventory_movements enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.carts enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.refunds enable row level security;
alter table public.coupons enable row level security;
alter table public.coupon_uses enable row level security;
alter table public.banners enable row level security;
alter table public.testimonials enable row level security;
alter table public.product_reviews enable row level security;
alter table public.content_pages enable row level security;
alter table public.store_settings enable row level security;
alter table public.order_status_history enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles: customers can read their own profile. Only safe profile columns are directly editable.
create policy "profile_read_self_or_admin" on public.profiles
for select to authenticated using (id = auth.uid() or public.is_admin());
create policy "profile_update_self_or_admin" on public.profiles
for update to authenticated using (id = auth.uid() or public.is_admin())
with check (id = auth.uid() or public.is_admin());
revoke update on public.profiles from authenticated;
grant update (full_name, phone) on public.profiles to authenticated;

-- Public catalogue reads and administrator management
create policy "active_categories_public_read" on public.categories
for select to anon, authenticated using (is_active = true);
create policy "categories_admin_manage" on public.categories
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "published_products_public_read" on public.products
for select to anon, authenticated using (status = 'published' and is_active = true);
create policy "products_admin_manage" on public.products
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "product_categories_public_read" on public.product_categories
for select to anon, authenticated using (
  exists (select 1 from public.products p where p.id = product_id and p.status = 'published' and p.is_active)
  and exists (select 1 from public.categories c where c.id = category_id and c.is_active)
);
create policy "product_categories_admin_manage" on public.product_categories
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "product_images_public_read" on public.product_images
for select to anon, authenticated using (
  exists (select 1 from public.products p where p.id = product_id and p.status = 'published' and p.is_active)
);
create policy "product_images_admin_manage" on public.product_images
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "active_variants_public_read" on public.product_variants
for select to anon, authenticated using (
  is_active and exists (select 1 from public.products p where p.id = product_id and p.status = 'published' and p.is_active)
);
create policy "variants_admin_manage" on public.product_variants
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "inventory_admin_only" on public.inventory_movements
for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Customer-owned records
create policy "addresses_owner_manage" on public.addresses
for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "wishlist_owner_manage" on public.wishlist_items
for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "carts_owner_or_admin_read" on public.carts
for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "carts_owner_create" on public.carts
for insert to authenticated with check (user_id = auth.uid());
create policy "carts_owner_update" on public.carts
for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "carts_owner_delete" on public.carts
for delete to authenticated using (user_id = auth.uid());

create policy "cart_items_owner_manage" on public.cart_items
for all to authenticated using (
  exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid())
) with check (
  exists (select 1 from public.carts c where c.id = cart_id and c.user_id = auth.uid())
);

-- Orders are created and changed by trusted backend functions using the service role.
create policy "orders_customer_read" on public.orders
for select to authenticated using (user_id = auth.uid() or public.is_admin());
create policy "order_items_customer_read" on public.order_items
for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);
create policy "payments_customer_read" on public.payments
for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);
create policy "refunds_admin_only" on public.refunds
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "order_history_customer_read" on public.order_status_history
for select to authenticated using (
  exists (select 1 from public.orders o where o.id = order_id and (o.user_id = auth.uid() or public.is_admin()))
);

-- CMS public visibility and administrator controls
create policy "active_scheduled_banners_public_read" on public.banners
for select to anon, authenticated using (
  is_active and (starts_at is null or starts_at <= now()) and (ends_at is null or ends_at >= now())
);
create policy "banners_admin_manage" on public.banners
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "approved_testimonials_public_read" on public.testimonials
for select to anon, authenticated using (approval_status = 'approved');
create policy "testimonials_admin_manage" on public.testimonials
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "approved_reviews_public_read" on public.product_reviews
for select to anon, authenticated using (approval_status = 'approved');
create policy "review_owner_submit" on public.product_reviews
for insert to authenticated with check (user_id = auth.uid() and approval_status = 'pending');
create policy "review_owner_read" on public.product_reviews
for select to authenticated using (user_id = auth.uid());
create policy "reviews_admin_manage" on public.product_reviews
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "published_pages_public_read" on public.content_pages
for select to anon, authenticated using (status = 'published');
create policy "pages_admin_manage" on public.content_pages
for all to authenticated using (public.is_admin()) with check (public.is_admin());

create policy "settings_admin_only" on public.store_settings
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "coupons_admin_only" on public.coupons
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "coupon_uses_admin_only" on public.coupon_uses
for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy "audit_logs_admin_only" on public.audit_logs
for all to authenticated using (public.is_admin()) with check (public.is_admin());

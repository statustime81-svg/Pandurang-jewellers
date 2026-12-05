-- Customer-submitted product reviews stay pending until a store admin approves them.
alter table public.product_reviews
  add column if not exists display_name text not null default 'Customer',
  add column if not exists verified_purchase boolean not null default false,
  add column if not exists moderated_at timestamptz,
  add column if not exists moderated_by uuid references public.profiles(id) on delete set null,
  add column if not exists moderation_note text;

create index if not exists product_reviews_public_idx
  on public.product_reviews(product_id, approval_status, created_at desc);
create index if not exists product_reviews_owner_idx
  on public.product_reviews(user_id, created_at desc);

-- Reviews can only be submitted through the server endpoint, which verifies a delivered paid order.
drop policy if exists "review_owner_submit" on public.product_reviews;
revoke insert, update, delete on public.product_reviews from anon, authenticated;
revoke select on public.product_reviews from public, anon, authenticated;
-- Only non-identifying, storefront-safe fields are selectable. RLS still limits rows to approved or owner-visible records.
grant select (id, product_id, rating, title, content, display_name, verified_purchase, approval_status, created_at)
  on public.product_reviews to authenticated;
grant select (id, product_id, rating, title, content, display_name, verified_purchase, approval_status, created_at)
  on public.product_reviews to anon;

drop policy if exists "approved_reviews_public_read" on public.product_reviews;
create policy "approved_reviews_public_read" on public.product_reviews
  for select to anon, authenticated using (approval_status = 'approved');
drop policy if exists "review_owner_read" on public.product_reviews;
create policy "review_owner_read" on public.product_reviews
  for select to authenticated using (user_id = auth.uid());

create or replace function public.admin_moderate_product_review(
  p_review_id uuid, p_status text, p_note text, p_actor_id uuid
) returns jsonb language plpgsql security definer set search_path = public as $$
declare v_review jsonb;
begin
  if p_status not in ('approved','rejected') then raise exception 'Review status must be approved or rejected.'; end if;
  update public.product_reviews set approval_status=p_status,moderated_at=now(),moderated_by=p_actor_id,moderation_note=nullif(left(trim(coalesce(p_note,'')),300),'')
    where id=p_review_id returning to_jsonb(product_reviews.*) into v_review;
  if v_review is null then raise exception 'Review was not found.'; end if;
  insert into public.audit_logs(actor_id,action,entity_type,entity_id,metadata)
    values(p_actor_id,'product_review_'||p_status,'product_review',p_review_id,jsonb_build_object('note',left(trim(coalesce(p_note,'')),300)));
  return v_review;
end; $$;
revoke all on function public.admin_moderate_product_review(uuid,text,text,uuid) from public,anon,authenticated;
grant execute on function public.admin_moderate_product_review(uuid,text,text,uuid) to service_role;

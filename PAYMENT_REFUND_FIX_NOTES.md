# Payment and refund fixes

## What changed
- The collections page loads published products and categories from Supabase.
- Demo/sample products remain visible as previews but cannot be added to cart or purchased.
- Checkout and the Node API validate product/variant UUIDs before calling the checkout RPC. Old `pj-001` cart entries now show a clear message instead of a PostgreSQL cast error.
- Refund admin profile verification uses the server Supabase client, avoiding an anon/RLS lookup that could incorrectly deny an admin.

## Supabase checks
These are read-only checks. No new function or schema migration is required for these two errors.

```sql
select id, role, is_active
from public.profiles
where id = '65176530-8c11-478d-a8b6-a1bb61f1034b'::uuid;

select id, name, slug, sku, status, is_active
from public.products
where status = 'published' and is_active = true
order by created_at desc
limit 100;
```

The product `id` sent to checkout must be the UUID from `public.products.id`, not a demo label such as `pj-001`. If the profile query does not show `role = 'admin'` and `is_active = true`, correct that existing profile row in Supabase before testing refunds.

Keep your existing local `.env` file and Vercel environment variables. This archive intentionally does not include secrets or local environment files.

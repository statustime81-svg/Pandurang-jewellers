create index if not exists products_public_seo_idx on public.products(status, is_active, slug) where status = 'published' and is_active = true;
create index if not exists categories_public_seo_idx on public.categories(is_active, slug) where is_active = true;
create index if not exists content_pages_public_seo_idx on public.content_pages(status, slug) where status = 'published';

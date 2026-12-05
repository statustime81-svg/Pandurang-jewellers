-- Pandurang Jewellers: TEST catalogue, 5 categories x 5 products.
-- Creates clearly labelled demo records only. Prices, weights, images and stock are placeholders.
-- Run this once in Supabase SQL Editor. Re-running safely updates the PJTEST-* products.
-- Keep Razorpay in TEST mode while using this catalogue.

begin;

insert into public.categories (name, slug, sort_order, description, image_url, is_active)
values
  ('TEST Gold Jewellery', 'test-gold-jewellery', 1, 'Testing catalogue: gold jewellery', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85', true),
  ('TEST Silver Jewellery', 'test-silver-jewellery', 2, 'Testing catalogue: silver jewellery', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', true),
  ('TEST Rings', 'test-rings', 3, 'Testing catalogue: rings', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', true),
  ('TEST Earrings', 'test-earrings', 4, 'Testing catalogue: earrings', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85', true),
  ('TEST Necklaces', 'test-necklaces', 5, 'Testing catalogue: necklaces', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', true)
on conflict (slug) do update set
  name = excluded.name,
  sort_order = excluded.sort_order,
  description = excluded.description,
  image_url = excluded.image_url,
  is_active = true,
  updated_at = now();

with product_seed (
  name, slug, sku, short_description, description, material, metal_type, purity,
  weight_grams, metal_rate_per_gram, making_charge, making_charge_type,
  price, stock_quantity, category_slug, image_url
) as (
  values
  ('TEST · Gold Chain 01', 'pjtest-gold-001', 'PJTEST-GOLD-001', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 1.85, 19992, 250, 'fixed', 2499, 20, 'test-gold-jewellery', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Gold Pendant 02', 'pjtest-gold-002', 'PJTEST-GOLD-002', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.2, 15992, 250, 'fixed', 1999, 20, 'test-gold-jewellery', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Gold Stud Earrings 03', 'pjtest-gold-003', 'PJTEST-GOLD-003', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.55, 14392, 250, 'fixed', 1799, 20, 'test-gold-jewellery', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Gold Bracelet 04', 'pjtest-gold-004', 'PJTEST-GOLD-004', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.9, 26392, 250, 'fixed', 3299, 20, 'test-gold-jewellery', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Gold Nose Pin 05', 'pjtest-gold-005', 'PJTEST-GOLD-005', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 3.25, 7992, 250, 'fixed', 999, 20, 'test-gold-jewellery', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Silver Anklet 01', 'pjtest-silver-001', 'PJTEST-SILVER-001', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '925 Sterling Silver', 'silver', '925', 1.95, 15192, 250, 'fixed', 1899, 20, 'test-silver-jewellery', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Silver Ring 02', 'pjtest-silver-002', 'PJTEST-SILVER-002', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '925 Sterling Silver', 'silver', '925', 2.3, 10392, 250, 'fixed', 1299, 20, 'test-silver-jewellery', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Silver Pendant 03', 'pjtest-silver-003', 'PJTEST-SILVER-003', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '925 Sterling Silver', 'silver', '925', 2.65, 12792, 250, 'fixed', 1599, 20, 'test-silver-jewellery', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Silver Bracelet 04', 'pjtest-silver-004', 'PJTEST-SILVER-004', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '925 Sterling Silver', 'silver', '925', 3.0, 17592, 250, 'fixed', 2199, 20, 'test-silver-jewellery', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Silver Chain 05', 'pjtest-silver-005', 'PJTEST-SILVER-005', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '925 Sterling Silver', 'silver', '925', 3.35, 19192, 250, 'fixed', 2399, 20, 'test-silver-jewellery', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Classic Gold Ring 01', 'pjtest-ring-001', 'PJTEST-RING-001', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.05, 23992, 250, 'fixed', 2999, 20, 'test-rings', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Floral Gold Ring 02', 'pjtest-ring-002', 'PJTEST-RING-002', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.4, 27992, 250, 'fixed', 3499, 20, 'test-rings', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Ruby Style Ring 03', 'pjtest-ring-003', 'PJTEST-RING-003', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.75, 31992, 250, 'fixed', 3999, 20, 'test-rings', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Men''s Band Ring 04', 'pjtest-ring-004', 'PJTEST-RING-004', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 3.1, 22392, 250, 'fixed', 2799, 20, 'test-rings', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Diamond Look Ring 05', 'pjtest-ring-005', 'PJTEST-RING-005', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 3.45, 35992, 250, 'fixed', 4499, 20, 'test-rings', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Jhumka Earrings 01', 'pjtest-earring-001', 'PJTEST-EARRING-001', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.15, 34392, 250, 'fixed', 4299, 20, 'test-earrings', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Hoop Earrings 02', 'pjtest-earring-002', 'PJTEST-EARRING-002', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.5, 20792, 250, 'fixed', 2599, 20, 'test-earrings', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Stud Earrings 03', 'pjtest-earring-003', 'PJTEST-EARRING-003', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.85, 13592, 250, 'fixed', 1699, 20, 'test-earrings', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Drop Earrings 04', 'pjtest-earring-004', 'PJTEST-EARRING-004', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 3.2, 25592, 250, 'fixed', 3199, 20, 'test-earrings', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Temple Earrings 05', 'pjtest-earring-005', 'PJTEST-EARRING-005', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 3.55, 39992, 250, 'fixed', 4999, 20, 'test-earrings', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Layered Necklace 01', 'pjtest-necklace-001', 'PJTEST-NECKLACE-001', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.25, 43992, 250, 'fixed', 5499, 20, 'test-necklaces', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Lakshmi Pendant Necklace 02', 'pjtest-necklace-002', 'PJTEST-NECKLACE-002', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.6, 38392, 250, 'fixed', 4799, 20, 'test-necklaces', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Beaded Necklace 03', 'pjtest-necklace-003', 'PJTEST-NECKLACE-003', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 2.95, 31192, 250, 'fixed', 3899, 20, 'test-necklaces', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Choker Necklace 04', 'pjtest-necklace-004', 'PJTEST-NECKLACE-004', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 3.3, 42392, 250, 'fixed', 5299, 20, 'test-necklaces', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85'),
  ('TEST · Chain Necklace 05', 'pjtest-necklace-005', 'PJTEST-NECKLACE-005', 'Sample item for catalogue and checkout testing.', 'TEST DATA ONLY. Placeholder image, test price and test stock. Replace these details before a real launch.', '22K Yellow Gold', 'gold', '22K', 3.65, 28792, 250, 'fixed', 3599, 20, 'test-necklaces', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85')
)
insert into public.products (
  name, slug, sku, short_description, description, material, metal_type, purity,
  weight_grams, metal_rate_per_gram, making_charge, making_charge_type,
  price, stock_quantity, low_stock_threshold, status, is_active, is_featured,
  is_best_seller, is_new_arrival
)
select name, slug, sku, short_description, description, material, metal_type, purity,
       weight_grams, metal_rate_per_gram, making_charge, making_charge_type,
       price, stock_quantity, 3, 'published', true, false, false, true
from product_seed
on conflict (sku) do update set
  name = excluded.name,
  slug = excluded.slug,
  short_description = excluded.short_description,
  description = excluded.description,
  material = excluded.material,
  metal_type = excluded.metal_type,
  purity = excluded.purity,
  weight_grams = excluded.weight_grams,
  metal_rate_per_gram = excluded.metal_rate_per_gram,
  making_charge = excluded.making_charge,
  making_charge_type = excluded.making_charge_type,
  price = excluded.price,
  sale_price = null,
  stock_quantity = excluded.stock_quantity,
  low_stock_threshold = excluded.low_stock_threshold,
  status = 'published',
  is_active = true,
  is_new_arrival = true,
  updated_at = now();

-- Rebuild only the category/image links belonging to these clearly marked test SKUs.
delete from public.product_categories pc using public.products p
where pc.product_id = p.id and p.sku like 'PJTEST-%';

with product_seed (sku, category_slug, image_url, alt_text) as (
  values
  ('PJTEST-GOLD-001', 'test-gold-jewellery', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Gold Chain'),
  ('PJTEST-GOLD-002', 'test-gold-jewellery', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Gold Pendant'),
  ('PJTEST-GOLD-003', 'test-gold-jewellery', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Gold Stud Earrings'),
  ('PJTEST-GOLD-004', 'test-gold-jewellery', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Gold Bracelet'),
  ('PJTEST-GOLD-005', 'test-gold-jewellery', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Gold Nose Pin'),
  ('PJTEST-SILVER-001', 'test-silver-jewellery', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Silver Anklet'),
  ('PJTEST-SILVER-002', 'test-silver-jewellery', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Silver Ring'),
  ('PJTEST-SILVER-003', 'test-silver-jewellery', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Silver Pendant'),
  ('PJTEST-SILVER-004', 'test-silver-jewellery', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Silver Bracelet'),
  ('PJTEST-SILVER-005', 'test-silver-jewellery', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Silver Chain'),
  ('PJTEST-RING-001', 'test-rings', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Classic Gold Ring'),
  ('PJTEST-RING-002', 'test-rings', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Floral Gold Ring'),
  ('PJTEST-RING-003', 'test-rings', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Ruby Style Ring'),
  ('PJTEST-RING-004', 'test-rings', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Men''s Band Ring'),
  ('PJTEST-RING-005', 'test-rings', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Diamond Look Ring'),
  ('PJTEST-EARRING-001', 'test-earrings', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Jhumka Earrings'),
  ('PJTEST-EARRING-002', 'test-earrings', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Hoop Earrings'),
  ('PJTEST-EARRING-003', 'test-earrings', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Stud Earrings'),
  ('PJTEST-EARRING-004', 'test-earrings', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Drop Earrings'),
  ('PJTEST-EARRING-005', 'test-earrings', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Temple Earrings'),
  ('PJTEST-NECKLACE-001', 'test-necklaces', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Layered Necklace'),
  ('PJTEST-NECKLACE-002', 'test-necklaces', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Lakshmi Pendant Necklace'),
  ('PJTEST-NECKLACE-003', 'test-necklaces', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Beaded Necklace'),
  ('PJTEST-NECKLACE-004', 'test-necklaces', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Choker Necklace'),
  ('PJTEST-NECKLACE-005', 'test-necklaces', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Chain Necklace')
)
insert into public.product_categories (product_id, category_id)
select p.id, c.id
from product_seed seed
join public.products p on p.sku = seed.sku
join public.categories c on c.slug = seed.category_slug;

delete from public.product_images pi using public.products p
where pi.product_id = p.id and p.sku like 'PJTEST-%';

with product_seed (sku, image_url, alt_text) as (
  values
    ('PJTEST-GOLD-001', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Gold Chain'),
    ('PJTEST-GOLD-002', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Gold Pendant'),
    ('PJTEST-GOLD-003', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Gold Stud Earrings'),
    ('PJTEST-GOLD-004', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Gold Bracelet'),
    ('PJTEST-GOLD-005', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Gold Nose Pin'),
    ('PJTEST-SILVER-001', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Silver Anklet'),
    ('PJTEST-SILVER-002', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Silver Ring'),
    ('PJTEST-SILVER-003', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Silver Pendant'),
    ('PJTEST-SILVER-004', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Silver Bracelet'),
    ('PJTEST-SILVER-005', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Silver Chain'),
    ('PJTEST-RING-001', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Classic Gold Ring'),
    ('PJTEST-RING-002', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Floral Gold Ring'),
    ('PJTEST-RING-003', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Ruby Style Ring'),
    ('PJTEST-RING-004', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Men''s Band Ring'),
    ('PJTEST-RING-005', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Diamond Look Ring'),
    ('PJTEST-EARRING-001', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Jhumka Earrings'),
    ('PJTEST-EARRING-002', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Hoop Earrings'),
    ('PJTEST-EARRING-003', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Stud Earrings'),
    ('PJTEST-EARRING-004', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Drop Earrings'),
    ('PJTEST-EARRING-005', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Temple Earrings'),
    ('PJTEST-NECKLACE-001', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Layered Necklace'),
    ('PJTEST-NECKLACE-002', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Lakshmi Pendant Necklace'),
    ('PJTEST-NECKLACE-003', 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Beaded Necklace'),
    ('PJTEST-NECKLACE-004', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Choker Necklace'),
    ('PJTEST-NECKLACE-005', 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85', 'TEST sample image for Chain Necklace')
)
insert into public.product_images (product_id, image_url, alt_text, sort_order, is_primary)
select p.id, seed.image_url, seed.alt_text, 0, true
from product_seed seed
join public.products p on p.sku = seed.sku;

commit;

-- Later, hide the test catalogue while keeping test-order history valid:
-- update public.products set status = 'archived', is_active = false, updated_at = now()
-- where sku like 'PJTEST-%';
-- update public.categories set is_active = false, updated_at = now()
-- where slug like 'test-%';

-- Verify the resulting test catalogue:
-- select c.name as category, count(p.id) as product_count
-- from public.categories c
-- left join public.product_categories pc on pc.category_id = c.id
-- left join public.products p on p.id = pc.product_id and p.sku like 'PJTEST-%'
-- where c.slug like 'test-%'
-- group by c.id, c.name, c.sort_order
-- order by c.sort_order;


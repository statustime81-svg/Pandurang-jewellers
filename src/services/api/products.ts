import { supabase } from "../../lib/supabase/client";
import { demoProducts } from "../../data/demo/products";
import { categories } from "../../features/products/demoData";
import type { Product } from "../../types/product";

function normalizeProduct(row: any): Product {
  const images = [...(row.product_images ?? [])].sort(
    (a: any, b: any) => a.sort_order - b.sort_order,
  );
  const categoryRows = (row.product_categories ?? []).flatMap((link: any) => {
    const value = link.categories;
    return Array.isArray(value) ? value : value ? [value] : [];
  });
  const gallery = images.map((image: any) => image.image_url).filter(Boolean);
  const categorySlugs = categoryRows.map((category: any) => category.slug).filter(Boolean);
  const weightGrams = Number(row.weight_grams ?? 0);

  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku ?? "",
    name: row.name,
    categories: categorySlugs,
    shortDescription: row.short_description ?? "",
    description: row.description ?? "",
    price: Number(row.sale_price ?? row.price ?? 0),
    material: row.material ?? "Gold",
    purity: row.purity ?? "",
    weightGrams,
    weight: `${weightGrams} g`,
    sizeOptions: [],
    inStock: Number(row.stock_quantity ?? 0) > 0,
    categorySlugs,
    image: images.find((image: any) => image.is_primary)?.image_url ?? gallery[0] ?? demoProducts[0].image,
    gallery: gallery.length ? gallery : [demoProducts[0].image],
    isDemo: false,
  };
}

export async function listStorefrontProducts(): Promise<Product[]> {
  if (!supabase) return demoProducts;
  const { data, error } = await supabase
    .from("products")
    .select("id,name,slug,sku,short_description,description,price,sale_price,material,purity,weight_grams,stock_quantity,product_images(image_url,sort_order,is_primary),product_categories(categories(name,slug))")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .limit(300);
  if (error || !data?.length) return demoProducts;
  return data.map(normalizeProduct);
}

export async function getStorefrontProduct(slug: string): Promise<Product | null> {
  const productList = await listStorefrontProducts();
  return productList.find((product) => product.slug === slug) ?? null;
}

export async function listStorefrontCategories() {
  if (!supabase) return categories;
  const { data, error } = await supabase
    .from("categories")
    .select("name,slug,image_url")
    .eq("is_active", true)
    .order("sort_order", { ascending: true })
    .limit(100);
  if (error || !data?.length) return categories;
  return data.map((row) => ({
    name: row.name,
    slug: row.slug,
    image: row.image_url ?? categories.find((category) => category.slug === row.slug)?.image ?? categories[0].image,
  }));
}

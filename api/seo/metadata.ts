import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { serverSupabase } from "../../server/lib/supabaseAdmin.js";
import { jsonResponse } from "../../server/lib/requireAdmin.js";
import { getPublicSiteUrl, validPublicSlug } from "../../server/lib/seo.js";

const staticMetadata: Record<string, { title: string; description: string }> = {
  "/": { title: "PANDURANG Jewellers | Fine Jewellery", description: "Discover thoughtfully crafted gold, diamond, and silver jewellery from PANDURANG Jewellers." },
  "/collections": { title: "Jewellery Collections | PANDURANG Jewellers", description: "Explore gold, diamond, and silver jewellery collections by PANDURANG Jewellers." },
  "/about": { title: "Our Story | PANDURANG Jewellers", description: "Learn about the craftsmanship and values behind PANDURANG Jewellers." },
  "/contact": { title: "Contact | PANDURANG Jewellers", description: "Contact PANDURANG Jewellers for product and store enquiries." },
  "/faq": { title: "Frequently Asked Questions | PANDURANG Jewellers", description: "Find answers to common shopping, jewellery, delivery, and order questions." },
};
async function fetchHandler(request: Request) {
    if (request.method !== "GET") return jsonResponse({ error: "Method not allowed." }, 405);
    const url = new URL(request.url), pathname = url.searchParams.get("path") ?? "/";
    if (!pathname.startsWith("/") || pathname.startsWith("//") || pathname.includes("..")) return jsonResponse({ error: "Invalid public page path." }, 400);
    const base = getPublicSiteUrl();
    let result: Record<string, unknown> = { ...(staticMetadata[pathname] ?? { title: "PANDURANG Jewellers", description: "Explore fine jewellery from PANDURANG Jewellers." }), canonical: base + pathname, noindex: false };
    if (["/admin", "/staff", "/account", "/auth", "/cart", "/checkout"].some(prefix => pathname === prefix || pathname.startsWith(prefix + "/"))) return jsonResponse({ data: { title: "PANDURANG Jewellers", description: "", canonical: base + pathname, noindex: true } });
    if (serverSupabase) {
      const productMatch = pathname.match(/^\/product\/([^/]+)$/);
      const categoryMatch = pathname.match(/^\/collections\/([^/]+)$/);
      if (productMatch || categoryMatch) {
        const slug = decodeURIComponent((productMatch ?? categoryMatch)![1]);
        if (!validPublicSlug(slug)) return jsonResponse({ data: { ...result, noindex: true } });
        if (productMatch) {
          const { data: product } = await serverSupabase.from("products").select("name,slug,sku,short_description,description,price,sale_price,material,purity,stock_quantity,updated_at,product_images(image_url,is_primary,sort_order)").eq("slug", slug).eq("status", "published").eq("is_active", true).maybeSingle();
          if (product) {
            const image = [...(product.product_images ?? [])].sort((a: any,b: any)=>Number(a.sort_order)-Number(b.sort_order)).find((row:any)=>row.is_primary)?.image_url ?? product.product_images?.[0]?.image_url ?? null;
            result = { title: `${product.name} | PANDURANG Jewellers`, description: String(product.short_description || product.description || `${product.name} by PANDURANG Jewellers.`).replace(/\s+/g," ").slice(0, 300), canonical: `${base}/product/${product.slug}`, noindex: false,
              product: { name: product.name, sku: product.sku, description: String(product.short_description || product.description || "").replace(/\s+/g," ").slice(0,5000), price: Number(product.sale_price ?? product.price), image, inStock: Number(product.stock_quantity ?? 0)>0, url: `${base}/product/${product.slug}` } };
          } else result = { ...result, noindex: true };
        } else {
          const { data: category } = await serverSupabase.from("categories").select("name,slug,description,updated_at").eq("slug", slug).eq("is_active", true).maybeSingle();
          if (category) result = { title: `${category.name} Jewellery | PANDURANG Jewellers`, description: String(category.description || `Explore ${category.name} jewellery from PANDURANG Jewellers.`).replace(/\s+/g," ").slice(0,300), canonical: `${base}/collections/${category.slug}`, noindex: false };
          else result = { ...result, noindex: true };
        }
      }
      const { data: defaults } = await serverSupabase.from("store_settings").select("value").eq("key", "seo_defaults").maybeSingle();
      const seo = defaults?.value as Record<string, unknown> | undefined;
      if (seo && pathname === "/" && typeof seo.title === "string") result.title = seo.title;
      if (seo && pathname === "/" && typeof seo.description === "string") result.description = seo.description;
    }
    return jsonResponse({ data: result });
}

export default adaptFetchHandler(fetchHandler);

import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { serverSupabase } from "../../server/lib/supabaseAdmin.js";
import { getPublicSiteUrl, validPublicSlug, xmlEscape } from "../../server/lib/seo.js";

const staticRoutes = ["/", "/collections", "/about", "/contact", "/faq", "/shipping", "/returns", "/privacy", "/terms"];
function xmlResponse(xml: string, status = 200) { return new Response(xml, { status, headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }); }
function entry(url: string, lastmod?: string | null) { return `<url><loc>${xmlEscape(url)}</loc>${lastmod ? `<lastmod>${new Date(lastmod).toISOString().slice(0,10)}</lastmod>` : ""}</url>`; }
async function fetchHandler(request: Request) {
    if (request.method !== "GET") return xmlResponse("<error>Method not allowed</error>", 405);
    const base = getPublicSiteUrl();
    const urls = new Set(staticRoutes.map(route => entry(base + route)));
    if (serverSupabase) {
      const [products, categories] = await Promise.all([
        serverSupabase.from("products").select("slug,updated_at").eq("status", "published").eq("is_active", true).limit(5000),
        serverSupabase.from("categories").select("slug,updated_at").eq("is_active", true).limit(2000),
      ]);
      if (products.error || categories.error) return xmlResponse("<error>Sitemap data is temporarily unavailable.</error>", 503);
      for (const row of products.data ?? []) if (validPublicSlug(row.slug)) urls.add(entry(`${base}/product/${encodeURIComponent(row.slug)}`, row.updated_at));
      for (const row of categories.data ?? []) if (validPublicSlug(row.slug)) urls.add(entry(`${base}/collections/${encodeURIComponent(row.slug)}`, row.updated_at));
    }
    const xml = `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${[...urls].join("")}</urlset>`;
    return xmlResponse(xml);
}

export default adaptFetchHandler(fetchHandler);

import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { getPublicSiteUrl } from "../../server/lib/seo.js";
async function fetchHandler(request: Request) {
    if (request.method !== "GET") return new Response("Method not allowed", { status: 405, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    const body = ["User-agent: *", "Allow: /", "Disallow: /admin", "Disallow: /staff", "Disallow: /account", "Disallow: /auth", "Disallow: /cart", "Disallow: /checkout", "Disallow: /api/", `Sitemap: ${getPublicSiteUrl()}/sitemap.xml`, ""].join("\n");
    return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, s-maxage=3600" } });
}

export default adaptFetchHandler(fetchHandler);

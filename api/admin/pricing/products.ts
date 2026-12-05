import { adaptFetchHandler } from "../../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../../server/lib/requireAdmin.js";

async function fetchHandler(request: Request) {
    if (request.method !== "GET") return jsonResponse({ error: "Method not allowed." }, 405);
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;
    const url = new URL(request.url);
    const search = url.searchParams.get("search")?.trim() ?? "";
    let query = auth.client.from("products").select("id,name,sku,metal_type,purity,weight_grams,metal_rate_per_gram,making_charge,making_charge_type,price,sale_price,status").order("name").limit(250);
    if (search) query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`);
    const { data, error } = await query;
    if (error) return jsonResponse({ error: error.message }, 500);
    return jsonResponse({ data: data ?? [] });
}

export default adaptFetchHandler(fetchHandler);

import { adaptFetchHandler } from "../../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../../server/lib/requireAdmin.js";

async function fetchHandler(request: Request) {
    if (request.method !== "GET") return jsonResponse({ error: "Method not allowed." }, 405);
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;
    const productId = new URL(request.url).searchParams.get("productId") ?? "";
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(productId)) return jsonResponse({ error: "A valid product ID is required." }, 400);
    const { data, error } = await auth.client.from("product_price_history").select("id,product_id,actor_id,metal_type,purity,weight_grams,metal_rate_per_gram,metal_value,making_charge,making_charge_type,calculated_price,previous_price,created_at").eq("product_id", productId).order("created_at", { ascending: false }).limit(20);
    if (error) return jsonResponse({ error: error.message }, 500);
    return jsonResponse({ data: data ?? [] });
}

export default adaptFetchHandler(fetchHandler);

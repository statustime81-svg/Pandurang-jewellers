import { adaptFetchHandler } from "../../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../../server/lib/requireAdmin.js";
import { normalizePurity } from "../../../server/lib/pricingValidation.js";

async function fetchHandler(request: Request) {
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;
    if (request.method === "GET") {
      const { data, error } = await auth.client.from("metal_pricing_rates").select("id,metal_type,purity,rate_per_gram,updated_at").order("metal_type").order("purity");
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ data: data ?? [] });
    }
    if (request.method !== "POST" && request.method !== "PUT") return jsonResponse({ error: "Method not allowed." }, 405);
    let body: Record<string, unknown>;
    try { body = await request.json() as Record<string, unknown>; } catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }
    const metalType = body.metal_type;
    const purity = normalizePurity(body.purity);
    const rate = Number(body.rate_per_gram);
    if (metalType !== "gold" && metalType !== "silver") return jsonResponse({ error: "Metal type must be gold or silver." }, 400);
    if (!purity || purity.length > 24) return jsonResponse({ error: "Enter a valid purity label, such as 22K, 18K, or 925." }, 400);
    if (!Number.isFinite(rate) || rate < 0) return jsonResponse({ error: "Rate per gram must be a non-negative number." }, 400);
    const { data, error } = await auth.client.from("metal_pricing_rates").upsert({ metal_type: metalType, purity, rate_per_gram: rate, updated_by: auth.userId, updated_at: new Date().toISOString() }, { onConflict: "metal_type,purity" }).select("id,metal_type,purity,rate_per_gram,updated_at").single();
    if (error) return jsonResponse({ error: error.message }, 400);
    await auth.client.from("audit_logs").insert({ actor_id: auth.userId, action: "metal_rate.updated", entity_type: "metal_pricing_rate", entity_id: data.id });
    return jsonResponse({ data });
}

export default adaptFetchHandler(fetchHandler);

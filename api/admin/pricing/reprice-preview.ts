import { adaptFetchHandler } from "../../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../../server/lib/requireAdmin.js";
import { calculateJewelleryPrice } from "../../../server/lib/pricingMath.js";

async function fetchHandler(request: Request) {
    if (request.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;
    let body: { metal_type?: unknown; purity?: unknown; rate_per_gram?: unknown };
    try { body = await request.json() as typeof body; } catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }
    const rate = Number(body.rate_per_gram);
    if (!new Set(["gold", "silver"]).has(String(body.metal_type)) || typeof body.purity !== "string" || !Number.isFinite(rate) || rate < 0) return jsonResponse({ error: "Rate preview inputs are invalid." }, 400);
    const { data, error } = await auth.client.from("products").select("id,name,sku,metal_type,purity,weight_grams,making_charge,making_charge_type,price").eq("metal_type", body.metal_type).ilike("purity", body.purity.trim()).limit(250);
    if (error) return jsonResponse({ error: error.message }, 500);
    const preview = (data ?? []).map((row: any) => {
      const result = calculateJewelleryPrice({ weightGrams: Number(row.weight_grams ?? 0), ratePerGram: rate, makingCharge: Number(row.making_charge ?? 0), makingChargeType: row.making_charge_type === "percentage" ? "percentage" : "fixed" });
      return { id: row.id, name: row.name, sku: row.sku, oldPrice: Number(row.price), ...result };
    });
    return jsonResponse({ data: preview, count: preview.length, note: "Preview only. Existing prices will not change unless an admin saves a product price." });
}

export default adaptFetchHandler(fetchHandler);

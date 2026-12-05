import { adaptFetchHandler } from "../../../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../../../server/lib/requireAdmin.js";
import { calculateJewelleryPrice } from "../../../../server/lib/pricingMath.js";
import { parsePricingInput } from "../../../../server/lib/pricingValidation.js";

async function fetchHandler(request: Request) {
    if (request.method !== "PATCH") return jsonResponse({ error: "Method not allowed." }, 405);
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;
    const id = new URL(request.url).pathname.split("/").filter(Boolean).at(-1) ?? "";
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) return jsonResponse({ error: "Invalid product ID." }, 400);
    let body: Record<string, unknown>;
    try { body = await request.json() as Record<string, unknown>; } catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }
    if (!new Set(["gold", "silver", "diamond", "other"]).has(String(body.metal_type))) return jsonResponse({ error: "Choose a valid metal type." }, 400);
    const parsed = parsePricingInput(body);
    if (typeof parsed === "string") return jsonResponse({ error: parsed }, 400);
    const breakdown = calculateJewelleryPrice(parsed);
    const price = body.apply_calculated_price === true ? breakdown.calculatedPrice : Number(body.price);
    if (!Number.isFinite(price) || price < 0) return jsonResponse({ error: "Apply the calculated amount or enter a valid final price." }, 400);
    const salePrice = body.sale_price === "" || body.sale_price == null ? null : Number(body.sale_price);
    if (salePrice !== null && (!Number.isFinite(salePrice) || salePrice < 0 || salePrice > price)) return jsonResponse({ error: "Sale price must be between zero and the final price." }, 400);
    const { data: existing, error: readError } = await auth.client.from("products").select("id,price").eq("id", id).maybeSingle();
    if (readError) return jsonResponse({ error: readError.message }, 500);
    if (!existing) return jsonResponse({ error: "Product not found." }, 404);
    const update = { metal_type: body.metal_type, purity: String(body.purity ?? "").trim() || null, weight_grams: parsed.weightGrams, metal_rate_per_gram: parsed.ratePerGram, making_charge: parsed.makingCharge, making_charge_type: parsed.makingChargeType, price, sale_price: salePrice };
    const { error } = await auth.client.from("products").update(update).eq("id", id);
    if (error) return jsonResponse({ error: error.message }, 400);
    const { error: historyError } = await auth.client.from("product_price_history").insert({ product_id: id, actor_id: auth.userId, metal_type: body.metal_type, purity: update.purity, weight_grams: parsed.weightGrams, metal_rate_per_gram: parsed.ratePerGram, metal_value: breakdown.metalValue, making_charge: parsed.makingCharge, making_charge_type: parsed.makingChargeType, calculated_price: breakdown.calculatedPrice, previous_price: existing.price });
    if (historyError) return jsonResponse({ error: "Price was saved, but its audit history could not be written: " + historyError.message }, 500);
    await auth.client.from("audit_logs").insert({ actor_id: auth.userId, action: "product.price_calculated", entity_type: "product", entity_id: id });
    return jsonResponse({ data: { id, price, ...breakdown, appliedCalculatedPrice: body.apply_calculated_price === true } });
}

export default adaptFetchHandler(fetchHandler);

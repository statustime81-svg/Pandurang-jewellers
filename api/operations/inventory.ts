import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { jsonResponse } from "../../server/lib/requireAdmin.js";
import { requireStaffPermission } from "../../server/lib/staffPermissions.js";
import { parseInventoryAdjustment } from "../../server/lib/operationsValidation.js";

async function fetchHandler(request: Request) {
    const auth = await requireStaffPermission(request, "inventory", request.method === "POST" ? "manage" : "view");
    if ("response" in auth) return auth.response;
    if (request.method === "GET") {
      const [products, variants] = await Promise.all([
        auth.client.from("products").select("id,name,sku,stock_quantity,low_stock_threshold,status").order("name").limit(500),
        auth.client.from("product_variants").select("id,product_id,name,sku,stock_quantity,is_active").eq("is_active", true).order("name").limit(1000),
      ]);
      if (products.error || variants.error) return jsonResponse({ error: products.error?.message ?? variants.error?.message }, 500);
      const productRows = products.data ?? [], variantRows = variants.data ?? [];
      return jsonResponse({ data: [...productRows.map((product: any) => ({ ...product, variant_id: null, variant_name: null })), ...variantRows.map((variant: any) => { const parent = productRows.find((product: any) => product.id === variant.product_id); return { id: variant.product_id, name: parent?.name ?? "Product", sku: variant.sku ?? parent?.sku ?? "", stock_quantity: variant.stock_quantity, low_stock_threshold: parent?.low_stock_threshold ?? 0, status: parent?.status ?? "draft", variant_id: variant.id, variant_name: variant.name }; })] });
    }
    if (request.method === "POST") {
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }
      const input = parseInventoryAdjustment(body);
      if ("error" in input) return jsonResponse({ error: input.error }, 400);
      const { data, error } = await auth.client.rpc("admin_adjust_inventory", {
        p_product_id: input.productId, p_variant_id: input.variantId,
        p_quantity_change: input.quantityChange, p_reason: input.reason, p_actor_id: auth.userId,
      });
      if (error) return jsonResponse({ error: error.message }, 400);
      return jsonResponse({ data });
    }
    return jsonResponse({ error: "Method not allowed." }, 405);
}

export default adaptFetchHandler(fetchHandler);

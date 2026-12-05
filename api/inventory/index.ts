import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../server/lib/requireAdmin.js";

async function fetchHandler(request: Request) {
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;

    if (request.method === "GET") {
      const [products, variants] = await Promise.all([
        auth.client.from("products").select("id, name, sku, stock_quantity, low_stock_threshold, status").order("name").limit(500),
        auth.client.from("product_variants").select("id, product_id, name, sku, stock_quantity, is_active").eq("is_active", true).order("name").limit(1000),
      ]);
      if (products.error || variants.error) return jsonResponse({ error: products.error?.message ?? variants.error?.message }, 500);
      const productRows = products.data ?? [];
      const variantRows = variants.data ?? [];
      return jsonResponse({
        data: [
          ...productRows.map((product) => ({ ...product, variant_id: null, variant_name: null })),
          ...variantRows.map((variant) => {
            const parent = productRows.find((product) => product.id === variant.product_id);
            return {
              id: variant.product_id,
              name: parent?.name ?? "Product",
              sku: variant.sku ?? parent?.sku ?? "",
              stock_quantity: variant.stock_quantity,
              low_stock_threshold: parent?.low_stock_threshold ?? 0,
              status: parent?.status ?? "draft",
              variant_id: variant.id,
              variant_name: variant.name,
            };
          }),
        ],
      });
    }

    if (request.method === "POST") {
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; }
      catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }

      const productId = typeof body.productId === "string" ? body.productId : "";
      const variantId = typeof body.variantId === "string" && body.variantId ? body.variantId : null;
      const quantityChange = Number(body.quantityChange);
      const reason = typeof body.reason === "string" ? body.reason.trim() : "";

      if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(productId)) return jsonResponse({ error: "Select a valid product." }, 400);
      if (variantId && !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(variantId)) return jsonResponse({ error: "Select a valid product variant." }, 400);
      if (!Number.isInteger(quantityChange) || quantityChange === 0) return jsonResponse({ error: "Enter a non-zero whole-number stock change." }, 400);
      if (reason.length < 3 || reason.length > 500) return jsonResponse({ error: "Enter an adjustment reason between 3 and 500 characters." }, 400);

      const { data, error } = await auth.client.rpc("admin_adjust_inventory", {
        p_product_id: productId,
        p_variant_id: variantId,
        p_quantity_change: quantityChange,
        p_reason: reason,
        p_actor_id: auth.userId,
      });
      if (error) return jsonResponse({ error: error.message }, 400);
      return jsonResponse({ data });
    }

    return jsonResponse({ error: "Method not allowed." }, 405);
}

export default adaptFetchHandler(fetchHandler);

import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../server/lib/requireAdmin.js";

const allowedStatus = new Set(["draft", "published", "archived"]);
const allowedMetal = new Set(["gold", "silver", "diamond", "other"]);
const editableFields = [
  "name", "sku", "slug", "short_description", "description", "material",
  "metal_type", "purity", "weight_grams", "metal_rate_per_gram",
  "making_charge", "making_charge_type", "price", "sale_price",
  "stock_quantity", "low_stock_threshold", "status", "is_active",
  "is_featured", "is_best_seller", "is_new_arrival", "seo_title", "seo_description",
];

function validSlug(value: unknown) {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

async function fetchHandler(request: Request) {
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;

    const id = new URL(request.url).pathname.split("/").filter(Boolean).at(-1) ?? "";
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) return jsonResponse({ error: "Invalid product ID." }, 400);

    if (request.method === "PATCH") {
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; }
      catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }

      const update: Record<string, unknown> = {};
      for (const field of editableFields) if (field in body) update[field] = body[field];
      if ("name" in update && (typeof update.name !== "string" || !String(update.name).trim())) return jsonResponse({ error: "Product name is required." }, 400);
      if ("sku" in update && (typeof update.sku !== "string" || !String(update.sku).trim())) return jsonResponse({ error: "SKU is required." }, 400);
      if ("slug" in update && !validSlug(update.slug)) return jsonResponse({ error: "Slug must contain lowercase letters, numbers, and hyphens." }, 400);
      if ("status" in update && !allowedStatus.has(String(update.status))) return jsonResponse({ error: "Invalid product status." }, 400);
      if ("metal_type" in update && update.metal_type && !allowedMetal.has(String(update.metal_type))) return jsonResponse({ error: "Invalid metal type." }, 400);
      if ("price" in update && (!Number.isFinite(Number(update.price)) || Number(update.price) < 0)) return jsonResponse({ error: "Final price is invalid." }, 400);
      if ("sale_price" in update && update.sale_price !== null && Number(update.sale_price) > Number(update.price ?? 0)) return jsonResponse({ error: "Sale price cannot be higher than final price." }, 400);
      if (!Object.keys(update).length && !("category_ids" in body) && !("primary_image_url" in body)) return jsonResponse({ error: "No editable fields were supplied." }, 400);

      const { data: existing, error: readError } = await auth.client.from("products").select("id, name").eq("id", id).maybeSingle();
      if (readError) return jsonResponse({ error: readError.message }, 500);
      if (!existing) return jsonResponse({ error: "Product not found." }, 404);

      if (Object.keys(update).length) {
        const { error } = await auth.client.from("products").update(update).eq("id", id);
        if (error) return jsonResponse({ error: error.message }, 400);
      }

      if ("category_ids" in body) {
        if (!Array.isArray(body.category_ids) || body.category_ids.some((value) => typeof value !== "string")) return jsonResponse({ error: "Category selection is invalid." }, 400);
        const categoryIds = [...new Set(body.category_ids as string[])];
        if (categoryIds.length) {
          const { data: validCategories, error } = await auth.client.from("categories").select("id").in("id", categoryIds);
          if (error) return jsonResponse({ error: error.message }, 400);
          if ((validCategories ?? []).length !== categoryIds.length) return jsonResponse({ error: "One or more selected categories do not exist." }, 400);
        }
        const { error: deleteError } = await auth.client.from("product_categories").delete().eq("product_id", id);
        if (deleteError) return jsonResponse({ error: deleteError.message }, 400);
        if (categoryIds.length) {
          const { error: insertError } = await auth.client.from("product_categories").insert(categoryIds.map((categoryId) => ({ product_id: id, category_id: categoryId })));
          if (insertError) return jsonResponse({ error: insertError.message }, 400);
        }
      }

      if ("primary_image_url" in body) {
        const imageUrl = body.primary_image_url;
        if (imageUrl !== "" && (typeof imageUrl !== "string" || !/^https?:\/\//i.test(imageUrl))) return jsonResponse({ error: "Image URL must use HTTP or HTTPS." }, 400);
        if (imageUrl) {
          const { error: unsetError } = await auth.client.from("product_images").update({ is_primary: false }).eq("product_id", id);
          if (unsetError) return jsonResponse({ error: unsetError.message }, 400);
          const { error: imageError } = await auth.client.from("product_images").insert({ product_id: id, image_url: imageUrl, alt_text: String(body.name ?? existing.name), is_primary: true, sort_order: 0 });
          if (imageError) return jsonResponse({ error: imageError.message }, 400);
        }
      }

      await auth.client.from("audit_logs").insert({ actor_id: auth.userId, action: "product.updated", entity_type: "product", entity_id: id });
      return jsonResponse({ data: { id } });
    }

    if (request.method === "DELETE") {
      const { data, error } = await auth.client.from("products").delete().eq("id", id).select("id").maybeSingle();
      if (error) return jsonResponse({ error: error.message }, 400);
      if (!data) return jsonResponse({ error: "Product not found." }, 404);
      await auth.client.from("audit_logs").insert({ actor_id: auth.userId, action: "product.deleted", entity_type: "product", entity_id: id });
      return jsonResponse({ data: { id } });
    }

    return jsonResponse({ error: "Method not allowed." }, 405);
}

export default adaptFetchHandler(fetchHandler);

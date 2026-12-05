import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../server/lib/requireAdmin.js";

const allowedStatus = new Set(["draft", "published", "archived"]);
const allowedMetal = new Set(["gold", "silver", "diamond", "other"]);

function validSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function validImageUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function numberOrNull(value: unknown) {
  if (value === "" || value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : NaN;
}

function validateProduct(body: Record<string, unknown>) {
  if (typeof body.name !== "string" || !body.name.trim()) return "Product name is required.";
  if (typeof body.sku !== "string" || !body.sku.trim()) return "SKU is required.";
  if (!validSlug(body.slug)) return "Slug must contain lowercase letters, numbers, and hyphens.";
  const price = numberOrNull(body.price);
  if (price === null || Number.isNaN(price)) return "Final product price must be a valid non-negative amount.";
  if (body.sale_price !== null && body.sale_price !== "" && Number(body.sale_price) > price) return "Sale price cannot be higher than the final price.";
  if (body.status !== undefined && !allowedStatus.has(String(body.status))) return "Invalid product status.";
  if (body.metal_type && !allowedMetal.has(String(body.metal_type))) return "Invalid metal type.";
  if (body.primary_image_url && !validImageUrl(body.primary_image_url)) return "Image URL must be a valid HTTP or HTTPS URL.";
  if (body.category_ids !== undefined && (!Array.isArray(body.category_ids) || body.category_ids.some((id) => typeof id !== "string"))) return "Category selection is invalid.";
  return null;
}

function productRow(body: Record<string, unknown>, actorId: string) {
  const nullableNumber = (key: string) => {
    const value = numberOrNull(body[key]);
    return value === null || Number.isNaN(value) ? null : value;
  };
  return {
    name: String(body.name).trim(),
    sku: String(body.sku).trim(),
    slug: String(body.slug),
    short_description: typeof body.short_description === "string" ? body.short_description.trim() : null,
    description: typeof body.description === "string" ? body.description.trim() : null,
    material: typeof body.material === "string" ? body.material.trim() : null,
    metal_type: body.metal_type ? String(body.metal_type) : null,
    purity: typeof body.purity === "string" ? body.purity.trim() : null,
    weight_grams: nullableNumber("weight_grams"),
    metal_rate_per_gram: nullableNumber("metal_rate_per_gram"),
    making_charge: nullableNumber("making_charge"),
    making_charge_type: body.making_charge_type === "percentage" ? "percentage" : "fixed",
    price: Number(body.price),
    sale_price: nullableNumber("sale_price"),
    stock_quantity: Math.max(0, Math.floor(Number(body.stock_quantity) || 0)),
    low_stock_threshold: Math.max(0, Math.floor(Number(body.low_stock_threshold) || 0)),
    status: String(body.status ?? "draft"),
    is_active: body.is_active !== false,
    is_featured: body.is_featured === true,
    is_best_seller: body.is_best_seller === true,
    is_new_arrival: body.is_new_arrival === true,
    seo_title: typeof body.seo_title === "string" ? body.seo_title.trim() : null,
    seo_description: typeof body.seo_description === "string" ? body.seo_description.trim() : null,
    created_by: actorId,
  };
}

async function fetchHandler(request: Request) {
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;

    if (request.method === "GET") {
      const url = new URL(request.url);
      const search = url.searchParams.get("search")?.trim() ?? "";
      const status = url.searchParams.get("status") ?? "all";
      let query = auth.client
        .from("products")
        .select("id, name, sku, slug, short_description, description, material, metal_type, purity, weight_grams, metal_rate_per_gram, making_charge, making_charge_type, price, sale_price, stock_quantity, low_stock_threshold, status, is_active, is_featured, is_best_seller, is_new_arrival, seo_title, seo_description, created_at, product_categories(category_id), product_images(image_url, is_primary, sort_order)")
        .order("created_at", { ascending: false })
        .limit(200);
      if (search) query = query.ilike("name", "%" + search + "%");
      if (status !== "all") {
        if (!allowedStatus.has(status)) return jsonResponse({ error: "Invalid product status filter." }, 400);
        query = query.eq("status", status);
      }
      const { data, error } = await query;
      if (error) return jsonResponse({ error: error.message }, 500);
      const rows = (data ?? []).map((row: any) => ({
        ...row,
        category_ids: (row.product_categories ?? []).map((item: { category_id: string }) => item.category_id),
        primary_image_url: (row.product_images ?? []).find((image: { is_primary: boolean }) => image.is_primary)?.image_url
          ?? (row.product_images ?? []).sort((a: { sort_order: number }, b: { sort_order: number }) => a.sort_order - b.sort_order)[0]?.image_url
          ?? "",
      }));
      return jsonResponse({ data: rows });
    }

    if (request.method === "POST") {
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; }
      catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }

      const validationError = validateProduct(body);
      if (validationError) return jsonResponse({ error: validationError }, 400);

      const { data: product, error } = await auth.client
        .from("products")
        .insert(productRow(body, auth.userId))
        .select("id")
        .single();
      if (error || !product) return jsonResponse({ error: error?.message ?? "Product could not be created." }, 400);

      const categoryIds = Array.isArray(body.category_ids) ? [...new Set(body.category_ids as string[])] : [];
      if (categoryIds.length) {
        const { error: categoryError } = await auth.client.from("product_categories").insert(
          categoryIds.map((categoryId) => ({ product_id: product.id, category_id: categoryId })),
        );
        if (categoryError) {
          await auth.client.from("products").delete().eq("id", product.id);
          return jsonResponse({ error: "Product category assignment failed: " + categoryError.message }, 400);
        }
      }

      if (body.primary_image_url) {
        const { error: imageError } = await auth.client.from("product_images").insert({
          product_id: product.id,
          image_url: body.primary_image_url,
          alt_text: String(body.name),
          is_primary: true,
          sort_order: 0,
        });
        if (imageError) {
          await auth.client.from("products").delete().eq("id", product.id);
          return jsonResponse({ error: "Product image could not be saved: " + imageError.message }, 400);
        }
      }

      await auth.client.from("audit_logs").insert({
        actor_id: auth.userId,
        action: "product.created",
        entity_type: "product",
        entity_id: product.id,
      });
      return jsonResponse({ data: product }, 201);
    }

    return jsonResponse({ error: "Method not allowed." }, 405);
}

export default adaptFetchHandler(fetchHandler);

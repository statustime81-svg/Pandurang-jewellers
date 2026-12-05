import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../server/lib/requireAdmin.js";

const fields = ["name", "slug", "description", "image_url", "parent_id", "sort_order", "seo_title", "seo_description", "is_active"];

async function fetchHandler(request: Request) {
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;

    const id = new URL(request.url).pathname.split("/").filter(Boolean).at(-1) ?? "";
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) return jsonResponse({ error: "Invalid category ID." }, 400);

    if (request.method === "PATCH") {
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; }
      catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }

      const update: Record<string, unknown> = {};
      for (const field of fields) if (field in body) update[field] = body[field];
      if ("name" in update && (typeof update.name !== "string" || !String(update.name).trim())) return jsonResponse({ error: "Category name is required." }, 400);
      if ("slug" in update && (typeof update.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(update.slug))) return jsonResponse({ error: "Slug must contain lowercase letters, numbers, and hyphens." }, 400);
      if ("image_url" in update && update.image_url && (typeof update.image_url !== "string" || !/^https?:\/\//i.test(update.image_url))) return jsonResponse({ error: "Image URL must use HTTP or HTTPS." }, 400);
      if (update.parent_id === id) return jsonResponse({ error: "A category cannot be its own parent." }, 400);
      if (!Object.keys(update).length) return jsonResponse({ error: "No editable fields were supplied." }, 400);

      const { error } = await auth.client.from("categories").update(update).eq("id", id);
      if (error) return jsonResponse({ error: error.message }, 400);
      await auth.client.from("audit_logs").insert({ actor_id: auth.userId, action: "category.updated", entity_type: "category", entity_id: id });
      return jsonResponse({ data: { id } });
    }

    if (request.method === "DELETE") {
      const [children, productLinks] = await Promise.all([
        auth.client.from("categories").select("id", { count: "exact", head: true }).eq("parent_id", id),
        auth.client.from("product_categories").select("product_id", { count: "exact", head: true }).eq("category_id", id),
      ]);
      if (children.error || productLinks.error) return jsonResponse({ error: children.error?.message ?? productLinks.error?.message }, 500);
      if ((children.count ?? 0) > 0 || (productLinks.count ?? 0) > 0) {
        return jsonResponse({ error: "This category has child categories or linked products. Remove those links before deleting it." }, 409);
      }
      const { data, error } = await auth.client.from("categories").delete().eq("id", id).select("id").maybeSingle();
      if (error) return jsonResponse({ error: error.message }, 400);
      if (!data) return jsonResponse({ error: "Category not found." }, 404);
      await auth.client.from("audit_logs").insert({ actor_id: auth.userId, action: "category.deleted", entity_type: "category", entity_id: id });
      return jsonResponse({ data: { id } });
    }

    return jsonResponse({ error: "Method not allowed." }, 405);
}

export default adaptFetchHandler(fetchHandler);

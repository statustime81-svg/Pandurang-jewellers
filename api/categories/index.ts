import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../server/lib/requireAdmin.js";

function validSlug(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

async function fetchHandler(request: Request) {
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;

    if (request.method === "GET") {
      const { data, error } = await auth.client
        .from("categories")
        .select("id, parent_id, name, slug, description, image_url, sort_order, seo_title, seo_description, is_active, created_at")
        .order("sort_order", { ascending: true })
        .limit(300);
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ data: data ?? [] });
    }

    if (request.method === "POST") {
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; }
      catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }
      if (typeof body.name !== "string" || !body.name.trim()) return jsonResponse({ error: "Category name is required." }, 400);
      if (!validSlug(body.slug)) return jsonResponse({ error: "Slug must contain lowercase letters, numbers, and hyphens." }, 400);
      if (body.image_url && (typeof body.image_url !== "string" || !/^https?:\/\//i.test(body.image_url))) return jsonResponse({ error: "Image URL must use HTTP or HTTPS." }, 400);

      const { data, error } = await auth.client.from("categories").insert({
        name: body.name.trim(),
        slug: body.slug,
        description: typeof body.description === "string" ? body.description.trim() : null,
        image_url: typeof body.image_url === "string" ? body.image_url.trim() || null : null,
        parent_id: typeof body.parent_id === "string" && body.parent_id ? body.parent_id : null,
        sort_order: Math.max(0, Math.floor(Number(body.sort_order) || 0)),
        seo_title: typeof body.seo_title === "string" ? body.seo_title.trim() : null,
        seo_description: typeof body.seo_description === "string" ? body.seo_description.trim() : null,
        is_active: body.is_active !== false,
      }).select("id, name, slug").single();
      if (error) return jsonResponse({ error: error.message }, 400);

      await auth.client.from("audit_logs").insert({ actor_id: auth.userId, action: "category.created", entity_type: "category", entity_id: data.id });
      return jsonResponse({ data }, 201);
    }

    return jsonResponse({ error: "Method not allowed." }, 405);
}

export default adaptFetchHandler(fetchHandler);

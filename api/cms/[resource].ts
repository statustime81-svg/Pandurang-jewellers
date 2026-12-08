import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../server/lib/requireAdmin.js";

const resources = new Set(["banners", "testimonials", "pages", "settings"]);
const tableByResource: Record<string, string> = {
  banners: "banners",
  testimonials: "testimonials",
  pages: "content_pages",
};

const fieldsByResource: Record<string, string[]> = {
  banners: ["internal_name", "desktop_image_url", "mobile_image_url", "eyebrow", "headline", "tagline", "subtitle", "cta_label", "cta_url", "placement", "display_order", "starts_at", "ends_at", "is_active"],
  testimonials: ["customer_display_name", "content", "rating", "image_url", "source", "display_order", "approval_status"],
  pages: ["title", "slug", "content", "status", "seo_title", "seo_description"],
};

function validSlug(value: unknown) {
  return typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function validWebUrl(value: unknown, required = false) {
  if (!value) return !required;
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function validate(resource: string, body: Record<string, unknown>, creating: boolean) {
  if (resource === "banners") {
    if (creating && (typeof body.internal_name !== "string" || !body.internal_name.trim())) return "Internal banner name is required.";
    if (creating && !validWebUrl(body.desktop_image_url, true)) return "A valid desktop image URL is required.";
    if (body.desktop_image_url !== undefined && !validWebUrl(body.desktop_image_url, true)) return "Desktop image URL must be valid.";
    if (body.mobile_image_url !== undefined && body.mobile_image_url !== null && !validWebUrl(body.mobile_image_url)) return "Mobile image URL must be valid.";
    if (body.cta_url !== undefined && body.cta_url && typeof body.cta_url !== "string") return "CTA URL is invalid.";
    if (body.display_order !== undefined && (!Number.isInteger(Number(body.display_order)) || Number(body.display_order) < 0)) return "Display order must be a non-negative whole number.";
    if (body.is_active !== undefined && typeof body.is_active !== "boolean") return "Banner active status is invalid.";
    for (const field of ["eyebrow", "headline", "tagline", "subtitle", "cta_label", "cta_url"]) {
      if (body[field] !== undefined && body[field] !== null && typeof body[field] !== "string") return `Banner ${field.replace(/_/g, " ")} must be text.`;
    }
    if (body.headline !== undefined && typeof body.headline === "string" && body.headline.length > 120) return "Banner headline must be 120 characters or fewer.";
    if (body.subtitle !== undefined && typeof body.subtitle === "string" && body.subtitle.length > 260) return "Banner subtitle must be 260 characters or fewer.";
    if (body.starts_at && body.ends_at && Date.parse(String(body.ends_at)) <= Date.parse(String(body.starts_at))) return "End date must be after start date.";
  }
  if (resource === "testimonials") {
    if (creating && (typeof body.customer_display_name !== "string" || !body.customer_display_name.trim())) return "Customer display name is required.";
    if (creating && (typeof body.content !== "string" || !body.content.trim())) return "Testimonial text is required.";
    if (body.rating !== undefined && body.rating !== null && (!Number.isInteger(Number(body.rating)) || Number(body.rating) < 1 || Number(body.rating) > 5)) return "Rating must be from 1 to 5.";
    if (body.image_url !== undefined && body.image_url !== null && !validWebUrl(body.image_url)) return "Image URL must be valid.";
    if (body.approval_status !== undefined && !["pending", "approved", "rejected", "hidden"].includes(String(body.approval_status))) return "Invalid approval status.";
  }
  if (resource === "pages") {
    if (creating && (typeof body.title !== "string" || !body.title.trim())) return "Page title is required.";
    if (body.title !== undefined && (typeof body.title !== "string" || !body.title.trim())) return "Page title is required.";
    if (body.slug !== undefined && !validSlug(body.slug)) return "Slug must contain lowercase letters, numbers, and hyphens.";
    if (creating && !validSlug(body.slug)) return "A valid page slug is required.";
    if (body.status !== undefined && !["draft", "published"].includes(String(body.status))) return "Invalid page status.";
    if (body.content !== undefined && typeof body.content !== "string") return "Page content must be text.";
  }
  return null;
}

function pickFields(resource: string, body: Record<string, unknown>) {
  const result: Record<string, unknown> = {};
  for (const field of fieldsByResource[resource] ?? []) {
    if (field in body) result[field] = body[field];
  }
  if ("display_order" in result) result.display_order = Math.max(0, Math.floor(Number(result.display_order) || 0));
  if (resource === "banners") {
    if (result.starts_at === "") result.starts_at = null;
    if (result.ends_at === "") result.ends_at = null;
    if (result.mobile_image_url === "") result.mobile_image_url = null;
    for (const field of ["eyebrow", "headline", "tagline", "subtitle", "cta_label", "cta_url"]) {
      if (result[field] === "") result[field] = null;
    }
  }
  if (resource === "testimonials" && result.rating === "") result.rating = null;
  return result;
}

async function fetchHandler(request: Request) {
    const auth = await requireAdmin(request);
    if ("response" in auth) return auth.response;

    const resource = new URL(request.url).pathname.split("/").filter(Boolean).at(-1) ?? "";
    if (!resources.has(resource)) return jsonResponse({ error: "Unknown CMS resource." }, 404);

    if (resource === "settings") {
      if (request.method === "GET") {
        const { data, error } = await auth.client.from("store_settings").select("key, value, updated_at").order("key");
        if (error) return jsonResponse({ error: error.message }, 500);
        return jsonResponse({ data: Object.fromEntries((data ?? []).map((row) => [row.key, row.value])) });
      }
      if (request.method === "POST") {
        let body: Record<string, unknown>;
        try { body = await request.json() as Record<string, unknown>; }
        catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }
        const allowedKeys = new Set(["store_profile", "announcement_bar", "social_links", "footer_links", "seo_defaults"]);
        const entries = Object.entries(body);
        if (!entries.length || entries.some(([key]) => !allowedKeys.has(key))) return jsonResponse({ error: "One or more store setting keys are invalid." }, 400);
        const { error } = await auth.client.from("store_settings").upsert(
          entries.map(([key, value]) => ({ key, value, updated_by: auth.userId })),
          { onConflict: "key" },
        );
        if (error) return jsonResponse({ error: error.message }, 400);
        await auth.client.from("audit_logs").insert({ actor_id: auth.userId, action: "store_settings.updated", entity_type: "store_settings", metadata: { keys: entries.map(([key]) => key) } });
        return jsonResponse({ data: { saved: entries.map(([key]) => key) } });
      }
      return jsonResponse({ error: "Method not allowed." }, 405);
    }

    const table = tableByResource[resource];
    if (request.method === "GET") {
      const orderColumn = resource === "pages" ? "title" : "display_order";
      let query = auth.client.from(table).select("*").order(orderColumn, { ascending: resource !== "pages" }).limit(300);
      if (resource === "testimonials") query = auth.client.from(table).select("*").order("created_at", { ascending: false }).limit(300);
      const { data, error } = await query;
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ data: data ?? [] });
    }

    if (request.method === "POST" || request.method === "PATCH") {
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; }
      catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }
      const creating = request.method === "POST";
      const validationError = validate(resource, body, creating);
      if (validationError) return jsonResponse({ error: validationError }, 400);
      const payload = pickFields(resource, body);

      if (creating) {
        if (resource === "testimonials" && !("approval_status" in payload)) payload.approval_status = "pending";
        const { data, error } = await auth.client.from(table).insert(payload).select("*").single();
        if (error) return jsonResponse({ error: error.message }, 400);
        await auth.client.from("audit_logs").insert({ actor_id: auth.userId, action: resource + ".created", entity_type: resource, entity_id: data.id });
        return jsonResponse({ data }, 201);
      }

      const id = typeof body.id === "string" ? body.id : "";
      if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) return jsonResponse({ error: "A valid record ID is required." }, 400);
      if (!Object.keys(payload).length) return jsonResponse({ error: "No editable fields were supplied." }, 400);
      const { data, error } = await auth.client.from(table).update(payload).eq("id", id).select("*").maybeSingle();
      if (error) return jsonResponse({ error: error.message }, 400);
      if (!data) return jsonResponse({ error: "CMS record not found." }, 404);
      await auth.client.from("audit_logs").insert({ actor_id: auth.userId, action: resource + ".updated", entity_type: resource, entity_id: id });
      return jsonResponse({ data });
    }

    if (request.method === "DELETE") {
      const url = new URL(request.url);
      const id = url.searchParams.get("id");
      if (!id || !/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) return jsonResponse({ error: "A valid record ID is required." }, 400);
      const { data, error } = await auth.client.from(table).delete().eq("id", id).select("id").maybeSingle();
      if (error) return jsonResponse({ error: error.message }, 400);
      if (!data) return jsonResponse({ error: "CMS record not found." }, 404);
      await auth.client.from("audit_logs").insert({ actor_id: auth.userId, action: resource + ".deleted", entity_type: resource, entity_id: id });
      return jsonResponse({ data: { id } });
    }

    return jsonResponse({ error: "Method not allowed." }, 405);
}

export default adaptFetchHandler(fetchHandler);

import { adaptFetchHandler } from "../../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../../server/lib/requireAdmin.js";
import { parseModuleGrants } from "../../../server/lib/staffValidation.js";

async function fetchHandler(request: Request) {
    const admin = await requireAdmin(request);
    if ("response" in admin) return admin.response;
    if (request.method !== "PATCH") return jsonResponse({ error: "Method not allowed." }, 405);
    const id = new URL(request.url).pathname.split("/").filter(Boolean).at(-1) ?? "";
    if (!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id)) return jsonResponse({ error: "Invalid staff account ID." }, 400);
    if (id === admin.userId) return jsonResponse({ error: "You cannot change your own staff access from this page." }, 400);
    let body: Record<string, unknown>;
    try { body = await request.json() as Record<string, unknown>; } catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }
    const { data: staff, error: staffError } = await admin.client.from("admin_staff_accounts").select("user_id").eq("user_id", id).maybeSingle();
    if (staffError) return jsonResponse({ error: staffError.message }, 500);
    if (!staff) return jsonResponse({ error: "Staff account not found." }, 404);
    if (body.is_active !== undefined) {
      if (typeof body.is_active !== "boolean") return jsonResponse({ error: "Active status must be true or false." }, 400);
      const { error } = await admin.client.from("profiles").update({ is_active: body.is_active }).eq("id", id).eq("role", "staff");
      if (error) return jsonResponse({ error: error.message }, 400);
    }
    if (body.permissions !== undefined) {
      const permissions = parseModuleGrants(body.permissions);
      if (typeof permissions === "string") return jsonResponse({ error: permissions }, 400);
      const { error: deleteError } = await admin.client.from("admin_staff_permissions").delete().eq("user_id", id);
      if (deleteError) return jsonResponse({ error: deleteError.message }, 400);
      if (permissions.length) {
        const { error } = await admin.client.from("admin_staff_permissions").insert(permissions.map(grant => ({ user_id: id, ...grant, updated_by: admin.userId })));
        if (error) return jsonResponse({ error: error.message }, 400);
      }
    }
    await admin.client.from("audit_logs").insert({ actor_id: admin.userId, action: "staff.access_updated", entity_type: "staff", entity_id: id });
    return jsonResponse({ data: { user_id: id, updated: true } });
}

export default adaptFetchHandler(fetchHandler);

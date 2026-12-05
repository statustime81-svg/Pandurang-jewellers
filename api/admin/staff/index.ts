import { adaptFetchHandler } from "../../../server/lib/apiHandlerAdapter.js";
import { jsonResponse, requireAdmin } from "../../../server/lib/requireAdmin.js";
import { parseModuleGrants, validEmail } from "../../../server/lib/staffValidation.js";

async function fetchHandler(request: Request) {
    const admin = await requireAdmin(request);
    if ("response" in admin) return admin.response;
    if (request.method === "GET") {
      const { data: accounts, error } = await admin.client.from("admin_staff_accounts").select("user_id,email,invited_at,profiles!inner(full_name,is_active)").order("invited_at", { ascending: false }).limit(200);
      if (error) return jsonResponse({ error: error.message }, 500);
      const ids = (accounts ?? []).map((row: any) => row.user_id);
      const { data: permissions, error: permissionError } = ids.length ? await admin.client.from("admin_staff_permissions").select("user_id,module,can_view,can_manage,updated_at").in("user_id", ids) : { data: [], error: null };
      if (permissionError) return jsonResponse({ error: permissionError.message }, 500);
      return jsonResponse({ data: (accounts ?? []).map((row: any) => ({ user_id: row.user_id, email: row.email, full_name: row.profiles?.full_name ?? "", is_active: row.profiles?.is_active ?? false, invited_at: row.invited_at, permissions: (permissions ?? []).filter((permission: any) => permission.user_id === row.user_id) })) });
    }
    if (request.method !== "POST") return jsonResponse({ error: "Method not allowed." }, 405);
    let body: Record<string, unknown>;
    try { body = await request.json() as Record<string, unknown>; } catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }
    if (!validEmail(body.email)) return jsonResponse({ error: "Enter a valid staff email address." }, 400);
    const fullName = typeof body.full_name === "string" ? body.full_name.trim() : "";
    if (!fullName || fullName.length > 120) return jsonResponse({ error: "Staff name is required and must be under 120 characters." }, 400);
    const permissions = parseModuleGrants(body.permissions);
    if (typeof permissions === "string" || permissions.length === 0) return jsonResponse({ error: typeof permissions === "string" ? permissions : "Choose at least one module permission." }, 400);
    const email = body.email.trim().toLowerCase();
    const { data: invite, error: inviteError } = await admin.client.auth.admin.inviteUserByEmail(email, { data: { full_name: fullName } });
    if (inviteError || !invite.user) return jsonResponse({ error: inviteError?.message ?? "Staff invitation could not be created." }, 400);
    const userId = invite.user.id;
    const { error: profileError } = await admin.client.from("profiles").upsert({ id: userId, full_name: fullName, role: "staff", is_active: true }, { onConflict: "id" });
    if (profileError) return jsonResponse({ error: "Invite was sent, but staff profile setup failed. Contact an administrator before inviting again." }, 500);
    const { error: accountError } = await admin.client.from("admin_staff_accounts").upsert({ user_id: userId, email, invited_by: admin.userId }, { onConflict: "user_id" });
    if (accountError) return jsonResponse({ error: "Invite was sent, but staff directory setup failed: " + accountError.message }, 500);
    const { error: grantError } = await admin.client.from("admin_staff_permissions").upsert(permissions.map(grant => ({ user_id: userId, ...grant, updated_by: admin.userId, updated_at: new Date().toISOString() })), { onConflict: "user_id,module" });
    if (grantError) return jsonResponse({ error: "Invite was sent, but permissions could not be saved: " + grantError.message }, 500);
    await admin.client.from("audit_logs").insert({ actor_id: admin.userId, action: "staff.invited", entity_type: "staff", entity_id: userId });
    return jsonResponse({ data: { user_id: userId, email, full_name: fullName, is_active: true, permissions } }, 201);
}

export default adaptFetchHandler(fetchHandler);

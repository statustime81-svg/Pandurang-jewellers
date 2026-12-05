import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { jsonResponse } from "../../server/lib/requireAdmin.js";
import { authenticateStaffRequest } from "../../server/lib/staffAuth.js";

async function fetchHandler(request: Request) {
    if (request.method !== "GET") return jsonResponse({ error: "Method not allowed." }, 405);
    const auth = await authenticateStaffRequest(request);
    if ("response" in auth) return auth.response;
    if (auth.role === "admin") return jsonResponse({ data: { role: "admin", permissions: [] } });
    const { data, error } = await auth.client.from("admin_staff_permissions").select("module,can_view,can_manage").eq("user_id", auth.userId);
    if (error) return jsonResponse({ error: error.message }, 500);
    return jsonResponse({ data: { role: "staff", permissions: data ?? [] } });
}

export default adaptFetchHandler(fetchHandler);

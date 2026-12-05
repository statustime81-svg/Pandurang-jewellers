import { adaptFetchHandler } from "../../server/lib/apiHandlerAdapter.js";
import { jsonResponse } from "../../server/lib/requireAdmin.js";
import { requireStaffPermission } from "../../server/lib/staffPermissions.js";
import { parseOrderStatusUpdate } from "../../server/lib/operationsValidation.js";

async function fetchHandler(request: Request) {
    if (request.method === "GET") {
      const auth = await requireStaffPermission(request, "orders", "view");
      if ("response" in auth) return auth.response;
      const url = new URL(request.url), search = url.searchParams.get("search")?.trim() ?? "";
      let query = auth.client.from("orders").select("id,order_number,customer_name,customer_email,customer_phone,total_amount,payment_status,order_status,courier_name,tracking_number,created_at").order("created_at", { ascending: false }).limit(100);
      if (search) { const safeSearch = search.replace(/[%,()]/g, " ").trim(); if (safeSearch) query = query.or(`order_number.ilike.%${safeSearch}%,customer_name.ilike.%${safeSearch}%,customer_phone.ilike.%${safeSearch}%`); }
      const { data, error } = await query;
      if (error) return jsonResponse({ error: error.message }, 500);
      return jsonResponse({ data: data ?? [] });
    }
    if (request.method === "POST") {
      const auth = await requireStaffPermission(request, "orders", "manage");
      if ("response" in auth) return auth.response;
      let body: Record<string, unknown>;
      try { body = await request.json() as Record<string, unknown>; } catch { return jsonResponse({ error: "Request body must be valid JSON." }, 400); }
      const input = parseOrderStatusUpdate(body);
      if ("error" in input) return jsonResponse({ error: input.error }, 400);
      const { error } = await auth.client.rpc("staff_update_order_fulfillment", {
        p_order_id: input.orderId, p_status: input.status, p_note: input.note,
        p_courier: input.courierName, p_tracking: input.trackingNumber, p_actor_id: auth.userId,
      });
      if (error) return jsonResponse({ error: error.message }, 400);
      return jsonResponse({ data: { updated: true, orderId: input.orderId } });
    }
    return jsonResponse({ error: "Method not allowed." }, 405);
}

export default adaptFetchHandler(fetchHandler);

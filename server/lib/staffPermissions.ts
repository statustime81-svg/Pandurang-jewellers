import { jsonResponse } from "./requireAdmin.js";
import { authenticateStaffRequest } from "./staffAuth.js";

export const STAFF_MODULES = ["orders","inventory","products","categories","pricing","reviews","cms","customers","coupons","refunds","media"] as const;
export type StaffModule = typeof STAFF_MODULES[number];
export type StaffAction = "view" | "manage";

export async function requireStaffPermission(request: Request, module: StaffModule, action: StaffAction = "view") {
  const auth = await authenticateStaffRequest(request);
  if ("response" in auth) return auth;
  if (auth.role === "admin") return auth;
  const { data, error } = await auth.client.from("admin_staff_permissions").select("can_view,can_manage").eq("user_id", auth.userId).eq("module", module).maybeSingle();
  if (error) return { response: jsonResponse({ error: "Could not verify module permissions." }, 500) };
  const allowed = action === "view" ? data?.can_view : data?.can_manage;
  if (!allowed) return { response: jsonResponse({ error: "You do not have permission to access this module." }, 403) };
  return auth;
}

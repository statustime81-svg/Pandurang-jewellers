export const STAFF_MODULES = ["orders","inventory","products","categories","pricing","reviews","cms","customers","coupons","refunds","media"] as const;
export type StaffModule = typeof STAFF_MODULES[number];
export type StaffGrant = { module: StaffModule; can_view: boolean; can_manage: boolean };
export type StaffAccount = { user_id: string; email: string; full_name: string; is_active: boolean; invited_at: string; permissions: StaffGrant[] };
export type StaffAccess = { role: "admin" | "staff"; permissions: StaffGrant[] };

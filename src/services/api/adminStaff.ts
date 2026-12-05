import { supabase } from "../../lib/supabase/client";
import type { StaffAccount, StaffAccess, StaffGrant } from "../../types/staff";

async function request<T>(url: string, method = "GET", body?: unknown) {
  if (!supabase) return { data: null as T | null, error: "Supabase is not configured." };
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (sessionError || !token) return { data: null as T | null, error: sessionError?.message ?? "Please sign in again." };
  try {
    const response = await fetch(url, { method, headers: { Authorization: "Bearer " + token, ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const result = await response.json() as { data?: T; error?: string };
    return response.ok ? { data: result.data ?? null, error: null } : { data: null, error: result.error ?? "Staff request failed." };
  } catch { return { data: null, error: "Could not reach the local Node API. Check the Vite terminal and .env.local settings." }; }
}

export const listStaff = () => request<StaffAccount[]>("/api/admin/staff");
export const inviteStaff = (body: { email: string; full_name: string; permissions: StaffGrant[] }) => request<StaffAccount>("/api/admin/staff", "POST", body);
export const updateStaff = (id: string, body: { is_active?: boolean; permissions?: StaffGrant[] }) => request<{ user_id: string; updated: boolean }>("/api/admin/staff/" + encodeURIComponent(id), "PATCH", body);
export const getMyStaffAccess = () => request<StaffAccess>("/api/staff/access");

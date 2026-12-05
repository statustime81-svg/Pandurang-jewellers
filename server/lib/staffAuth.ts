import { createClient } from "@supabase/supabase-js";
import { serverSupabase } from "./supabaseAdmin.js";
import { jsonResponse } from "./requireAdmin.js";

export async function authenticateStaffRequest(request: Request) {
  if (!serverSupabase) return { response: jsonResponse({ error: "Server Supabase environment variables are missing." }, 500) };
  const token = request.headers.get("authorization")?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return { response: jsonResponse({ error: "Sign in is required." }, 401) };
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anonKey) return { response: jsonResponse({ error: "Supabase URL or anon key is missing on the server." }, 500) };
  const auth = createClient(url, anonKey, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
  const { data, error } = await auth.auth.getUser(token);
  if (error || !data.user) return { response: jsonResponse({ error: "Your session is invalid or has expired." }, 401) };
  const { data: profile, error: profileError } = await serverSupabase.from("profiles").select("role,is_active").eq("id", data.user.id).maybeSingle();
  if (profileError) return { response: jsonResponse({ error: "Could not verify staff access." }, 500) };
  if (!profile || !profile.is_active || !["admin", "staff"].includes(profile.role)) return { response: jsonResponse({ error: "Active admin or staff access is required." }, 403) };
  return { client: serverSupabase, userId: data.user.id, role: profile.role as "admin" | "staff" };
}

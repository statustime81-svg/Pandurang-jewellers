import { createClient } from "@supabase/supabase-js";
import { serverSupabase } from "./supabaseAdmin.js";

export function jsonResponse(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

export async function requireAdmin(request: Request) {
  if (!serverSupabase) {
    return { response: jsonResponse({ error: "Server Supabase environment variables are missing." }, 500) };
  }

  const authorization = request.headers.get("authorization") ?? "";
  const token = authorization.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    return { response: jsonResponse({ error: "Sign in is required." }, 401) };
  }

  const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !anonKey) {
    return { response: jsonResponse({ error: "Supabase URL or anon key is missing on the server." }, 500) };
  }

  const authClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { data: authData, error: authError } = await authClient.auth.getUser(token);
  if (authError || !authData.user) {
    return { response: jsonResponse({ error: "Your session is invalid or has expired." }, 401) };
  }

  const { data: profile, error: profileError } = await serverSupabase
    .from("profiles")
    .select("role, is_active")
    .eq("id", authData.user.id)
    .maybeSingle();

  if (profileError) {
    return { response: jsonResponse({ error: "Could not verify administrator permissions." }, 500) };
  }
  if (!profile || profile.role !== "admin" || !profile.is_active) {
    return { response: jsonResponse({ error: "Administrator access is required." }, 403) };
  }

  return { client: serverSupabase, userId: authData.user.id };
}

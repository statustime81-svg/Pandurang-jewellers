import { supabase } from "../../lib/supabaseClient";

export type CmsResource = "banners" | "testimonials" | "pages" | "settings";

async function request<T>(resource: CmsResource, method = "GET", body?: unknown, id?: string) {
  if (!supabase) return { data: null as T | null, error: "Supabase is not configured." };
  const { data: session, error: sessionError } = await supabase.auth.getSession();
  const token = session.session?.access_token;
  if (sessionError || !token) return { data: null as T | null, error: sessionError?.message ?? "Please sign in again." };
  const url = "/api/cms/" + resource + (id ? "?id=" + encodeURIComponent(id) : "");
  try {
    const response = await fetch(url, {
      method,
      headers: { Authorization: "Bearer " + token, ...(body ? { "Content-Type": "application/json" } : {}) },
      credentials: "same-origin",
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const result = await response.json().catch(() => ({})) as { data?: T; error?: string };
    return response.ok
      ? { data: result.data ?? null, error: null }
      : { data: null, error: result.error ?? `CMS request failed (${response.status}).` };
  } catch {
    return { data: null as T | null, error: "Could not reach the local Node API. Check the Vite terminal and .env.local settings." };
  }
}

export function listCms<T>(resource: Exclude<CmsResource, "settings">) {
  return request<T[]>(resource);
}

export function getStoreSettings() {
  return request<Record<string, unknown>>("settings");
}

export function createCmsRecord<T>(resource: Exclude<CmsResource, "settings">, body: Record<string, unknown>) {
  return request<T>(resource, "POST", body);
}

export function updateCmsRecord<T>(resource: Exclude<CmsResource, "settings">, id: string, body: Record<string, unknown>) {
  return request<T>(resource, "PATCH", { ...body, id });
}

export function deleteCmsRecord(resource: Exclude<CmsResource, "settings">, id: string) {
  return request<{ id: string }>(resource, "DELETE", undefined, id);
}

export function saveStoreSettings(body: Record<string, unknown>) {
  return request<{ saved: string[] }>("settings", "POST", body);
}

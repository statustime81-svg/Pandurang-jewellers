import { supabase } from "../../lib/supabaseClient";

export type MediaFolder = "products" | "categories" | "banners" | "testimonials";
export type MediaFile = {
  name: string;
  path: string;
  size: number;
  contentType: string;
  createdAt: string | null;
  publicUrl: string;
};

async function request<T>(path: string, method = "GET", body?: unknown) {
  if (!supabase) return { data: null as T | null, error: "Supabase is not configured." };
  const { data: session, error: sessionError } = await supabase.auth.getSession();
  const token = session.session?.access_token;
  if (sessionError || !token) return { data: null as T | null, error: sessionError?.message ?? "Please sign in again." };
  try {
    const response = await fetch(path, {
      method,
      headers: { Authorization: "Bearer " + token, ...(body ? { "Content-Type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const result = await response.json() as { data?: T; error?: string };
    return response.ok
      ? { data: result.data ?? null, error: null }
      : { data: null, error: result.error ?? "Media request failed." };
  } catch {
    return { data: null as T | null, error: "Could not reach the local Node API. Check the Vite terminal and .env.local settings." };
  }
}

export function listMedia(folder: MediaFolder) {
  return request<MediaFile[]>("/api/media?folder=" + encodeURIComponent(folder));
}

export function requestUpload(input: { folder: MediaFolder; name: string; contentType: string; sizeBytes: number }) {
  return request<{ path: string; token: string; bucket: string }>("/api/media", "POST", input);
}

export async function uploadSignedMedia(file: File, upload: { path: string; token: string; bucket: string }) {
  if (!supabase) return { error: "Supabase is not configured." };
  const { error } = await supabase.storage.from(upload.bucket).uploadToSignedUrl(
    upload.path,
    upload.token,
    file,
    { contentType: file.type, upsert: false },
  );
  return { error: error?.message ?? null };
}

export function deleteMedia(path: string) {
  return request<{ path: string }>("/api/media", "DELETE", { path });
}

import { supabase } from "../../lib/supabaseClient";

export type InventoryRow = {
  id: string;
  name: string;
  sku: string;
  stock_quantity: number;
  low_stock_threshold: number;
  status: string;
  variant_id: string | null;
  variant_name: string | null;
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
      : { data: null, error: result.error ?? "Inventory request failed." };
  } catch {
    return { data: null as T | null, error: "Could not reach the local Node API. Check the Vite terminal and .env.local settings." };
  }
}

export async function getInventory() {
  return request<InventoryRow[]>("/api/inventory");
}

export async function adjustInventory(input: {
  productId: string;
  variantId: string | null;
  quantityChange: number;
  reason: string;
}) {
  return request<{ product_id: string; variant_id: string | null; new_stock: number }[]>("/api/inventory", "POST", input);
}

import { supabase } from "../../lib/supabaseClient";
import type { MetalRate, PriceHistoryEntry, PricingProduct } from "../../types/pricing";

async function request<T>(url: string, method = "GET", body?: unknown) {
  if (!supabase) return { data: null as T | null, error: "Supabase is not configured." };
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (sessionError || !token) return { data: null as T | null, error: sessionError?.message ?? "Please sign in again." };
  try {
    const response = await fetch(url, { method, headers: { Authorization: "Bearer " + token, ...(body ? { "Content-Type": "application/json" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const result = await response.json() as { data?: T; error?: string };
    return response.ok ? { data: result.data ?? null, error: null } : { data: null, error: result.error ?? "Pricing request failed." };
  } catch { return { data: null, error: "Could not reach the local Node API. Check the Vite terminal and .env.local settings." }; }
}

export const listMetalRates = () => request<MetalRate[]>("/api/admin/pricing/rates");
export const saveMetalRate = (body: Pick<MetalRate, "metal_type" | "purity" | "rate_per_gram">) => request<MetalRate>("/api/admin/pricing/rates", "POST", body);
export const listPricingProducts = (search = "") => request<PricingProduct[]>("/api/admin/pricing/products?search=" + encodeURIComponent(search));
export const saveProductPricing = (id: string, body: Record<string, unknown>) => request<{ id: string; price: number; metalValue: number; makingAmount: number; calculatedPrice: number; appliedCalculatedPrice: boolean }>("/api/admin/pricing/products/" + encodeURIComponent(id), "PATCH", body);
export const previewRateImpact = (body: { metal_type: string; purity: string; rate_per_gram: number }) => request<Array<{ id: string; name: string; oldPrice: number; calculatedPrice: number }>>("/api/admin/pricing/reprice-preview", "POST", body);
export const listPriceHistory = (productId: string) => request<PriceHistoryEntry[]>("/api/admin/pricing/history?productId=" + encodeURIComponent(productId));

import { supabase } from "../../lib/supabaseClient";

export type AdminProduct = {
  id: string;
  name: string;
  sku: string;
  slug: string;
  description: string | null;
  material: string | null;
  metal_type: string | null;
  purity: string | null;
  weight_grams: number | null;
  metal_rate_per_gram: number | null;
  making_charge: number | null;
  making_charge_type: string | null;
  price: number;
  sale_price: number | null;
  stock_quantity: number;
  low_stock_threshold: number;
  status: "draft" | "published" | "archived";
  is_active: boolean;
  category_ids: string[];
  primary_image_url: string;
  created_at: string;
};

export type AdminCategory = {
  id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  is_active: boolean;
  created_at: string;
};

export type AdminOrder = {
  id: string;
  order_number: string;
  customer_name: string;
  total_amount: number;
  payment_status: string;
  order_status: string;
  created_at: string;
};

export type Overview = {
  totalOrders: number;
  pendingOrders: number;
  totalProducts: number;
  lowStockProducts: number;
  totalCustomers: number;
  paidSales: number;
  recentOrders: AdminOrder[];
};

function configurationError() {
  return "Supabase is not configured. Add its URL and anon key to .env.local.";
}

async function adminRequest<T>(path: string, method = "GET", body?: unknown): Promise<{ data: T | null; error: string | null }> {
  if (!supabase) return { data: null, error: configurationError() };
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (sessionError || !token) return { data: null, error: sessionError?.message ?? "Please sign in again." };

  try {
    const response = await fetch(path, {
      method,
      headers: { Authorization: "Bearer " + token, ...(body ? { "Content-Type": "application/json" } : {}) },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const result = await response.json() as { data?: T; error?: string };
    if (!response.ok) return { data: null, error: result.error ?? "The request failed." };
    return { data: result.data ?? null, error: null };
  } catch {
    return { data: null, error: "Could not reach the local Node API. Check the Vite terminal and .env.local settings." };
  }
}

export async function getOverview(): Promise<{ data: Overview | null; error: string | null }> {
  if (!supabase) return { data: null, error: configurationError() };
  const [orders, pending, productRows, customers, sales, recent] = await Promise.all([
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("order_status", "pending"),
    supabase.from("products").select("stock_quantity, low_stock_threshold"),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
    supabase.from("orders").select("total_amount").eq("payment_status", "paid").limit(5000),
    supabase.from("orders").select("id, order_number, customer_name, total_amount, payment_status, order_status, created_at").order("created_at", { ascending: false }).limit(8),
  ]);
  const firstError = orders.error || pending.error || productRows.error || customers.error || sales.error || recent.error;
  if (firstError) return { data: null, error: firstError.message };
  const productData = (productRows.data ?? []) as { stock_quantity: number; low_stock_threshold: number }[];
  const salesData = (sales.data ?? []) as { total_amount: number }[];
  return {
    data: {
      totalOrders: orders.count ?? 0,
      pendingOrders: pending.count ?? 0,
      totalProducts: productData.length,
      lowStockProducts: productData.filter((row) => row.stock_quantity <= row.low_stock_threshold).length,
      totalCustomers: customers.count ?? 0,
      paidSales: salesData.reduce((total, row) => total + Number(row.total_amount), 0),
      recentOrders: (recent.data ?? []) as AdminOrder[],
    },
    error: null,
  };
}

export async function getProducts(search = "", status = "all") {
  const query = new URLSearchParams({ search, status });
  return adminRequest<AdminProduct[]>("/api/products?" + query.toString());
}

export async function getCategories() {
  return adminRequest<AdminCategory[]>("/api/categories");
}

export async function getOrders(): Promise<{ data: AdminOrder[]; error: string | null }> {
  if (!supabase) return { data: [], error: configurationError() };
  const { data, error } = await supabase.from("orders")
    .select("id, order_number, customer_name, total_amount, payment_status, order_status, created_at")
    .order("created_at", { ascending: false }).limit(100);
  return { data: (data ?? []) as AdminOrder[], error: error?.message ?? null };
}

export async function createProduct(payload: Record<string, unknown>) {
  return adminRequest<{ id: string }>("/api/products", "POST", payload);
}

export async function updateProduct(id: string, payload: Record<string, unknown>) {
  return adminRequest<{ id: string }>("/api/products/" + encodeURIComponent(id), "PATCH", payload);
}

export async function deleteProduct(id: string) {
  return adminRequest<{ id: string }>("/api/products/" + encodeURIComponent(id), "DELETE");
}

export async function createCategory(payload: Record<string, unknown>) {
  return adminRequest<{ id: string }>("/api/categories", "POST", payload);
}

export async function updateCategory(id: string, payload: Record<string, unknown>) {
  return adminRequest<{ id: string }>("/api/categories/" + encodeURIComponent(id), "PATCH", payload);
}

export async function deleteCategory(id: string) {
  return adminRequest<{ id: string }>("/api/categories/" + encodeURIComponent(id), "DELETE");
}

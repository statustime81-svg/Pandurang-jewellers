import { supabase } from "../../lib/supabase/client";
import type { CustomerOrder } from "../../types/customerOrder";

function requireClient() {
  if (!supabase) throw new Error("Customer account service is not configured.");
  return supabase;
}

export async function listCustomerOrders(): Promise<CustomerOrder[]> {
  const client = requireClient();
  const { data, error } = await client.from("orders")
    .select("*, order_items(*), order_status_history(*)")
    .order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error(error.message || "Could not load your orders.");
  return (data ?? []) as unknown as CustomerOrder[];
}

export async function getCustomerOrder(orderId: string): Promise<CustomerOrder | null> {
  const client = requireClient();
  const { data, error } = await client.from("orders")
    .select("*, order_items(*), order_status_history(*)")
    .eq("id", orderId).maybeSingle();
  if (error) throw new Error(error.message || "Could not load this order.");
  return data as unknown as CustomerOrder | null;
}

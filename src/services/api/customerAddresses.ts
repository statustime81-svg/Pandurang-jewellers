import { supabase } from "../../lib/supabase/client";
import type { CustomerAddress, CustomerAddressInput } from "../../types/customerAddress";

function requireClient() {
  if (!supabase) throw new Error("Address book is not configured.");
  return supabase;
}

export async function listCustomerAddresses(): Promise<CustomerAddress[]> {
  const { data, error } = await requireClient().from("addresses").select("*").order("is_default", { ascending: false }).order("created_at", { ascending: false });
  if (error) throw new Error(error.message || "Could not load saved addresses.");
  return (data ?? []) as CustomerAddress[];
}

export async function saveCustomerAddress(userId: string, input: CustomerAddressInput, addressId?: string): Promise<CustomerAddress> {
  const client = requireClient();
  if (!/^\d{6}$/.test(input.pincode)) throw new Error("Enter a valid six-digit PIN code.");
  if (input.is_default) {
    const { error: clearError } = await client.from("addresses").update({ is_default: false }).eq("user_id", userId);
    if (clearError) throw new Error(clearError.message || "Could not update the default address.");
  }
  const query = addressId
    ? client.from("addresses").update(input).eq("id", addressId).eq("user_id", userId)
    : client.from("addresses").insert({ ...input, user_id: userId });
  const { data, error } = await query.select("*").single();
  if (error) throw new Error(error.message || "Could not save the address.");
  return data as CustomerAddress;
}

export async function removeCustomerAddress(userId: string, addressId: string) {
  const { error } = await requireClient().from("addresses").delete().eq("id", addressId).eq("user_id", userId);
  if (error) throw new Error(error.message || "Could not remove this address.");
}

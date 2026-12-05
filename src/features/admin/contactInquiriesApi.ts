import { supabase } from "../../lib/supabaseClient";

export type ContactInquiryStatus = "new" | "in_progress" | "resolved";

export type ContactInquiry = {
  id: string;
  customer_name: string;
  email: string;
  phone: string | null;
  topic: string;
  message: string;
  status: ContactInquiryStatus;
  created_at: string;
};

const fields = "id, customer_name, email, phone, topic, message, status, created_at";

export async function listContactInquiries() {
  if (!supabase) return { data: [] as ContactInquiry[], error: "Supabase is not configured." };

  const { data, error } = await supabase
    .from("contact_inquiries")
    .select(fields)
    .order("created_at", { ascending: false })
    .limit(200);

  return { data: (data ?? []) as ContactInquiry[], error: error?.message ?? null };
}

export async function updateContactInquiryStatus(id: string, status: ContactInquiryStatus) {
  if (!supabase) return { data: null as ContactInquiry | null, error: "Supabase is not configured." };

  const { data, error } = await supabase
    .from("contact_inquiries")
    .update({ status })
    .eq("id", id)
    .select(fields)
    .single();

  return { data: (data as ContactInquiry | null) ?? null, error: error?.message ?? null };
}

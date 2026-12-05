import { supabase } from "../../lib/supabaseClient";

export type NewContactInquiry = {
  customer_name: string;
  email: string;
  phone: string | null;
  topic: string;
  message: string;
};

export async function submitContactInquiry(payload: NewContactInquiry) {
  if (!supabase) return { error: "The enquiry form is temporarily unavailable. Please try again later." };

  const { error } = await supabase.from("contact_inquiries").insert({
    customer_name: payload.customer_name.trim(),
    email: payload.email.trim(),
    phone: payload.phone?.trim() || null,
    topic: payload.topic.trim(),
    message: payload.message.trim(),
  });

  return { error: error?.message ?? null };
}

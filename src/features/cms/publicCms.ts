import { supabase } from "../../lib/supabaseClient";

export type PublicBanner = {
  id: string;
  desktop_image_url: string;
  mobile_image_url: string | null;
  headline: string | null;
  subtitle: string | null;
  cta_label: string | null;
  cta_url: string | null;
};

export type PublicTestimonial = {
  id: string;
  customer_display_name: string;
  content: string;
  rating: number | null;
};

export async function getHomepageContent() {
  if (!supabase) {
    return {
      banners: [] as PublicBanner[],
      banner: null as PublicBanner | null,
      testimonial: null as PublicTestimonial | null,
      testimonials: [] as PublicTestimonial[],
    };
  }
  const [banners, testimonials] = await Promise.all([
    supabase.from("banners")
      .select("id, desktop_image_url, mobile_image_url, headline, subtitle, cta_label, cta_url, starts_at, ends_at, display_order")
      .eq("is_active", true).eq("placement", "homepage").order("display_order", { ascending: true }).limit(20),
    supabase.from("testimonials")
      .select("id, customer_display_name, content, rating")
      .eq("approval_status", "approved").order("display_order", { ascending: true }).limit(3),
  ]);

  const now = Date.now();
  const activeBanners = (banners.data ?? []).filter((item) =>
    (!item.starts_at || Date.parse(item.starts_at) <= now) &&
    (!item.ends_at || Date.parse(item.ends_at) >= now),
  ) as PublicBanner[];

  const approvedTestimonials = (testimonials.data ?? []) as PublicTestimonial[];

  return {
    banners: activeBanners,
    banner: activeBanners[0] ?? null,
    testimonial: approvedTestimonials[0] ?? null,
    testimonials: approvedTestimonials,
  };
}

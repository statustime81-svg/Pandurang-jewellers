import { supabase } from "../../lib/supabaseClient";

export type PublicBanner = {
  id: string;
  desktop_image_url: string;
  mobile_image_url: string | null;
  eyebrow: string | null;
  headline: string | null;
  tagline: string | null;
  subtitle: string | null;
  cta_label: string | null;
  cta_url: string | null;
  display_order: number;
  starts_at: string | null;
  ends_at: string | null;
};

export type PublicTestimonial = {
  id: string;
  customer_display_name: string;
  content: string;
  rating: number | null;
};

export async function getHomepageContent() {
  if (!supabase) throw new Error("Supabase is not configured.");

  const [bannerResult, testimonialResult] = await Promise.all([
    supabase.from("banners")
      .select("id, desktop_image_url, mobile_image_url, eyebrow, headline, tagline, subtitle, cta_label, cta_url, starts_at, ends_at, display_order")
      .eq("is_active", true)
      .eq("placement", "homepage")
      .order("display_order", { ascending: true })
      .limit(20),
    supabase.from("testimonials")
      .select("id, customer_display_name, content, rating")
      .eq("approval_status", "approved")
      .order("display_order", { ascending: true })
      .limit(3),
  ]);

  if (bannerResult.error) throw new Error(`Could not load homepage banners: ${bannerResult.error.message}`);

  const now = Date.now();
  const activeBanners = ((bannerResult.data ?? []) as PublicBanner[]).filter((item) =>
    (!item.starts_at || Date.parse(item.starts_at) <= now) &&
    (!item.ends_at || Date.parse(item.ends_at) >= now),
  );

  // Testimonials are optional. A missing testimonials table should not hide the hero.
  const approvedTestimonials = testimonialResult.error
    ? []
    : (testimonialResult.data ?? []) as PublicTestimonial[];

  return {
    banners: activeBanners,
    banner: activeBanners[0] ?? null,
    testimonial: approvedTestimonials[0] ?? null,
    testimonials: approvedTestimonials,
  };
}

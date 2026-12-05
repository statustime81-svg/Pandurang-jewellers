export const BRAND_NAME = "PANDURANG Jewellers";
export const DEFAULT_TITLE = "PANDURANG Jewellers | Fine Jewellery";
export const DEFAULT_DESCRIPTION = "Discover thoughtfully crafted gold, diamond, and silver jewellery from PANDURANG Jewellers.";
export const getSiteOrigin = () => {
  const configured = import.meta.env.VITE_SITE_URL as string | undefined;
  const origin = configured || (typeof window !== "undefined" ? window.location.origin : "http://localhost:5173");
  try { return new URL(origin).origin.replace(/\/$/, ""); } catch { return "http://localhost:5173"; }
};

export function getPublicSiteUrl() {
  const configured = process.env.SITE_URL ?? process.env.VITE_SITE_URL;
  const vercelHost = process.env.VERCEL_URL;
  const candidate = configured || (vercelHost ? `https://${vercelHost}` : "http://localhost:5173");
  try { return new URL(candidate).origin.replace(/\/$/, ""); }
  catch { return "http://localhost:5173"; }
}

export function xmlEscape(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

export function validPublicSlug(value: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

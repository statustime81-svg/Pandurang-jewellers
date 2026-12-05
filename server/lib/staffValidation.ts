import { STAFF_MODULES } from "./staffPermissions.js";

export type ModuleGrant = { module: string; can_view: boolean; can_manage: boolean };
export function parseModuleGrants(value: unknown): ModuleGrant[] | string {
  if (!Array.isArray(value)) return "Select at least one staff permission.";
  const seen = new Set<string>();
  const grants: ModuleGrant[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") return "A staff permission entry is invalid.";
    const grant = item as Record<string, unknown>;
    const module = String(grant.module ?? "");
    if (!(STAFF_MODULES as readonly string[]).includes(module) || seen.has(module)) return "A staff module is invalid or duplicated.";
    if (typeof grant.can_view !== "boolean" || typeof grant.can_manage !== "boolean") return "Permission values must be true or false.";
    if (grant.can_manage && !grant.can_view) return "Manage permission also requires view permission.";
    seen.add(module);
    if (grant.can_view || grant.can_manage) grants.push({ module, can_view: grant.can_view, can_manage: grant.can_manage });
  }
  return grants;
}

export function validEmail(value: unknown): value is string {
  return typeof value === "string" && value.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

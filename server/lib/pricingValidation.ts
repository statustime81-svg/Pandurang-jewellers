import type { MakingChargeType, PricingInput } from "./pricingMath.js";

export function parsePricingInput(body: Record<string, unknown>): PricingInput | string {
  const weightGrams = Number(body.weight_grams);
  const ratePerGram = Number(body.metal_rate_per_gram);
  const makingCharge = Number(body.making_charge);
  const makingChargeType = body.making_charge_type === "percentage" ? "percentage" : body.making_charge_type === "fixed" ? "fixed" : null;
  if (![weightGrams, ratePerGram, makingCharge].every((value) => Number.isFinite(value) && value >= 0)) return "Weight, metal rate, and making charge must be valid non-negative numbers.";
  if (!makingChargeType) return "Making charge type must be fixed or percentage.";
  return { weightGrams, ratePerGram, makingCharge, makingChargeType: makingChargeType as MakingChargeType };
}

export function normalizePurity(value: unknown) {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").toUpperCase() : "";
}

import type { MakingChargeType, PriceBreakdown } from "../../../types/pricing";

const money = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function calculatePrice(weight: number, rate: number, makingCharge: number, type: MakingChargeType): PriceBreakdown {
  const metalValue = money(weight * rate);
  const makingAmount = money(type === "percentage" ? metalValue * makingCharge / 100 : makingCharge);
  return { metalValue, makingAmount, calculatedPrice: money(metalValue + makingAmount) };
}

export function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(value || 0);
}

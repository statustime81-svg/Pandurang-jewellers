export type MakingChargeType = "fixed" | "percentage";
export type PricingInput = {
  weightGrams: number;
  ratePerGram: number;
  makingCharge: number;
  makingChargeType: MakingChargeType;
};
export type PricingBreakdown = {
  metalValue: number;
  makingAmount: number;
  calculatedPrice: number;
};

const roundRupees = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export function calculateJewelleryPrice(input: PricingInput): PricingBreakdown {
  const values = [input.weightGrams, input.ratePerGram, input.makingCharge];
  if (values.some((value) => !Number.isFinite(value) || value < 0)) throw new Error("Weight, rate, and making charge must be non-negative numbers.");
  if (input.makingChargeType !== "fixed" && input.makingChargeType !== "percentage") throw new Error("Invalid making charge type.");
  const metalValue = roundRupees(input.weightGrams * input.ratePerGram);
  const makingAmount = roundRupees(input.makingChargeType === "percentage" ? metalValue * input.makingCharge / 100 : input.makingCharge);
  return { metalValue, makingAmount, calculatedPrice: roundRupees(metalValue + makingAmount) };
}

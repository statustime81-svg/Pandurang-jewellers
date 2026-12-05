export type MetalType = "gold" | "silver";
export type MakingChargeType = "fixed" | "percentage";

export type MetalRate = {
  id: string;
  metal_type: MetalType;
  purity: string;
  rate_per_gram: number;
  updated_at: string;
};

export type PricingProduct = {
  id: string;
  name: string;
  sku: string;
  metal_type: MetalType | "diamond" | "other" | null;
  purity: string | null;
  weight_grams: number | null;
  metal_rate_per_gram: number | null;
  making_charge: number | null;
  making_charge_type: MakingChargeType | null;
  price: number;
  sale_price: number | null;
  status: string;
};

export type PriceBreakdown = {
  metalValue: number;
  makingAmount: number;
  calculatedPrice: number;
};

export type PriceHistoryEntry = {
  id: string;
  product_id: string;
  metal_type: string | null;
  purity: string | null;
  weight_grams: number | null;
  metal_rate_per_gram: number | null;
  metal_value: number;
  making_charge: number;
  making_charge_type: MakingChargeType;
  calculated_price: number;
  previous_price: number | null;
  created_at: string;
};

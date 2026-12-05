import type { NodeApiRequest } from "./apiTypes.js";

export type CheckoutLineInput = { productId: string; variantId: string | null; quantity: number };

export function getBearerToken(req: NodeApiRequest) {
  const value = String(req.headers.authorization ?? "");
  return value.startsWith("Bearer ") ? value.slice(7).trim() : "";
}

export function parseCouponRequest(body: any) {
  const code = String(body?.code ?? "").trim().toUpperCase();
  const items = body?.items;
  if (!/^[A-Z0-9_-]{3,32}$/.test(code)) throw new Error("Enter a valid coupon code.");
  if (!Array.isArray(items) || items.length < 1 || items.length > 20) throw new Error("Your cart is empty or invalid.");
  const lines: CheckoutLineInput[] = items.map((item: any) => {
    if (typeof item?.productId !== "string" || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10) throw new Error("A cart item is invalid.");
    if (item.variantId != null && typeof item.variantId !== "string") throw new Error("A product option is invalid.");
    return { productId: item.productId, variantId: item.variantId || null, quantity: item.quantity };
  }).sort((a,b)=>`${a.productId}:${a.variantId??""}`.localeCompare(`${b.productId}:${b.variantId??""}`));
  return { code, items: lines };
}

export function formatCouponQuote(value: any) {
  if (!value || !Number.isFinite(Number(value.subtotal)) || !Number.isFinite(Number(value.discountAmount)) || !Number.isFinite(Number(value.totalAmount))) throw new Error("Coupon service returned an invalid quote.");
  return {
    valid: true as const,
    code: String(value.couponCode ?? ""),
    couponId: String(value.couponId ?? ""),
    subtotal: Number(value.subtotal),
    discountAmount: Number(value.discountAmount),
    totalAmount: Number(value.totalAmount),
  };
}

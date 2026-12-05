const uuidPattern = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i;
export function isUuid(value: unknown): value is string { return typeof value === "string" && uuidPattern.test(value); }
export function parseInventoryAdjustment(body: Record<string, unknown>) {
  const productId = body.productId;
  const variantId = body.variantId === "" || body.variantId == null ? null : body.variantId;
  const quantityChange = Number(body.quantityChange);
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  if (!isUuid(productId)) return { error: "Select a valid product." } as const;
  if (variantId !== null && !isUuid(variantId)) return { error: "Select a valid product variant." } as const;
  if (!Number.isSafeInteger(quantityChange) || quantityChange === 0) return { error: "Enter a non-zero whole-number stock change." } as const;
  if (reason.length < 3 || reason.length > 500) return { error: "Enter an adjustment reason between 3 and 500 characters." } as const;
  return { productId, variantId, quantityChange, reason } as const;
}
export function parseOrderStatusUpdate(body: Record<string, unknown>) {
  if (!isUuid(body.orderId)) return { error: "Select a valid order." } as const;
  if (!new Set(["confirmed","processing","shipped","delivered"]).has(String(body.status))) return { error: "Select a valid fulfilment status." } as const;
  const courierName = typeof body.courierName === "string" ? body.courierName.trim() : "";
  const trackingNumber = typeof body.trackingNumber === "string" ? body.trackingNumber.trim() : "";
  const note = typeof body.note === "string" ? body.note.trim() : "";
  if (String(body.status) === "shipped" && (!courierName || !trackingNumber)) return { error: "Courier and tracking number are required before shipping." } as const;
  if (note.length > 500) return { error: "Notes must be under 500 characters." } as const;
  return { orderId: body.orderId, status: String(body.status), courierName, trackingNumber, note } as const;
}

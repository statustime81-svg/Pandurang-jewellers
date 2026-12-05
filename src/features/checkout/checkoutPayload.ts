import type { CheckoutAddress, CheckoutCustomer, CheckoutLine } from "./paymentTypes";

export function toCheckoutPaymentInput(form: {
  fullName: string; email: string; phone: string; address: string; addressLine2?: string;
  city: string; state: string; pincode: string;
}, items: Array<{ productId: string; variantId?: string | null; quantity: number }>): {
  customer: CheckoutCustomer; address: CheckoutAddress; items: CheckoutLine[];
} {
  const customer = {
    name: form.fullName.trim(),
    email: form.email.trim().toLowerCase(),
    phone: form.phone.trim(),
  };
  const address: CheckoutAddress = {
    address_line1: form.address.trim(),
    address_line2: form.addressLine2?.trim() || undefined,
    city: form.city.trim(),
    state: form.state.trim(),
    pincode: form.pincode.trim(),
  };
  const safeItems = items.map((item) => ({
    productId: item.productId,
    variantId: item.variantId || null,
    quantity: Math.floor(Number(item.quantity)),
  }));
  if (!customer.name || !customer.email || !customer.phone || !address.address_line1 || !address.city || !address.state || !/^\d{6}$/.test(address.pincode)) {
    throw new Error("Please complete all required contact and delivery details.");
  }
  if (!safeItems.length || safeItems.some((item) => !item.productId || !Number.isInteger(item.quantity) || item.quantity < 1)) {
    throw new Error("Your cart has an invalid item. Please review it before payment.");
  }
  return { customer, address, items: safeItems };
}

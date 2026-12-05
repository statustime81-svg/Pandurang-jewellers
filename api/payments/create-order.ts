import type { NodeApiRequest, NodeApiResponse } from "../../server/lib/apiTypes.js";
import { serverSupabase } from "../../server/lib/supabaseAdmin.js";
import { createProviderOrder, razorpayConfig, sendJson } from "../../server/lib/razorpayCheckout.js";

export default async function handler(req: NodeApiRequest, res: NodeApiResponse) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed." });
  if (!serverSupabase) return sendJson(res, 503, { error: "Checkout service is not configured." });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body ?? {};
    const authorization = String(req.headers.authorization ?? "");
    const accessToken = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
    if (!accessToken) return sendJson(res, 401, { error: "Sign in before checkout." });
    const { data: authData, error: authError } = await serverSupabase.auth.getUser(accessToken);
    if (authError || !authData.user) return sendJson(res, 401, { error: "Your session expired. Sign in and try again." });
    const customer = body.customer ?? {};
    const address = body.address ?? {};
    const items = body.items;
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const idempotencyKey = String(body.idempotencyKey ?? "");
    const couponCode = String(body.couponCode ?? "").trim().toUpperCase() || null;
    if (couponCode && !/^[A-Z0-9_-]{3,32}$/.test(couponCode)) return sendJson(res, 400, { error: "Coupon code format is invalid." });
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(customer.email ?? ""))) return sendJson(res, 400, { error: "Enter a valid email address." });
    if (String(customer.name ?? "").trim().length < 2 || String(customer.phone ?? "").replace(/\D/g, "").length < 10) return sendJson(res, 400, { error: "Enter your name and a valid phone number." });
    if (!address || !String(address.address_line1 ?? "").trim() || !String(address.city ?? "").trim() || !String(address.state ?? "").trim() || !/^\d{6}$/.test(String(address.pincode ?? ""))) return sendJson(res, 400, { error: "Complete the shipping address and six-digit PIN code." });
    if (!Array.isArray(items) || items.length < 1 || items.length > 20 || items.some((item: any) => !item || typeof item.productId !== "string" || !uuidPattern.test(item.productId) || (item.variantId && !uuidPattern.test(item.variantId)) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10)) return sendJson(res, 400, { error: "One or more cart items are samples or outdated. Refresh the catalogue, remove those items, and add the live products again." });
    if (!/^[a-zA-Z0-9_-]{12,100}$/.test(idempotencyKey)) return sendJson(res, 400, { error: "Refresh checkout and try again." });
    const { error: expireError } = await serverSupabase.rpc("checkout_release_expired_reservations");
    if (expireError) throw new Error("Checkout reservation service is unavailable.");
    const { data, error } = await serverSupabase.rpc("checkout_create_pending_order", {
      p_customer: { name: String(customer.name).trim(), email: String(customer.email).trim().toLowerCase(), phone: String(customer.phone).trim() },
      p_address: { address_line1: String(address.address_line1).trim(), address_line2: String(address.address_line2 ?? "").trim(), city: String(address.city).trim(), state: String(address.state).trim(), pincode: String(address.pincode), country: "India" },
      p_items: items.map((item: any) => ({ productId: item.productId, variantId: item.variantId || null, quantity: item.quantity }))
        .sort((a: any, b: any) => `${a.productId}:${a.variantId ?? ""}`.localeCompare(`${b.productId}:${b.variantId ?? ""}`)),
      p_idempotency_key: idempotencyKey,
      p_user_id: authData.user.id,
      p_coupon_code: couponCode,
    });
    if (error || !data) throw new Error(error?.message || "Could not prepare your order.");
    const { keyId } = razorpayConfig();
    const { data: payment, error: paymentError } = await serverSupabase.from("payments").select("provider_order_id").eq("id", data.paymentId).maybeSingle();
    if (paymentError) throw new Error("Could not load payment attempt.");
    const providerOrder = payment?.provider_order_id
      ? { id: payment.provider_order_id, amount: Math.round(Number(data.amount) * 100), currency: "INR" }
      : await createProviderOrder({ amountPaise: Math.round(Number(data.amount) * 100), receipt: String(data.orderNumber), notes: { order_id: String(data.orderId) } });
    const { error: updateError } = await serverSupabase.from("payments").update({ provider_order_id: providerOrder.id, status: "pending", updated_at: new Date().toISOString() }).eq("id", data.paymentId);
    if (updateError) throw new Error("Payment order was created but could not be linked. Retry using the same checkout session.");
    return sendJson(res, 200, { keyId, razorpayOrderId: providerOrder.id, amount: providerOrder.amount, currency: providerOrder.currency, orderId: data.orderId, orderNumber: data.orderNumber, paymentId: data.paymentId, subtotal: Number(data.subtotal ?? data.totalAmount), discountAmount: Number(data.discountAmount ?? 0), totalAmount: Number(data.totalAmount ?? data.amount), couponCode: data.couponCode ?? null });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not start secure checkout.";
    return sendJson(res, 400, { error: message });
  }
}

import type { NodeApiRequest, NodeApiResponse } from "../../server/lib/apiTypes.js";
import { serverSupabase } from "../../server/lib/supabaseAdmin.js";
import { razorpayConfig, sendJson, verifyCheckoutSignature } from "../../server/lib/razorpayCheckout.js";

export default async function handler(req: NodeApiRequest, res: NodeApiResponse) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed." });
  if (!serverSupabase) return sendJson(res, 503, { error: "Payment verification is not configured." });
  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body ?? {};
    const providerOrderId = String(body.razorpay_order_id ?? "");
    const providerPaymentId = String(body.razorpay_payment_id ?? "");
    const signature = String(body.razorpay_signature ?? "");
    if (!providerOrderId || !providerPaymentId || !signature || !verifyCheckoutSignature(providerOrderId, providerPaymentId, signature)) return sendJson(res, 400, { error: "Payment signature could not be verified." });
    const { data: payment, error: lookupError } = await serverSupabase.from("payments").select("id,order_id,provider_order_id,amount,status,reservation_status").eq("provider_order_id", providerOrderId).maybeSingle();
    if (lookupError || !payment) return sendJson(res, 404, { error: "Payment attempt was not found." });
    if (payment.status === "succeeded") return sendJson(res, 200, { success: true, orderId: payment.order_id });
    if (payment.reservation_status !== "reserved") return sendJson(res, 409, { error: "Checkout expired. Please start a new order." });
    const { error: captureError } = await serverSupabase.rpc("checkout_confirm_razorpay_payment", {
      p_provider_order_id: providerOrderId, p_provider_payment_id: providerPaymentId, p_signature: signature, p_event_id: null,
    });
    if (captureError) throw new Error(captureError.message || "Payment was received but order confirmation is pending.");
    const { data: order } = await serverSupabase.from("orders").select("order_number").eq("id", payment.order_id).maybeSingle();
    return sendJson(res, 200, { success: true, orderId: payment.order_id, orderNumber: order?.order_number ?? null });
  } catch (error) {
    return sendJson(res, 400, { error: error instanceof Error ? error.message : "Could not verify payment." });
  }
}

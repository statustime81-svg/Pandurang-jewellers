import type { NodeApiRequest, NodeApiResponse } from "../../server/lib/apiTypes.js";
import { serverSupabase } from "../../server/lib/supabaseAdmin.js";
import { readRawBody, sendJson, verifyWebhookSignature } from "../../server/lib/razorpayCheckout.js";

export const config = { api: { bodyParser: false } };

export default async function handler(req: NodeApiRequest, res: NodeApiResponse) {
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed." });
  if (!serverSupabase) return sendJson(res, 503, { error: "Webhook service is not configured." });
  try {
    const rawBody = await readRawBody(req);
    const signature = String(req.headers["x-razorpay-signature"] ?? "");
    const eventId = String(req.headers["x-razorpay-event-id"] ?? "");
    if (!eventId || !verifyWebhookSignature(rawBody, signature)) return sendJson(res, 400, { error: "Invalid Razorpay webhook signature." });
    const event = JSON.parse(rawBody);
    const paymentEntity = event.payload?.payment?.entity;
    const providerOrderId = String(paymentEntity?.order_id ?? event.payload?.order?.entity?.id ?? "");
    if (!providerOrderId) return sendJson(res, 200, { received: true, ignored: true });
    if (event.event === "payment.captured" || event.event === "order.paid") {
      if (!paymentEntity?.id) return sendJson(res, 400, { error: "Payment details are missing." });
      const { data: payment, error } = await serverSupabase.from("payments").select("amount,currency").eq("provider_order_id", providerOrderId).maybeSingle();
      if (error || !payment) return sendJson(res, 404, { error: "Payment order not found." });
      if (Number(paymentEntity.amount) !== Math.round(Number(payment.amount) * 100) || paymentEntity.currency !== payment.currency) return sendJson(res, 400, { error: "Webhook amount or currency does not match the order." });
      const { error: confirmError } = await serverSupabase.rpc("checkout_confirm_razorpay_payment", { p_provider_order_id: providerOrderId, p_provider_payment_id: String(paymentEntity.id), p_signature: "webhook-verified", p_event_id: eventId });
      if (confirmError) throw new Error(confirmError.message);
    } else if (event.event === "payment.failed") {
      const { error } = await serverSupabase.rpc("checkout_mark_razorpay_failed", { p_provider_order_id: providerOrderId, p_event_id: eventId });
      if (error) throw new Error(error.message);
    } else {
      const { error } = await serverSupabase.from("payment_webhook_events").upsert({ event_id: eventId, event_type: String(event.event ?? "unknown") }, { onConflict: "event_id", ignoreDuplicates: true });
      if (error) throw new Error("Could not record webhook event.");
    }
    return sendJson(res, 200, { received: true });
  } catch (error) {
    return sendJson(res, 400, { error: error instanceof Error ? error.message : "Webhook processing failed." });
  }
}

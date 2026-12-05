import type { NodeApiRequest, NodeApiResponse } from "../../../server/lib/apiTypes.js";
import { requireRefundAdmin,sendJson } from "../../../server/lib/refundAuth.js";
import { createRazorpayRefund,RazorpayRefundError } from "../../../server/lib/razorpayRefunds.js";
export default async function handler(req:NodeApiRequest,res:NodeApiResponse){
 if(req.method!=="POST")return sendJson(res,405,{error:"Method not allowed."});const auth=await requireRefundAdmin(req);if("error" in auth)return sendJson(res,auth.status ?? 400,{error:auth.error});
 try{
  const body=typeof req.body==="string"?JSON.parse(req.body):req.body??{};const orderId=String(body.orderId??"");const reason=String(body.reason??"").trim();const amount=Number(body.amount);const key=String(body.idempotencyKey??"");const restock=body.restock===true;
  if(!/^[0-9a-f-]{36}$/i.test(orderId)||!Number.isFinite(amount)||amount<=0||reason.length<3||reason.length>500||!/^[a-zA-Z0-9_-]{12,100}$/.test(key))return sendJson(res,400,{error:"Refund amount, reason, order, or request key is invalid."});
  const {data:prepared,error:prepareError}=await auth.client.rpc("admin_prepare_refund",{p_order_id:orderId,p_amount:Math.round(amount*100)/100,p_reason:reason,p_actor_id:auth.user.id,p_idempotency_key:key,p_restock:restock});
  if(prepareError||!prepared)throw new Error(prepareError?.message||"Could not prepare refund.");
  if(prepared.providerRefundId)return sendJson(res,200,{refundId:prepared.refundId,status:prepared.status,providerRefundId:prepared.providerRefundId,alreadyRequested:true});
  if(prepared.alreadyRequested)return sendJson(res,202,{refundId:prepared.refundId,status:prepared.status??"pending",alreadyRequested:true,message:"This refund request is already pending. Check its status before starting another refund."});
  if(!prepared.providerPaymentId)throw new Error("The order has no Razorpay payment reference.");
  try{
   const provider=await createRazorpayRefund({paymentId:String(prepared.providerPaymentId),amountPaise:Math.round(Number(prepared.amount)*100),reason,localRefundId:String(prepared.refundId)});
   const {data:recorded,error:recordError}=await auth.client.rpc("admin_attach_refund",{p_refund_id:prepared.refundId,p_provider_refund_id:provider.id,p_provider_status:provider.status});if(recordError)throw new Error(recordError.message);
   return sendJson(res,200,{refundId:prepared.refundId,status:provider.status,providerRefundId:provider.id,amount:Number(prepared.amount),restockRequested:restock,result:recorded});
  }catch(error){if(error instanceof RazorpayRefundError)await auth.client.rpc("admin_fail_refund",{p_refund_id:prepared.refundId,p_reason:error.message});throw error;}
 }catch(error){return sendJson(res,400,{error:error instanceof Error?error.message:"Could not create the refund."});}
}

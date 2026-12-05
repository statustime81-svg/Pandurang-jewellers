import type { NodeApiRequest, NodeApiResponse } from "../../../server/lib/apiTypes.js";
import { requireRefundAdmin,sendJson } from "../../../server/lib/refundAuth.js";
export default async function handler(req:NodeApiRequest,res:NodeApiResponse){
 if(req.method!=="GET")return sendJson(res,405,{error:"Method not allowed."});const auth=await requireRefundAdmin(req);if("error" in auth)return sendJson(res,auth.status ?? 400,{error:auth.error});
 const status=String(req.query.status??"all");if(!["all","pending","processed","failed"].includes(status))return sendJson(res,400,{error:"Invalid refund status."});
 let query=auth.client.from("refunds").select("*,payments(id,order_id,provider_payment_id,amount,currency,orders(order_number,customer_name,order_status,payment_status))").order("created_at",{ascending:false}).limit(250);if(status!=="all")query=query.eq("status",status);const orderId=String(req.query.orderId??"");if(orderId){if(!/^[0-9a-f-]{36}$/i.test(orderId))return sendJson(res,400,{error:"Order ID is invalid."});query=query.eq("payments.order_id",orderId);}
 const {data,error}=await query;if(error)return sendJson(res,500,{error:"Could not load refunds."});return sendJson(res,200,{refunds:data??[]});
}

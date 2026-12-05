import type { NodeApiRequest, NodeApiResponse } from "../../../server/lib/apiTypes.js";
import { requireRefundAdmin,sendJson } from "../../../server/lib/refundAuth.js";
export default async function handler(req:NodeApiRequest,res:NodeApiResponse){
 if(req.method!=="POST")return sendJson(res,405,{error:"Method not allowed."});
 const auth=await requireRefundAdmin(req);if("error" in auth)return sendJson(res,auth.status ?? 400,{error:auth.error});
 try{const body=typeof req.body==="string"?JSON.parse(req.body):req.body??{};const orderId=String(body.orderId??"");const reason=String(body.reason??"").trim();if(!/^[0-9a-f-]{36}$/i.test(orderId)||reason.length<3||reason.length>500)return sendJson(res,400,{error:"Choose an order and enter a cancellation reason."});const {data,error}=await auth.client.rpc("admin_cancel_order",{p_order_id:orderId,p_reason:reason,p_actor_id:auth.user.id});if(error)throw new Error(error.message);return sendJson(res,200,{success:true,result:data});}catch(error){return sendJson(res,400,{error:error instanceof Error?error.message:"Could not cancel this order."});}
}

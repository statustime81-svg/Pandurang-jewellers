import type { NodeApiRequest, NodeApiResponse } from "../../../server/lib/apiTypes.js";
import { authenticateAdmin,sendJson } from "../../../server/lib/reviewAuth.js";
export default async function handler(req:NodeApiRequest,res:NodeApiResponse){
 if(req.method!=="PATCH")return sendJson(res,405,{error:"Method not allowed."});
 const auth=await authenticateAdmin(req);if("error" in auth)return sendJson(res,auth.status ?? 400,{error:auth.error});
 const id=String(req.query.id??"");if(!/^[0-9a-f-]{36}$/i.test(id))return sendJson(res,400,{error:"Review ID is invalid."});
 try{
  const body=typeof req.body==="string"?JSON.parse(req.body):req.body??{};const status=String(body.status??"");const note=String(body.note??"").trim().slice(0,300);
  if(!["approved","rejected"].includes(status))return sendJson(res,400,{error:"Choose approve or reject."});
  const {data,error}=await auth.client.rpc("admin_moderate_product_review",{p_review_id:id,p_status:status,p_note:note,p_actor_id:auth.user.id});
  if(error)return sendJson(res,400,{error:error.message||"Could not update review status."});if(!data)return sendJson(res,404,{error:"Review was not found."});
  return sendJson(res,200,{review:data});
 }catch(error){return sendJson(res,400,{error:error instanceof Error?error.message:"Invalid moderation request."});}
}

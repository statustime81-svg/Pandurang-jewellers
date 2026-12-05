import type { NodeApiRequest, NodeApiResponse } from "../../../server/lib/apiTypes.js";
import { authenticateAdmin,sendJson } from "../../../server/lib/reviewAuth.js";
export default async function handler(req:NodeApiRequest,res:NodeApiResponse){
 if(req.method!=="GET")return sendJson(res,405,{error:"Method not allowed."});
 const auth=await authenticateAdmin(req);if("error" in auth)return sendJson(res,auth.status ?? 400,{error:auth.error});
 const status=String(req.query.status??"pending");if(!["pending","approved","rejected","all"].includes(status))return sendJson(res,400,{error:"Invalid review status filter."});
 let query=auth.client.from("product_reviews").select("id,product_id,user_id,rating,title,content,display_name,verified_purchase,approval_status,moderation_note,moderated_at,created_at,products(name,slug)").order("created_at",{ascending:false}).limit(200);
 if(status!=="all")query=query.eq("approval_status",status);
 const {data,error}=await query;if(error)return sendJson(res,500,{error:"Could not load product reviews."});
 return sendJson(res,200,{reviews:data??[]});
}

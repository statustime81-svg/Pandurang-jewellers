import type { NodeApiRequest, NodeApiResponse } from "../../server/lib/apiTypes.js";
import { serverSupabase } from "../../server/lib/supabaseAdmin.js";
import { getBearerToken, formatCouponQuote, parseCouponRequest } from "../../server/lib/couponPricing.js";
import { sendJson } from "../../server/lib/razorpayCheckout.js";

export default async function handler(req: NodeApiRequest,res: NodeApiResponse){
  if(req.method!=="POST") return sendJson(res,405,{error:"Method not allowed."});
  if(!serverSupabase) return sendJson(res,503,{error:"Coupon service is not configured."});
  try{
    const token=getBearerToken(req);if(!token)return sendJson(res,401,{error:"Sign in before applying a coupon."});
    const {data:auth,error:authError}=await serverSupabase.auth.getUser(token);if(authError||!auth.user)return sendJson(res,401,{error:"Your session expired. Sign in again."});
    const body=typeof req.body==="string"?JSON.parse(req.body):req.body??{};
    const request=parseCouponRequest(body);
    const {data,error}=await serverSupabase.rpc("checkout_quote_cart",{p_items:request.items,p_coupon_code:request.code});
    if(error) return sendJson(res,422,{error:error.message||"This coupon cannot be applied to your cart."});
    return sendJson(res,200,formatCouponQuote(data));
  }catch(error){return sendJson(res,400,{error:error instanceof Error?error.message:"Could not validate this coupon."});}
}

import type { NodeApiRequest, NodeApiResponse } from "../../server/lib/apiTypes.js";
import { authenticateUser,sendJson } from "../../server/lib/reviewAuth.js";

export default async function handler(req:NodeApiRequest,res:NodeApiResponse){
 if(req.method!=="POST")return sendJson(res,405,{error:"Method not allowed."});
 const auth=await authenticateUser(req);if("error" in auth)return sendJson(res,auth.status ?? 400,{error:auth.error});
 try{
  const body=typeof req.body==="string"?JSON.parse(req.body):req.body??{};
  const productId=String(body.productId??"");const rating=Number(body.rating);const title=String(body.title??"").trim();const content=String(body.content??"").trim();
  if(!/^[0-9a-f-]{36}$/i.test(productId)||!Number.isInteger(rating)||rating<1||rating>5||content.length<10||content.length>2000||title.length>100)return sendJson(res,400,{error:"Enter a rating and a review between 10 and 2,000 characters."});
  const {data:orders,error:ordersError}=await auth.client.from("orders").select("id").eq("user_id",auth.user.id).eq("payment_status","paid").eq("order_status","delivered").limit(100);
  if(ordersError)return sendJson(res,500,{error:"Could not verify your purchase history."});
  const orderIds=(orders??[]).map(order=>order.id);if(!orderIds.length)return sendJson(res,403,{error:"Reviews are available after a paid order is delivered."});
  const {data:purchase,error:purchaseError}=await auth.client.from("order_items").select("id").eq("product_id",productId).in("order_id",orderIds).limit(1).maybeSingle();
  if(purchaseError)return sendJson(res,500,{error:"Could not verify that this item was purchased."});
  if(!purchase)return sendJson(res,403,{error:"You can review only a product delivered in your order."});
  const {data:profile}=await auth.client.from("profiles").select("full_name").eq("id",auth.user.id).maybeSingle();
  const displayName=String(profile?.full_name||"Verified customer").trim().slice(0,80);
  const {data,error}=await auth.client.from("product_reviews").insert({product_id:productId,user_id:auth.user.id,rating,title:title||null,content,display_name:displayName,verified_purchase:true,approval_status:"pending"}).select("id,product_id,rating,title,content,display_name,verified_purchase,approval_status,created_at").single();
  if(error){if(error.code==="23505")return sendJson(res,409,{error:"You have already submitted a review for this product."});return sendJson(res,400,{error:error.message||"Could not submit your review."});}
  return sendJson(res,201,{review:data,message:"Your review was submitted for approval."});
 }catch(error){return sendJson(res,400,{error:error instanceof Error?error.message:"Invalid review request."});}
}

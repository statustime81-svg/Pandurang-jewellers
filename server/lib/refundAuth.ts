import type { NodeApiRequest, NodeApiResponse } from "./apiTypes.js";
import { serverSupabase } from "./supabaseAdmin.js";
export function sendJson(res:NodeApiResponse,status:number,body:unknown){return res.status(status).setHeader("Cache-Control","no-store").json(body);}
export async function requireRefundAdmin(req:NodeApiRequest){
 if(!serverSupabase)return {error:"Refund service is not configured.",status:503 as const};
 const token=String(req.headers.authorization??"").match(/^Bearer\s+(.+)$/i)?.[1];if(!token)return {error:"Administrator sign-in is required.",status:401 as const};
 const {data:auth,error:authError}=await serverSupabase.auth.getUser(token);if(authError||!auth.user)return {error:"Session expired. Sign in again.",status:401 as const};
 // Use the already configured server client for this lookup. An anon client
 // without the user's JWT is subject to profile RLS and can falsely return no row.
 const {data:profile,error}=await serverSupabase.from("profiles").select("role,is_active").eq("id",auth.user.id).maybeSingle();
 if(error)return {error:"Could not verify administrator permissions.",status:500 as const};if(!profile||profile.role!=="admin"||!profile.is_active)return {error:"Administrator access is required.",status:403 as const};
 return {client:serverSupabase,user:auth.user};
}

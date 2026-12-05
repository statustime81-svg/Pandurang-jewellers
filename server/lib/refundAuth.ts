import type { VercelRequest,VercelResponse } from "@vercel/node";
import { createClient } from "@supabase/supabase-js";
import { serverSupabase } from "./supabaseAdmin";
export function sendJson(res:VercelResponse,status:number,body:unknown){return res.status(status).setHeader("Cache-Control","no-store").json(body);}
export async function requireRefundAdmin(req:VercelRequest){
 if(!serverSupabase)return {error:"Refund service is not configured.",status:503 as const};
 const token=String(req.headers.authorization??"").match(/^Bearer\s+(.+)$/i)?.[1];if(!token)return {error:"Administrator sign-in is required.",status:401 as const};
 const {data:auth,error:authError}=await serverSupabase.auth.getUser(token);if(authError||!auth.user)return {error:"Session expired. Sign in again.",status:401 as const};
 const url=process.env.SUPABASE_URL;const anon=process.env.VITE_SUPABASE_ANON_KEY;if(!url||!anon)return {error:"Admin role verification is not configured.",status:503 as const};
 const authClient=createClient(url,anon,{auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}});
 const {data:profile,error}=await authClient.from("profiles").select("role,is_active").eq("id",auth.user.id).maybeSingle();
 if(error)return {error:"Could not verify administrator permissions.",status:500 as const};if(!profile||profile.role!=="admin"||!profile.is_active)return {error:"Administrator access is required.",status:403 as const};
 return {client:serverSupabase,user:auth.user};
}

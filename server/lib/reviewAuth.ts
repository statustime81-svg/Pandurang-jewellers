import type { NodeApiRequest, NodeApiResponse } from "./apiTypes.js";
import { createClient } from "@supabase/supabase-js";
import { serverSupabase } from "./supabaseAdmin.js";

export function sendJson(res:NodeApiResponse,status:number,payload:unknown){return res.status(status).setHeader("Cache-Control","no-store").json(payload);}
export async function authenticateUser(req:NodeApiRequest){
 if(!serverSupabase)return {error:"Review service is not configured.",status:503 as const};
 const authorization=String(req.headers.authorization??"");const token=authorization.match(/^Bearer\s+(.+)$/i)?.[1];
 if(!token)return {error:"Sign in is required.",status:401 as const};
 const {data,error}=await serverSupabase.auth.getUser(token);if(error||!data.user)return {error:"Your session is invalid or has expired.",status:401 as const};
 return {client:serverSupabase,user:data.user};
}
export async function authenticateAdmin(req:NodeApiRequest){
 const auth=await authenticateUser(req);if("error" in auth)return auth;
 const url=process.env.SUPABASE_URL||process.env.VITE_SUPABASE_URL;const anon=process.env.SUPABASE_ANON_KEY||process.env.VITE_SUPABASE_ANON_KEY;
 if(!url||!anon)return {error:"Supabase server configuration is incomplete.",status:503 as const};
 const client=createClient(url,anon,{auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}});
 const {data,error}=await client.from("profiles").select("role,is_active").eq("id",auth.user.id).maybeSingle();
 if(error)return {error:"Could not verify administrator access.",status:500 as const};
 if(!data||data.role!=="admin"||!data.is_active)return {error:"Administrator access is required.",status:403 as const};
 return {client:auth.client,user:auth.user};
}

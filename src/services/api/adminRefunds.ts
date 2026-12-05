import { supabase } from "../../lib/supabase/client";
import type { RefundCreateInput,RefundRecord,RefundStatus } from "../../types/refund";
async function request<T>(path:string,options:RequestInit={}):Promise<T>{
 const {data}=await supabase?.auth.getSession()??{data:{session:null}};const token=data.session?.access_token;if(!token)throw new Error("Administrator sign-in is required.");
 const response=await fetch(path,{...options,headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`,...options.headers}});const body=await response.json().catch(()=>({}));if(!response.ok)throw new Error(body.error||"Refund request failed.");return body as T;
}
export async function listAdminRefunds(status:RefundStatus|"all"="all",orderId?:string){const query=new URLSearchParams({status});if(orderId)query.set("orderId",orderId);const result=await request<{refunds:RefundRecord[]}>(`/api/admin/refunds?${query}`);return result.refunds;}
export function createAdminRefund(input:RefundCreateInput){return request<{refundId:string;status:RefundStatus;providerRefundId:string|null;amount:number;restockRequested:boolean;result?:unknown}>("/api/admin/refunds/create",{method:"POST",body:JSON.stringify(input)});}
export function cancelAdminOrder(orderId:string,reason:string){return request<{success:true;result:unknown}>("/api/admin/orders/cancel",{method:"POST",body:JSON.stringify({orderId,reason})});}

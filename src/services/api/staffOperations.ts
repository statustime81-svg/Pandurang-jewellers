import { supabase } from "../../lib/supabase/client";
import type { StaffInventoryItem, StaffOrder } from "../../types/staffOperations";

async function request<T>(url:string,method="GET",body?:unknown){
 if(!supabase)return{data:null as T|null,error:"Supabase is not configured."};
 const{data:session,error:sessionError}=await supabase.auth.getSession();const token=session.session?.access_token;
 if(sessionError||!token)return{data:null as T|null,error:sessionError?.message??"Please sign in again."};
 try{const response=await fetch(url,{method,headers:{Authorization:"Bearer "+token,...(body?{"Content-Type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{})});const result=await response.json() as{data?:T;error?:string};return response.ok?{data:result.data??null,error:null}:{data:null,error:result.error??"Operations request failed."};}catch{return{data:null,error:"Could not reach the local Node API. Check the Vite terminal and .env.local settings."};}
}
export const listStaffOrders=(search="")=>request<StaffOrder[]>("/api/operations/orders?search="+encodeURIComponent(search));
export const updateStaffOrder=(body:{orderId:string;status:string;note?:string;courierName?:string;trackingNumber?:string})=>request<{updated:boolean;orderId:string}>("/api/operations/orders","POST",body);
export const listStaffInventory=()=>request<StaffInventoryItem[]>("/api/operations/inventory");
export const adjustStaffInventory=(body:{productId:string;variantId:string|null;quantityChange:number;reason:string})=>request<{product_id:string;variant_id:string|null;new_stock:number}>("/api/operations/inventory","POST",body);

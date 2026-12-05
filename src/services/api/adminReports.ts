import {supabase} from "../../lib/supabase/client";
import type {LowStockProduct,OverviewReport,SalesReport} from "../../types/adminReports";
async function request<T>(url:string){if(!supabase)return{data:null as T|null,error:"Supabase is not configured."};const{data:session,error:sessionError}=await supabase.auth.getSession();const token=session.session?.access_token;if(sessionError||!token)return{data:null as T|null,error:sessionError?.message??"Please sign in again."};try{const response=await fetch(url,{headers:{Authorization:"Bearer "+token}});const result=await response.json() as{data?:T;error?:string};return response.ok?{data:result.data??null,error:null}:{data:null,error:result.error??"Reports could not be loaded."};}catch{return{data:null,error:"Could not reach the reports API. Use Vercel Dev locally."};}}
export const getOverviewReport=()=>request<OverviewReport>("/api/admin/reports/overview");
export const getSalesReport=(start:string,end:string)=>request<SalesReport>(`/api/admin/reports/sales?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`);
export const getLowStockReport=()=>request<LowStockProduct[]>("/api/admin/reports/inventory");

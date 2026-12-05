import { supabase } from "../../lib/supabase/client";
import type { ProductReview,ReviewStatus } from "../../types/review";
async function request<T>(path:string,options:RequestInit={}):Promise<T>{
 const {data}=await supabase?.auth.getSession()??{data:{session:null}};const token=data.session?.access_token;if(!token)throw new Error("Administrator sign-in is required.");
 const response=await fetch(path,{...options,headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`,...options.headers}});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||"Review moderation request failed.");return result as T;
}
export async function listAdminReviews(status:ReviewStatus|"all"="pending"){const result=await request<{reviews:ProductReview[]}>(`/api/admin/reviews?status=${encodeURIComponent(status)}`);return result.reviews;}
export async function moderateReview(id:string,status:Extract<ReviewStatus,"approved"|"rejected">,note=""){return request<{review:ProductReview}>(`/api/admin/reviews/${encodeURIComponent(id)}`,{method:"PATCH",body:JSON.stringify({status,note})});}

import { supabase } from "../../lib/supabase/client";
import type { ProductReview,ProductReviewSummary,SubmitReviewInput } from "../../types/review";
const columns="id,product_id,rating,title,content,display_name,verified_purchase,created_at";
export async function listApprovedProductReviews(productId:string):Promise<ProductReviewSummary>{
 if(!supabase)return {averageRating:0,reviewCount:0,reviews:[]};
 const {data,error}=await supabase.from("product_reviews").select(columns).eq("product_id",productId).eq("approval_status","approved").order("created_at",{ascending:false}).limit(50);
 if(error)throw new Error(error.message||"Could not load reviews.");const reviews=(data??[]) as ProductReview[];const average=reviews.length?reviews.reduce((sum,item)=>sum+Number(item.rating),0)/reviews.length:0;
 return {averageRating:Number(average.toFixed(1)),reviewCount:reviews.length,reviews};
}
export async function submitProductReview(input:SubmitReviewInput){
 const {data}=await supabase?.auth.getSession()??{data:{session:null}};const token=data.session?.access_token;if(!token)throw new Error("Sign in to submit a review.");
 const response=await fetch("/api/reviews/submit",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},credentials:"same-origin",body:JSON.stringify(input)});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||"Could not submit your review.");return result as {review:ProductReview;message:string};
}

import { supabase } from "../../lib/supabase/client";
import type { CouponQuote, CouponQuoteInput } from "../../features/checkout/couponTypes";

export async function validateCoupon(input:CouponQuoteInput):Promise<CouponQuote>{
  const {data}=await supabase?.auth.getSession()??{data:{session:null}};
  const token=data.session?.access_token;
  if(!token)throw new Error("Sign in before applying a coupon.");
  const response=await fetch("/api/coupons/validate",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${token}`},credentials:"same-origin",body:JSON.stringify(input)});
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||"This coupon cannot be applied.");
  return result as CouponQuote;
}

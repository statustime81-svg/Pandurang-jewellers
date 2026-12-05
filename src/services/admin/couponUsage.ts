import { supabase } from "../../lib/supabase/client";
import type { CouponSummary,CouponUsageRow } from "../../types/coupon";
export async function listCouponUsageSummary():Promise<CouponUsageRow[]>{
 if(!supabase)throw new Error("Supabase is not configured.");
 const {data,error}=await supabase.from("coupons").select("id,code,description,discount_type,discount_value,max_discount,minimum_order_value,starts_at,ends_at,usage_limit,usage_count,is_active,is_combinable").order("created_at",{ascending:false});
 if(error)throw new Error(error.message||"Could not load coupon usage.");
 const now=Date.now();return (data??[]).map((row:any)=>{const coupon:CouponSummary={...row,discount_value:Number(row.discount_value),max_discount:row.max_discount==null?null:Number(row.max_discount),minimum_order_value:Number(row.minimum_order_value),usage_count:Number(row.usage_count??0)};const used=coupon.usage_count;const limit=coupon.usage_limit;return {...coupon,usage_percent:limit?Math.min(100,Math.round(used/limit*100)):0,remaining_uses:limit==null?null:Math.max(0,limit-used),currently_valid:coupon.is_active&&(!coupon.starts_at||new Date(coupon.starts_at).getTime()<=now)&&(!coupon.ends_at||new Date(coupon.ends_at).getTime()>now)&&(limit==null||used<limit)};});
}

import { supabase } from "../../lib/supabase/client";
import type { CreatePaymentOrderInput, CreatePaymentOrderResult } from "../../features/checkout/paymentTypes";
async function postJson<T>(path:string,body:unknown):Promise<T>{
 const {data}=await supabase?.auth.getSession()??{data:{session:null}};const token=data.session?.access_token;
 const response=await fetch(path,{method:"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:`Bearer ${token}`}:{})},credentials:"same-origin",body:JSON.stringify(body)});
 const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error||"Payment service could not complete the request.");return result as T;
}
export function createPaymentOrder(input:CreatePaymentOrderInput){return postJson<CreatePaymentOrderResult>("/api/payments/create-order",input);}
export function verifyPayment(input:{razorpay_order_id:string;razorpay_payment_id:string;razorpay_signature:string}){return postJson<{success:true;orderId:string;orderNumber:string|null}>("/api/payments/verify",input);}

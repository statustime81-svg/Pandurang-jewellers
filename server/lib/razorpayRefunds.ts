import { razorpayConfig } from "./razorpayCheckout.js";
export class RazorpayRefundError extends Error { definite=true; }
export async function createRazorpayRefund(input:{paymentId:string;amountPaise:number;reason:string;localRefundId:string}){
 const {keyId,keySecret}=razorpayConfig();
 let response:Response;
 try{response=await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(input.paymentId)}/refund`,{method:"POST",headers:{Authorization:`Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,"Content-Type":"application/json"},body:JSON.stringify({amount:input.amountPaise,notes:{reason:input.reason.slice(0,200),internal_refund_id:input.localRefundId}})});}catch{throw new Error("Razorpay did not respond. The request is left pending so it is not accidentally sent twice.");}
 const data=await response.json().catch(()=>({}));if(!response.ok)throw new RazorpayRefundError(data.error?.description||"Razorpay declined the refund request.");
 if(typeof data.id!=="string"||Number(data.amount)!==input.amountPaise)throw new Error("Razorpay response is incomplete. Check the provider dashboard before retrying.");
 const status=data.status==="processed"?"processed":data.status==="failed"?"failed":"pending";
 return {id:data.id,status,amount:Number(data.amount),currency:String(data.currency??"INR")};
}

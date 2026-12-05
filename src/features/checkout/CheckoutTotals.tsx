import type { CouponQuote } from "./couponTypes";
const money=(amount:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(amount);
export default function CheckoutTotals({subtotal,quote}:{subtotal:number;quote?:CouponQuote|null}){
 const base=quote?.subtotal??subtotal;const discount=quote?.discountAmount??0;const total=quote?.totalAmount??subtotal;
 return <dl className="space-y-3 text-sm"><div className="flex justify-between"><dt className="text-[#777168]">Subtotal</dt><dd>{money(base)}</dd></div>{discount>0&&<div className="flex justify-between"><dt className="text-[#777168]">Coupon discount</dt><dd className="text-emerald-800">−{money(discount)}</dd></div>}<div className="flex justify-between border-t border-[#ded6ca] pt-3 font-semibold text-[#641b2a]"><dt>Payable total</dt><dd>{money(total)}</dd></div><p className="text-[10px] leading-5 text-[#777168]">Final price and coupon eligibility are rechecked securely by the server before payment.</p></dl>;
}

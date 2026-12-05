import type { CheckoutLine } from "./paymentTypes";
export type CouponQuoteInput={code:string;items:CheckoutLine[]};
export type CouponQuote={valid:true;code:string;couponId:string;subtotal:number;discountAmount:number;totalAmount:number};
export type CouponState={status:"idle"|"loading"|"applied"|"error";code:string;quote:CouponQuote|null;error:string};

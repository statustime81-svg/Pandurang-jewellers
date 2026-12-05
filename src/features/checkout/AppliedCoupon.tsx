import { BadgeCheck } from "lucide-react";
import type { CouponQuote } from "./couponTypes";
const money=(amount:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(amount);
export default function AppliedCoupon({quote}:{quote:CouponQuote}){return <div className="flex items-center justify-between gap-3 border border-emerald-900/15 bg-emerald-50/70 px-3 py-3"><p className="flex items-center gap-2 font-sans text-xs text-emerald-900"><BadgeCheck size={15}/> Code {quote.code} applied</p><span className="font-sans text-xs text-emerald-900">−{money(quote.discountAmount)}</span></div>;}

import { useCallback, useState } from "react";
import type { CheckoutLine } from "./paymentTypes";
import type { CouponState } from "./couponTypes";
import { normalizeCouponCode, isCouponCodeFormatValid } from "./couponValidation";
import { validateCoupon } from "../../services/api/coupons";

export function useCoupon(items:CheckoutLine[]){
  const [state,setState]=useState<CouponState>({status:"idle",code:"",quote:null,error:""});
  const setCode=useCallback((code:string)=>setState(current=>({...current,code,quote:null,status:"idle",error:""})),[]);
  const apply=useCallback(async()=>{
    const code=normalizeCouponCode(state.code);
    if(!isCouponCodeFormatValid(code)){setState(current=>({...current,status:"error",error:"Enter a valid coupon code."}));return;}
    setState(current=>({...current,status:"loading",code,quote:null,error:""}));
    try{const quote=await validateCoupon({code,items});setState({status:"applied",code,quote,error:""});}
    catch(error){setState(current=>({...current,status:"error",quote:null,error:error instanceof Error?error.message:"Coupon validation failed."}));}
  },[items,state.code]);
  const remove=useCallback(()=>setState({status:"idle",code:"",quote:null,error:""}),[]);
  return {...state,setCode,apply,remove};
}

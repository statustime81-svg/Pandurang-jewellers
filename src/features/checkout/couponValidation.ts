export function normalizeCouponCode(value:string){return value.trim().replace(/\s+/g,"").toUpperCase();}
export function isCouponCodeFormatValid(value:string){return /^[A-Z0-9_-]{3,32}$/.test(normalizeCouponCode(value));}
export function couponSavingsLabel(discount:number){return discount>0?`You save ${new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(discount)}`:"No discount applied";}

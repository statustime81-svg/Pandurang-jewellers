export type CouponDiscountType="fixed"|"percentage";
export type CouponSummary={id:string;code:string;description:string|null;discount_type:CouponDiscountType;discount_value:number;max_discount:number|null;minimum_order_value:number;starts_at:string|null;ends_at:string|null;usage_limit:number|null;usage_count:number;is_active:boolean;is_combinable:boolean};
export type CouponUsageRow=CouponSummary&{usage_percent:number;remaining_uses:number|null;currently_valid:boolean};

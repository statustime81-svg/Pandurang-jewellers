export type CheckoutCustomer={name:string;email:string;phone:string};
export type CheckoutAddress={address_line1:string;address_line2?:string;city:string;state:string;pincode:string};
export type CheckoutLine={productId:string;variantId?:string|null;quantity:number};
export type CreatePaymentOrderInput={customer:CheckoutCustomer;address:CheckoutAddress;items:CheckoutLine[];idempotencyKey:string;couponCode?:string|null};
export type CreatePaymentOrderResult={keyId:string;razorpayOrderId:string;amount:number;currency:"INR";orderId:string;orderNumber:string;paymentId:string;subtotal:number;discountAmount:number;totalAmount:number;couponCode:string|null};

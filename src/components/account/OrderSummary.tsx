import type { CustomerOrder } from "../../types/customerOrder";
const money=(value:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value);
export default function OrderSummary({order}:{order:CustomerOrder}) {
  return <dl className="space-y-3 font-sans text-[11px]">
    <div className="flex justify-between gap-3"><dt className="text-[#777168]">Subtotal</dt><dd className="text-[#302d29]">{money(Number(order.subtotal))}</dd></div>
    {Number(order.discount_amount)>0 && <div className="flex justify-between gap-3"><dt className="text-[#777168]">Discount</dt><dd className="text-[#6e7959]">−{money(Number(order.discount_amount))}</dd></div>}
    {Number(order.shipping_amount)>0 && <div className="flex justify-between gap-3"><dt className="text-[#777168]">Shipping</dt><dd className="text-[#302d29]">{money(Number(order.shipping_amount))}</dd></div>}
    {Number(order.tax_amount)>0 && <div className="flex justify-between gap-3"><dt className="text-[#777168]">Tax</dt><dd className="text-[#302d29]">{money(Number(order.tax_amount))}</dd></div>}
    <div className="flex justify-between border-t border-[#ded5c6] pt-3 font-medium"><dt className="text-[#551622]">Total paid / due</dt><dd className="pj-display text-base text-[#551622]">{money(Number(order.total_amount))}</dd></div>
  </dl>;
}

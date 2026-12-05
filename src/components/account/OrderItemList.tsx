import type { CustomerOrderItem } from "../../types/customerOrder";
import { orderItemName, orderItemPrice, orderItemSku } from "../../types/customerOrder";
import { Gem } from "lucide-react";
const money=(value:number)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:0}).format(value);
export default function OrderItemList({items}:{items:CustomerOrderItem[]}) {
  return <div className="divide-y divide-[#eee8de]">{items.map((item)=><div key={item.id} className="group/item flex items-center justify-between gap-4 py-4 transition-colors hover:bg-[#fbf8f2]">
    <div className="flex min-w-0 items-center gap-3">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center bg-[radial-gradient(ellipse_at_50%_45%,#fffdf7_0%,#f1e7d5_74%,#e6d8bf_100%)] text-[#9a7942] transition-transform duration-300 group-hover/item:scale-105"><Gem size={20} strokeWidth={1.2}/></span>
      <div className="min-w-0"><p className="truncate font-sans text-xs font-medium text-[#302d29]">{orderItemName(item)}</p><p className="mt-1 font-sans text-[9px] text-[#777168]">SKU {orderItemSku(item)} · Qty {item.quantity}</p></div>
    </div>
    <p className="shrink-0 font-sans text-xs font-medium text-[#551622]">{money(Number(item.line_total) || orderItemPrice(item)*item.quantity)}</p>
  </div>)}</div>;
}

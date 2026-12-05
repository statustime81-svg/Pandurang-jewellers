import { Link } from "react-router";
import { ArrowUpRight, Check, Gem, PackageCheck } from "lucide-react";
import type { CustomerOrder } from "../../types/customerOrder";
import { orderItemName } from "../../types/customerOrder";
import OrderStatusBadge from "./OrderStatusBadge";
import PaymentStatusBadge from "./PaymentStatusBadge";

const money = (value: number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
const steps = ["Placed", "Confirmed", "Shipped", "Delivered"];

function activeOrderStep(status: CustomerOrder["order_status"]) {
  if (status === "delivered") return 3;
  if (status === "shipped") return 2;
  if (status === "confirmed" || status === "processing") return 1;
  return 0;
}

export default function OrderCard({ order }: { order: CustomerOrder }) {
  const date = order.placed_at ?? order.created_at;
  const itemCount = order.order_items?.reduce((sum, item) => sum + Number(item.quantity || 0), 0) ?? 0;
  const activeStep = activeOrderStep(order.order_status);
  const isCancelled = order.order_status === "cancelled";

  return (
    <article className="group/order overflow-hidden border border-[#e8e0d4] bg-white/75 shadow-[0_6px_20px_rgba(52,39,24,0.025)] transition-all duration-300 hover:-translate-y-1 hover:border-[#cbb581] hover:bg-white hover:shadow-[0_16px_35px_rgba(52,39,24,0.08)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee8de] bg-[#f8f5ef] px-4 py-3 sm:px-5">
        <div>
          <p className="text-[9px] font-medium tracking-[0.15em] text-[#7b6340]">ORDER {order.order_number}</p>
          <p className="mt-1 text-[9px] text-[#777168]">{date ? new Date(date).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "Date unavailable"}</p>
        </div>
        <OrderStatusBadge status={order.order_status} />
      </div>

      <div className="grid gap-4 p-4 sm:grid-cols-[84px_minmax(0,1fr)_150px] sm:items-center sm:gap-5 sm:p-5">
        <div className="relative flex aspect-square w-[84px] items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,#fffdf7_0%,#f1e7d5_74%,#e6d8bf_100%)] text-[#9a7942]">
          <span className="absolute inset-2 border border-[#c8a75f]/40 transition-all duration-500 group-hover/order:inset-1" />
          <Gem size={30} strokeWidth={1.15} className="relative transition-transform duration-500 group-hover/order:scale-110 group-hover/order:rotate-3" />
          <span className="absolute bottom-1 text-[6px] tracking-[0.14em] text-[#80673e]">PANDURANG</span>
        </div>

        <div className="min-w-0">
          <p className="text-[9px] tracking-[0.16em] text-[#9b8055]">YOUR JEWELLERY</p>
          <h2 className="mt-1 truncate text-sm font-medium text-[#302d29]">{order.order_items?.[0] ? orderItemName(order.order_items[0]) : "Your jewellery selection"}</h2>
          <p className="mt-1 text-[10px] text-[#777168]">{itemCount} {itemCount === 1 ? "piece" : "pieces"}{(order.order_items?.length ?? 0) > 1 ? ` · ${order.order_items.length} styles` : ""}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#eee8de] pt-3">
            <span className="text-[9px] text-[#746e64]">Payment</span><PaymentStatusBadge status={order.payment_status} />
          </div>
          {!isCancelled && (
            <div className="mt-4 max-w-lg">
              <div className="relative grid grid-cols-4 gap-1">
                <span className="absolute left-[7%] right-[7%] top-1 h-px bg-[#e2dacb]" />
                <span className="absolute left-[7%] top-1 h-px bg-[#9a7942] transition-all duration-700" style={{ width: `${(activeStep / 3) * 86}%` }} />
                {steps.map((step, index) => (
                  <span key={step} className="relative flex flex-col items-center text-center">
                    <span className={`flex h-2 w-2 items-center justify-center rounded-full border transition-all duration-500 ${index <= activeStep ? "border-[#641b2a] bg-[#641b2a] text-white" : "border-[#c9bea9] bg-white"}`}>
                      {index < activeStep && <Check size={6} strokeWidth={3} />}
                    </span>
                    <span className={`mt-1.5 text-[7px] ${index === activeStep ? "font-semibold text-[#5b1624]" : "text-[#898173]"}`}>{step}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#eee8de] pt-3 sm:flex-col sm:items-end sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          <div className="text-left sm:text-right">
            <p className="text-[8px] tracking-[0.16em] text-[#8a7d65]">ORDER TOTAL</p>
            <p className="pj-display mt-1 text-xl text-[#551622]">{money(Number(order.total_amount))}</p>
          </div>
          <Link className="group/detail inline-flex items-center gap-1.5 text-[9px] font-medium tracking-[0.1em] text-[#641b2a] transition-colors hover:text-[#9b7040] sm:mt-5" to={`/account/orders/${order.id}`}>
            <PackageCheck size={13} /> VIEW DETAILS <ArrowUpRight size={13} className="transition-transform duration-300 group-hover/detail:translate-x-0.5 group-hover/detail:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

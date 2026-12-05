import type { ReactNode } from "react";
import type { AdminOrderRecord } from "../../types/order";

type Props = { order: AdminOrderRecord; onClose: () => void; children?: ReactNode };
const formatINR = (value: number) => value.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

export default function OrderDetailsPanel({ order, onClose, children }: Props) {
  const address = order.shipping_address ?? {};
  return <div className="fixed inset-0 z-[80] flex justify-end bg-charcoal/40" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
    <aside aria-label={"Order " + order.order_number + " details"} aria-modal="true" className="h-full w-full max-w-2xl overflow-y-auto bg-ivory p-5 shadow-xl sm:p-8" role="dialog">
      <div className="flex items-start justify-between gap-4"><div><p className="font-sans text-[0.6rem] uppercase tracking-[0.18em] text-champagne">Order details</p><h2 className="mt-2 font-display text-3xl">{order.order_number}</h2></div><button aria-label="Close order details" className="border border-charcoal/20 px-3 py-2 text-sm" onClick={onClose} type="button">Close</button></div>
      <div className="mt-6 grid gap-5 border-y border-charcoal/10 py-5 sm:grid-cols-2">
        <div><p className="text-[0.6rem] uppercase tracking-widest text-charcoal/45">Customer</p><p className="mt-2 text-sm">{order.customer_name}</p><p className="mt-1 text-xs text-charcoal/60">{order.customer_email}</p><p className="mt-1 text-xs text-charcoal/60">{order.customer_phone}</p></div>
        <div><p className="text-[0.6rem] uppercase tracking-widest text-charcoal/45">Ship to</p><p className="mt-2 text-sm">{[address.line1, address.line2, address.city, address.state, address.postal_code].filter(Boolean).join(", ")}</p><p className="mt-1 text-xs text-charcoal/60">{address.country ?? "India"}</p></div>
      </div>
      <h3 className="mt-6 font-display text-2xl">Purchased pieces</h3>
      <div className="mt-3 divide-y divide-charcoal/10 border-y border-charcoal/10">
        {order.order_items.map((item) => <div className="flex justify-between gap-5 py-4" key={item.id}><div><p className="font-display text-xl">{item.product_name}</p><p className="mt-1 text-xs text-charcoal/55">SKU {item.product_sku} · Qty {item.quantity}</p></div><p className="text-sm">{formatINR(item.line_total)}</p></div>)}
      </div>
      <div className="mt-4 space-y-2 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{formatINR(order.subtotal)}</span></div><div className="flex justify-between"><span>Discount</span><span>− {formatINR(order.discount_amount)}</span></div><div className="flex justify-between"><span>Shipping</span><span>{formatINR(order.shipping_amount)}</span></div><div className="flex justify-between border-t border-charcoal/10 pt-3 font-medium"><span>Total</span><span>{formatINR(order.total_amount)}</span></div></div>
      {order.payment_reference && <p className="mt-4 text-xs text-charcoal/60">Payment reference: {order.payment_reference}</p>}
      <h3 className="mt-7 font-display text-2xl">Status history</h3>
      <ol className="mt-3 space-y-3 border-l border-champagne pl-4">{order.order_status_history.map((event) => <li key={event.id}><p className="text-xs font-medium">{event.to_status} {event.note ? "· " + event.note : ""}</p><time className="mt-1 block text-[0.65rem] text-charcoal/50">{new Date(event.created_at).toLocaleString("en-IN")}</time></li>)}</ol>
      <div className="mt-8 border-t border-charcoal/10 pt-6">{children}</div>
    </aside>
  </div>;
}

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { ArrowLeft, MapPin, PackageCheck, ShieldCheck, Truck } from "lucide-react";
import { getCustomerOrder } from "../../services/api/customerOrders";
import type { CustomerOrder } from "../../types/customerOrder";
import AccountPageLayout from "../../components/account/AccountPageLayout";
import { AccountEntrance } from "../../components/account/AccountPageHeader";
import OrderStatusBadge from "../../components/account/OrderStatusBadge";
import PaymentStatusBadge from "../../components/account/PaymentStatusBadge";
import OrderTimeline from "../../components/account/OrderTimeline";
import OrderItemList from "../../components/account/OrderItemList";
import OrderSummary from "../../components/account/OrderSummary";
import CatalogueLoadingState from "../../components/catalogue/CatalogueLoadingState";

export default function AccountOrderDetailsPage() {
  const { orderId = "" } = useParams();
  const [order, setOrder] = useState<CustomerOrder | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    getCustomerOrder(orderId)
      .then((data) => { if (active) setOrder(data); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load order."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [orderId]);

  const placedDate = order?.placed_at ?? order?.created_at;

  return (
    <AccountPageLayout title="Order details" description={order ? `Order ${order.order_number} · placed ${placedDate ? new Date(placedDate).toLocaleDateString("en-IN", { dateStyle: "long" }) : "date unavailable"}` : "Your order information and delivery progress."}>
      <Link to="/account/orders" className="group/back mb-5 inline-flex items-center gap-2 text-[10px] font-medium tracking-[0.1em] text-[#641b2a] transition-colors hover:text-[#9b7040]">
        <ArrowLeft size={14} className="transition-transform duration-300 group-hover/back:-translate-x-1" /> BACK TO ORDERS
      </Link>

      {loading && <div className="border border-[#e8e0d4] bg-white/60 p-3"><CatalogueLoadingState label="Loading order details…" /></div>}
      {error && <p role="alert" className="border border-red-200 bg-red-50 px-5 py-4 text-xs text-red-800">{error}</p>}
      {!loading && !error && !order && <p className="border border-[#e8e0d4] bg-white px-5 py-6 text-sm text-[#777168]">This order was not found or is not available to your account.</p>}

      {order && (
        <div className="space-y-5">
          <AccountEntrance>
            <section className="border border-[#e8e0d4] bg-white/80 shadow-[0_8px_24px_rgba(52,39,24,0.03)]">
              <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee8de] bg-[#f8f5ef] px-4 py-4 sm:px-6">
                <div><p className="text-[9px] tracking-[0.16em] text-[#8d7955]">ORDER REFERENCE</p><p className="mt-1 text-sm font-medium text-[#302d29]">{order.order_number}</p></div>
                <div className="flex flex-wrap items-center gap-2"><OrderStatusBadge status={order.order_status} /><PaymentStatusBadge status={order.payment_status} /></div>
              </header>
              <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_260px]">
                <div>
                  <div className="mb-2 flex items-center gap-2 text-[#8e7142]"><PackageCheck size={15} /><p className="text-[9px] tracking-[0.15em]">ITEMS IN THIS ORDER</p></div>
                  <OrderItemList items={order.order_items ?? []} />
                  <div className="mt-5 border-t border-[#eee8de] pt-4">
                    <div className="mb-3 flex items-center gap-2 text-[#8e7142]"><MapPin size={15} /><p className="text-[9px] tracking-[0.15em]">DELIVERY ADDRESS</p></div>
                    <p className="text-xs font-medium text-[#302d29]">{order.customer_name}</p>
                    <p className="mt-1 text-[10px] text-[#777168]">{order.customer_phone}{order.customer_email ? ` · ${order.customer_email}` : ""}</p>
                    <address className="mt-2 not-italic text-[10px] leading-5 text-[#69645d]">
                      {order.shipping_address?.address_line1}{order.shipping_address?.address_line2 && `, ${order.shipping_address.address_line2}`}<br />
                      {order.shipping_address?.city}, {order.shipping_address?.state} {order.shipping_address?.pincode}
                    </address>
                  </div>
                </div>
                <aside className="h-fit border border-[#e8e0d4] bg-[#f8f5ef] p-4 sm:p-5">
                  <div className="flex items-center gap-2 text-[#8e7142]"><ShieldCheck size={15} /><p className="text-[9px] tracking-[0.15em]">PAYMENT SUMMARY</p></div>
                  <div className="mt-3"><OrderSummary order={order} /></div>
                </aside>
              </div>
              {(order.tracking_number || order.courier_name) && (
                <div className="mx-4 mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-l-2 border-[#b9915b] bg-[#f5f0e7] px-4 py-3 text-[10px] text-[#62594b] sm:mx-6 sm:mb-6">
                  <Truck size={15} className="text-[#8e7142]" />
                  <span className="font-medium">Tracking details</span>
                  <span>{order.courier_name || "Courier"}{order.tracking_number ? ` · ${order.tracking_number}` : ""}</span>
                </div>
              )}
            </section>
          </AccountEntrance>

          <AccountEntrance delay={100}>
            <section className="border border-[#e8e0d4] bg-white/80 p-5 shadow-[0_8px_24px_rgba(52,39,24,0.03)] sm:p-6">
              <div className="mb-5 flex items-center justify-between border-b border-[#eee8de] pb-4">
                <div><p className="text-[9px] tracking-[0.16em] text-[#8d7955]">YOUR DELIVERY JOURNEY</p><h3 className="pj-display mt-1 text-xl text-[#392e29]">Order progress</h3></div>
                <Truck size={18} strokeWidth={1.4} className="text-[#9a7942]" />
              </div>
              <OrderTimeline status={order.order_status} history={order.order_status_history ?? []} />
            </section>
          </AccountEntrance>
        </div>
      )}
    </AccountPageLayout>
  );
}

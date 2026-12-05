import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, PackageOpen } from "lucide-react";
import { listCustomerOrders } from "../../services/api/customerOrders";
import type { CustomerOrder } from "../../types/customerOrder";
import OrderCard from "../../components/account/OrderCard";
import AccountPageLayout from "../../components/account/AccountPageLayout";
import { AccountEntrance } from "../../components/account/AccountPageHeader";
import CatalogueLoadingState from "../../components/catalogue/CatalogueLoadingState";

export default function AccountOrdersPage() {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    listCustomerOrders()
      .then((data) => { if (active) setOrders(data); })
      .catch((reason) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load orders."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <AccountPageLayout title="Your orders" description="Follow every piece from confirmation to delivery, and open an order to see its full details.">
      <div className="mb-4 flex items-center justify-between border-b border-[#e8e0d4] pb-3">
        <p className="text-[9px] tracking-[0.15em] text-[#8a7d65]">ORDER HISTORY</p>
        {!loading && !error && <span className="text-[10px] text-[#777168]">{orders.length} {orders.length === 1 ? "order" : "orders"}</span>}
      </div>

      {loading && <div className="border border-[#e8e0d4] bg-white/60 p-3"><CatalogueLoadingState label="Loading your orders…" /></div>}
      {error && <div role="alert" className="border border-red-200 bg-red-50 px-5 py-4 text-xs text-red-800">{error}</div>}

      {!loading && !error && orders.length === 0 && (
        <AccountEntrance>
          <div className="group/empty relative overflow-hidden border border-[#e8e0d4] bg-[linear-gradient(115deg,#fffdf9,#f5f0e7)] px-6 py-10 sm:px-10 sm:py-12">
            <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-[#d6c49c]/35 transition-transform duration-700 group-hover/empty:scale-110" />
            <div className="relative flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4 sm:gap-5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#d9c89f] bg-white/60 text-[#8e7142] transition-all duration-300 group-hover/empty:scale-105 group-hover/empty:bg-[#641b2a] group-hover/empty:text-white"><PackageOpen size={23} strokeWidth={1.3} /></span>
                <div>
                  <p className="text-[9px] tracking-[0.18em] text-[#8c7146]">A PLACE FOR YOUR FAVOURITES</p>
                  <h3 className="pj-display mt-2 text-2xl text-[#511521]">Your order story begins here</h3>
                  <p className="mt-2 max-w-lg text-xs leading-5 text-[#777168]">Once you place an order, its details and delivery journey will appear in this space.</p>
                </div>
              </div>
              <Link to="/collections" className="group/link inline-flex shrink-0 items-center gap-2 bg-[#641b2a] px-5 py-3 text-[9px] font-medium tracking-[0.12em] text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#4b111d] hover:shadow-[0_8px_20px_rgba(73,19,30,0.18)]">
                EXPLORE JEWELLERY <ArrowRight size={13} className="transition-transform duration-300 group-hover/link:translate-x-1" />
              </Link>
            </div>
          </div>
        </AccountEntrance>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order, index) => (
            <AccountEntrance key={order.id} delay={index * 70}>
              <OrderCard order={order} />
            </AccountEntrance>
          ))}
        </div>
      )}
    </AccountPageLayout>
  );
}

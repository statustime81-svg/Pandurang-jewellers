import { useEffect, useState } from "react";
import { getOrders, type AdminOrder } from "../../features/admin/adminApi";
import { formatPrice } from "../../features/products/demoData";

export default function OrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getOrders().then((result) => {
      if (!active) return;
      setOrders(result.data);
      setError(result.error ?? "");
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  return (
    <main>
      <div className="mb-6"><p className="text-[9px] tracking-[0.18em] text-[#93856d]">COMMERCE</p><h1 className="pj-display mt-2 text-3xl sm:text-4xl">Orders</h1><p className="mt-2 text-xs text-[#777168]">Latest orders recorded in the store database.</p></div>
      {error && <p role="alert" className="mb-4 border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">{error}</p>}
      <div className="overflow-x-auto border border-[#e7e2d9] bg-white">
        <table className="w-full min-w-[800px] text-left text-xs">
          <thead className="bg-[#f7f6f2] text-[9px] tracking-[0.12em] text-[#777168]"><tr><th className="px-5 py-4">ORDER</th><th className="px-5 py-4">CUSTOMER</th><th className="px-5 py-4">DATE</th><th className="px-5 py-4">TOTAL</th><th className="px-5 py-4">PAYMENT</th><th className="px-5 py-4">FULFILMENT</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan={6} className="px-5 py-8 text-center text-[#777168]">Loading orders...</td></tr> :
              orders.length === 0 ? <tr><td colSpan={6} className="px-5 py-8 text-center text-[#777168]">No orders found.</td></tr> :
              orders.map((order) => <tr key={order.id} className="border-t border-[#eee9e0]"><td className="px-5 py-4 font-medium">{order.order_number}</td><td className="px-5 py-4">{order.customer_name}</td><td className="px-5 py-4">{new Date(order.created_at).toLocaleDateString("en-IN")}</td><td className="px-5 py-4">{formatPrice(Number(order.total_amount))}</td><td className="px-5 py-4 capitalize">{order.payment_status.replaceAll("_", " ")}</td><td className="px-5 py-4 capitalize">{order.order_status}</td></tr>)
            }
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-[10px] leading-5 text-[#777168]">Order status updates, tracking details, and audit history will be connected through the protected order API.</p>
    </main>
  );
}

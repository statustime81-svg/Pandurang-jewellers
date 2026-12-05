import { useEffect, useState } from "react";
import { AlertTriangle, Banknote, ClipboardList, Package, ShoppingBag, Users } from "lucide-react";
import { getOverview, type Overview } from "../../features/admin/adminApi";
import { formatPrice } from "../../features/products/demoData";

const metricCards = [
  { key: "totalOrders", label: "Total orders", icon: ShoppingBag },
  { key: "pendingOrders", label: "Pending orders", icon: ClipboardList },
  { key: "totalProducts", label: "Products", icon: Package },
  { key: "lowStockProducts", label: "Low stock", icon: AlertTriangle },
  { key: "totalCustomers", label: "Customers", icon: Users },
  { key: "paidSales", label: "Paid sales", icon: Banknote },
] as const;

export default function DashboardPage() {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getOverview().then((result) => {
      if (!active) return;
      setOverview(result.data);
      setError(result.error ?? "");
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  function metricValue(key: keyof Overview) {
    if (!overview) return "—";
    const value = overview[key];
    return key === "paidSales" && typeof value === "number" ? formatPrice(value) : String(value);
  }

  return (
    <main>
      <div className="mb-7">
        <p className="text-[9px] tracking-[0.18em] text-[#93856d]">STORE OVERVIEW</p>
        <h1 className="pj-display mt-2 text-3xl sm:text-4xl">Dashboard</h1>
        <p className="mt-2 text-xs text-[#777168]">A live overview of catalogue and order activity.</p>
      </div>

      {error && <p role="alert" className="mb-6 border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metricCards.map(({ key, label, icon: Icon }) => (
          <article key={key} className="border border-[#e7e2d9] bg-white p-5">
            <div className="flex items-center justify-between"><span className="text-xs text-[#777168]">{label}</span><Icon size={17} strokeWidth={1.5} className="text-[#a27d47]" /></div>
            <p className="mt-5 text-2xl font-medium">{loading ? "…" : metricValue(key)}</p>
          </article>
        ))}
      </div>

      <section className="mt-8 border border-[#e7e2d9] bg-white">
        <div className="border-b border-[#e7e2d9] px-5 py-4"><h2 className="pj-display text-2xl">Recent orders</h2></div>
        {loading ? <p className="p-5 text-xs text-[#777168]">Loading recent orders...</p> : !overview?.recentOrders.length ? <p className="p-5 text-xs text-[#777168]">No orders to show yet.</p> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-[#f7f6f2] text-[9px] tracking-[0.12em] text-[#777168]"><tr><th className="px-5 py-3">ORDER</th><th className="px-5 py-3">CUSTOMER</th><th className="px-5 py-3">DATE</th><th className="px-5 py-3">TOTAL</th><th className="px-5 py-3">PAYMENT</th><th className="px-5 py-3">STATUS</th></tr></thead>
              <tbody>{overview.recentOrders.map((order) => <tr key={order.id} className="border-t border-[#eee9e0]"><td className="px-5 py-4">{order.order_number}</td><td className="px-5 py-4">{order.customer_name}</td><td className="px-5 py-4">{new Date(order.created_at).toLocaleDateString("en-IN")}</td><td className="px-5 py-4">{formatPrice(Number(order.total_amount))}</td><td className="px-5 py-4 capitalize">{order.payment_status.replaceAll("_", " ")}</td><td className="px-5 py-4 capitalize">{order.order_status}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

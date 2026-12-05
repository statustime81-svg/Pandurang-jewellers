import { useEffect, useMemo, useState } from "react";
import { Activity, AlertTriangle, ArrowUpRight, Banknote, CalendarDays, ClipboardList, Package, ShoppingBag, Users, type LucideIcon } from "lucide-react";
import { getOverview, type Overview } from "../../features/admin/adminApi";
import { formatPrice } from "../../features/products/demoData";

const metrics: { key: keyof Pick<Overview, "paidSales" | "totalOrders" | "totalCustomers" | "totalProducts">; title: string; icon: LucideIcon; tone: string; note: string }[] = [
  { key: "paidSales", title: "Paid revenue", icon: Banknote, tone: "text-[#641b2a] bg-[#641b2a]/10", note: "Verified paid orders" },
  { key: "totalOrders", title: "Total orders", icon: ShoppingBag, tone: "text-[#b9915b] bg-[#b9915b]/10", note: "Orders recorded" },
  { key: "totalCustomers", title: "Customers", icon: Users, tone: "text-[#8f6d3f] bg-[#8f6d3f]/10", note: "Customer profiles" },
  { key: "totalProducts", title: "Live catalogue", icon: Package, tone: "text-[#b9915b] bg-[#b9915b]/10", note: "Products in catalogue" },
];

const money = (value: number) => formatPrice(Number(value || 0));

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

  const chart = useMemo(() => {
    const rows = [...(overview?.recentOrders ?? [])].reverse();
    if (!rows.length) return { points: "18,145 150,145 282,145 414,145 546,145 678,145 810,145", labels: [] as string[] };
    const max = Math.max(...rows.map((row) => Number(row.total_amount)), 1);
    const points = rows.map((row, index) => {
      const x = rows.length === 1 ? 414 : 18 + index * (792 / (rows.length - 1));
      const y = 145 - (Number(row.total_amount) / max) * 104;
      return `${x},${y}`;
    }).join(" ");
    return { points, labels: rows.slice(-5).map((row) => new Date(row.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short" })) };
  }, [overview?.recentOrders]);

  const maxOrder = Math.max(...(overview?.recentOrders ?? []).map((order) => Number(order.total_amount)), 1);
  const pending = overview?.pendingOrders ?? 0;
  const lowStock = overview?.lowStockProducts ?? 0;

  return (
    <main className="space-y-6 pb-8 text-[#302d29]">
      <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-end">
        <div><p className="text-[10px] font-semibold tracking-[0.22em] text-[#93856d]">PERFORMANCE SUITE</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#302d29] sm:text-4xl">Intelligence Hub</h1><p className="mt-2 text-sm text-[#777168]">A live snapshot of your jewellery store.</p></div>
        <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-[#e8e0d4] bg-[#fffdf9] px-4 py-2.5 text-xs text-[#55483f]"><CalendarDays size={15} className="text-[#641b2a]" /> Live store data <span className="ml-1 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" /></div>
      </div>

      {error && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}

      <section className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {metrics.map(({ key, title, icon: Icon, tone, note }) => (
          <article key={key} className="group relative overflow-hidden rounded-2xl border border-[#e8e0d4] bg-[#fffdf9] p-5 shadow-[0_12px_34px_rgba(66,46,28,0.06)] transition duration-300 hover:-translate-y-1 hover:border-[#b9915b]">
            <div className="flex items-start justify-between"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}><Icon size={18} /></span><span className="rounded-full border border-[#e8e0d4] bg-[#fbf9f5] px-2.5 py-1 text-[10px] text-[#8f6d3f]">Live</span></div>
            <p className="mt-5 text-xs text-[#777168]">{title}</p>
            <p className="mt-1 text-2xl font-semibold tracking-tight text-[#302d29]">{loading ? "···" : key === "paidSales" ? money(Number(overview?.[key] ?? 0)) : Number(overview?.[key] ?? 0).toLocaleString("en-IN")}</p>
            <p className="mt-2 text-[11px] text-[#93856d]">{note}</p>
            <div className="absolute -bottom-10 -right-8 h-24 w-24 rounded-full bg-[#641b2a]/[0.035] blur-2xl transition group-hover:bg-[#641b2a]/10" />
          </article>
        ))}
      </section>

      <section className="grid gap-5 2xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,0.9fr)]">
        <article className="overflow-hidden rounded-2xl border border-[#e8e0d4] bg-[#fffdf9] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-base font-semibold text-[#302d29]">Recent order value</h2><p className="mt-1 text-xs text-[#777168]">Latest orders received by the store</p></div><span className="inline-flex items-center gap-1.5 text-[11px] text-[#8f6d3f]"><Activity size={14} /> Recent activity</span></div>
          <div className="mt-6 overflow-hidden">
            <svg viewBox="0 0 828 180" role="img" aria-label="Chart of recent order values" className="h-[190px] w-full overflow-visible">
              {[35, 72, 109, 146].map((y) => <line key={y} x1="18" x2="810" y1={y} y2={y} stroke="#ded3c2" strokeDasharray="3 7" />)}
              <polyline points={chart.points} fill="none" stroke="#641b2a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              {chart.points.split(" ").map((point, i) => { const [cx, cy] = point.split(","); return <circle key={i} cx={cx} cy={cy} r="4.5" fill="#641b2a" stroke="#fffdf9" strokeWidth="3" />; })}
            </svg>
            <div className="flex justify-between px-1 text-[10px] text-[#93856d]"><span>{chart.labels[0] ?? "No orders yet"}</span><span>{chart.labels[Math.floor(chart.labels.length / 2)] ?? "Waiting for activity"}</span><span>{chart.labels.at(-1) ?? "—"}</span></div>
          </div>
          <div className="mt-5 flex items-center gap-2 border-t border-[#e8e0d4] pt-4 text-[11px] text-[#777168]"><span className="h-2 w-2 rounded-full bg-[#641b2a]" /> Each point represents one of the latest orders.</div>
        </article>

        <article className="rounded-2xl border border-[#e8e0d4] bg-[#fffdf9] p-5 sm:p-6">
          <h2 className="text-base font-semibold text-[#302d29]">Store pulse</h2><p className="mt-1 text-xs text-[#777168]">Items that may need attention</p>
          <div className="mt-6 space-y-5">
            <div><div className="mb-2 flex items-center justify-between text-xs"><span className="text-[#55483f]">Orders awaiting action</span><span className="font-semibold text-[#8f6d3f]">{loading ? "—" : pending}</span></div><div className="h-2 overflow-hidden rounded-full bg-[#e8e0d4]"><div className="h-full rounded-full bg-[#641b2a] transition-all" style={{ width: `${Math.min(100, pending * 12)}%` }} /></div></div>
            <div><div className="mb-2 flex items-center justify-between text-xs"><span className="text-[#55483f]">Low stock products</span><span className="font-semibold text-[#b9915b]">{loading ? "—" : lowStock}</span></div><div className="h-2 overflow-hidden rounded-full bg-[#e8e0d4]"><div className="h-full rounded-full bg-[#b9915b] transition-all" style={{ width: `${Math.min(100, lowStock * 12)}%` }} /></div></div>
          </div>
          <div className="mt-7 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#e8e0d4] bg-[#f7f2e9] p-4"><span className="flex items-center gap-2 text-[10px] text-[#777168]"><ClipboardList size={13} /> Open orders</span><p className="mt-2 text-xl font-semibold text-[#302d29]">{loading ? "—" : pending}</p></div>
            <div className="rounded-xl border border-[#e8e0d4] bg-[#f7f2e9] p-4"><span className="flex items-center gap-2 text-[10px] text-[#777168]"><AlertTriangle size={13} /> Stock alerts</span><p className="mt-2 text-xl font-semibold text-[#302d29]">{loading ? "—" : lowStock}</p></div>
          </div>
          <p className="mt-5 text-[10px] leading-5 text-[#93856d]">Values are read directly from your Supabase store tables.</p>
        </article>
      </section>

      <section className="grid gap-5 2xl:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.75fr)]">
        <article className="overflow-hidden rounded-2xl border border-[#e8e0d4] bg-[#fffdf9]">
          <div className="flex items-center justify-between border-b border-[#e8e0d4] px-5 py-4"><div><h2 className="text-base font-semibold text-[#302d29]">Latest orders</h2><p className="mt-1 text-xs text-[#777168]">Most recent customer purchases</p></div><ShoppingBag size={17} className="text-[#b9915b]" /></div>
          {loading ? <p className="p-5 text-sm text-[#777168]">Loading order activity…</p> : !overview?.recentOrders.length ? <div className="p-8 text-center"><ShoppingBag size={22} className="mx-auto text-[#b9915b]"/><p className="mt-3 text-sm text-[#55483f]">No orders yet</p><p className="mt-1 text-xs text-[#93856d]">New orders will appear here.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-xs"><thead className="bg-[#f7f2e9] text-[9px] tracking-[0.16em] text-[#93856d]"><tr><th className="px-5 py-3">ORDER</th><th className="px-5 py-3">CUSTOMER</th><th className="px-5 py-3">DATE</th><th className="px-5 py-3">AMOUNT</th><th className="px-5 py-3">STATUS</th></tr></thead><tbody>{overview.recentOrders.map((order) => <tr key={order.id} className="border-t border-[#e8e0d4] transition hover:bg-[#fbf9f5]"><td className="px-5 py-4 font-medium text-[#641b2a]">{order.order_number}</td><td className="px-5 py-4 text-[#55483f]">{order.customer_name}</td><td className="px-5 py-4 text-[#777168]">{new Date(order.created_at).toLocaleDateString("en-IN")}</td><td className="px-5 py-4 font-medium text-[#302d29]">{money(Number(order.total_amount))}</td><td className="px-5 py-4"><span className="rounded-full border border-[#e8d7b8] bg-[#fbf7ee] px-2.5 py-1 capitalize text-[#8f6d3f]">{order.order_status.replaceAll("_", " ")}</span></td></tr>)}</tbody></table></div>}
        </article>
        <article className="rounded-2xl border border-[#e8e0d4] bg-[#fffdf9] p-5"><div className="flex items-center justify-between"><div><h2 className="text-base font-semibold text-[#302d29]">Order mix</h2><p className="mt-1 text-xs text-[#777168]">Latest order amounts</p></div><Activity size={16} className="text-[#8f6d3f]" /></div><div className="mt-5 space-y-4">{(overview?.recentOrders ?? []).slice(0, 4).map((order, index) => <div key={order.id}><div className="mb-2 flex justify-between gap-3 text-[11px]"><span className="truncate text-[#55483f]">{order.order_number}</span><span className="shrink-0 text-[#8f9db4]">{money(Number(order.total_amount))}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-[#e8e0d4]"><div className={`h-full rounded-full ${index % 2 ? "bg-[#b9915b]" : "bg-[#641b2a]"}`} style={{ width: `${Math.max(5, Number(order.total_amount) / maxOrder * 100)}%` }} /></div></div>)}{!loading && !overview?.recentOrders.length && <p className="rounded-xl border border-dashed border-[#e2d4bb] p-5 text-center text-xs text-[#93856d]">No order data to visualize yet.</p>}</div><div className="mt-6 flex items-center justify-between border-t border-[#e8e0d4] pt-4 text-[10px] text-[#93856d]"><span>Recent order values</span><span className="inline-flex items-center gap-1"><ArrowUpRight size={12} className="text-[#b9915b]"/> Live</span></div></article>
      </section>
    </main>
  );
}

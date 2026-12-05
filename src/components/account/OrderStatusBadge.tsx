import type { CustomerOrderStatus } from "../../types/customerOrder";
const labels: Record<CustomerOrderStatus,string> = { pending:"Order received", confirmed:"Confirmed", processing:"Processing", shipped:"Shipped", delivered:"Delivered", cancelled:"Cancelled" };
export default function OrderStatusBadge({status}:{status:CustomerOrderStatus}) {
  const color = status === "delivered" ? "border-[#c9d6c0] bg-[#f1f5ed] text-[#53684b]" : status === "cancelled" ? "border-[#e7c9c4] bg-[#fbf1ef] text-[#8c453e]" : status === "shipped" ? "border-[#d6c49c] bg-[#f8f2e5] text-[#775c2d]" : "border-[#e3d6bc] bg-[#f7f1e6] text-[#765d37]";
  return <span className={`inline-flex rounded-full border px-3 py-1 font-sans text-[0.58rem] uppercase tracking-[0.1em] ${color}`}>{labels[status] ?? status}</span>;
}

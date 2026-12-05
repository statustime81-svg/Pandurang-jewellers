import type { CustomerPaymentStatus } from "../../types/customerOrder";
const labels: Record<CustomerPaymentStatus,string> = { pending:"Payment pending", paid:"Paid", failed:"Payment failed", refunded:"Refunded", partially_refunded:"Partially refunded" };
export default function PaymentStatusBadge({status}:{status:CustomerPaymentStatus}) {
  const color = status === "paid" ? "border-[#c9d6c0] bg-[#f1f5ed] text-[#53684b]" : status === "failed" ? "border-[#e7c9c4] bg-[#fbf1ef] text-[#8c453e]" : "border-[#e2d7c5] bg-[#f5f0e7] text-[#706654]";
  return <span className={`inline-flex items-center border px-2 py-1 font-sans text-[0.57rem] uppercase tracking-[0.08em] ${color}`}>{labels[status] ?? status}</span>;
}

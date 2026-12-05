import type { RefundStatus } from "../../types/refund";
const text:Record<RefundStatus,string>={pending:"Provider pending",processed:"Refunded",failed:"Failed"};
export default function RefundStatusBadge({status}:{status:RefundStatus}){const style=status==="processed"?"bg-emerald-50 text-emerald-800":status==="failed"?"bg-red-50 text-red-800":"bg-amber-50 text-amber-900";return <span className={`inline-flex rounded-full px-2.5 py-1 font-sans text-[0.62rem] uppercase tracking-[0.08em] ${style}`}>{text[status]??status}</span>;}

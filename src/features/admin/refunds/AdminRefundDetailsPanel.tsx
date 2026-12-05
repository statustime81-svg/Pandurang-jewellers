import { useEffect,useState } from "react";
import { RotateCcw,ShoppingBag } from "lucide-react";
import { listAdminRefunds } from "../../../services/api/adminRefunds";
import type { RefundRecord } from "../../../types/refund";
import RefundRequestForm from "../../../components/admin/RefundRequestForm";
import RefundHistoryList from "../../../components/admin/RefundHistoryList";
import CancelOrderDialog from "../../../components/admin/CancelOrderDialog";
type Order={id:string;order_number:string;order_status:string;payment_status:string;total_amount:number};
export default function AdminRefundDetailsPanel({order,onChanged}:{order:Order;onChanged:()=>void}){const [refunds,setRefunds]=useState<RefundRecord[]>([]);const [loading,setLoading]=useState(true);const [error,setError]=useState("");const [cancelOpen,setCancelOpen]=useState(false);
 async function refresh(){setLoading(true);setError("");try{setRefunds(await listAdminRefunds("all",order.id));}catch(e){setError(e instanceof Error?e.message:"Could not load refund history.");}finally{setLoading(false);}}
 useEffect(()=>{void refresh();},[order.id]);const used=refunds.filter(r=>r.status==="pending"||r.status==="processed").reduce((sum,r)=>sum+Number(r.amount),0);const remaining=Math.max(0,Number(order.total_amount)-used);const canCancel=["pending","confirmed","processing"].includes(order.order_status);
 return <section className="mt-7 space-y-5 border-t border-charcoal/10 pt-6"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-display text-2xl">Cancellation & refund</h3><p className="mt-1 font-sans text-xs text-charcoal/50">Refundable balance {new Intl.NumberFormat("en-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(remaining)}</p></div>{canCancel&&<button type="button" onClick={()=>setCancelOpen(true)} className="inline-flex items-center gap-2 border border-red-800/30 px-3 py-2 font-sans text-xs text-red-800"><ShoppingBag size={14}/>Cancel order</button>}</div>
 {error&&<p role="alert" className="font-sans text-xs text-red-700">{error}</p>}{loading?<p className="font-sans text-xs text-charcoal/50">Loading refund history…</p>:<RefundHistoryList refunds={refunds}/>}
 {Number(order.total_amount)>0&&["paid","partially_refunded"].includes(order.payment_status)&&["confirmed","processing","cancelled"].includes(order.order_status)&&<div className="border-t border-charcoal/10 pt-5"><h4 className="mb-4 flex items-center gap-2 font-sans text-sm"><RotateCcw size={15}/>Create Razorpay refund</h4><RefundRequestForm key={`${order.id}-${remaining}`} orderId={order.id} maxAmount={remaining} orderStatus={order.order_status} onSubmitted={()=>{void refresh();onChanged();}}/></div>}
 {cancelOpen&&<CancelOrderDialog orderId={order.id} orderNumber={order.order_number} onClose={()=>setCancelOpen(false)} onCancelled={()=>{void refresh();onChanged();}}/>}</section>;
}

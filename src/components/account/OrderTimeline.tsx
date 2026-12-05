import type { CustomerOrderHistory, CustomerOrderStatus } from "../../types/customerOrder";
const labels: Record<string,string> = { pending:"Order received", confirmed:"Order confirmed", processing:"Being prepared", shipped:"Shipped", delivered:"Delivered", cancelled:"Cancelled" };
export default function OrderTimeline({status,history}:{status:CustomerOrderStatus;history:CustomerOrderHistory[]}) {
  const ordered = [...(history ?? [])].sort((a,b)=>new Date(a.created_at).getTime()-new Date(b.created_at).getTime());
  if (!ordered.some((item)=> (item.to_status ?? item.new_status) === status)) ordered.push({id:"current",to_status:status,created_at:new Date().toISOString()});
  return <ol className="space-y-0">
    {ordered.map((item,index)=> { const value = item.to_status ?? item.new_status ?? status; return <li className="relative flex gap-4 pb-6 last:pb-0" key={item.id}>
      {index < ordered.length-1 && <span className="absolute left-[5px] top-3 h-full w-px bg-charcoal/15"/>}
      <span className={`relative mt-1.5 h-3 w-3 shrink-0 rounded-full ${index===ordered.length-1 ? "bg-champagne" : "bg-charcoal/30"}`}/>
      <div><p className="font-sans text-sm">{labels[value] ?? value}</p><time className="mt-1 block font-sans text-xs text-charcoal/45">{new Date(item.created_at).toLocaleString("en-IN",{dateStyle:"medium",timeStyle:"short"})}</time>{item.note && <p className="mt-1 font-sans text-xs text-charcoal/60">{item.note}</p>}</div>
    </li>; })}
  </ol>;
}

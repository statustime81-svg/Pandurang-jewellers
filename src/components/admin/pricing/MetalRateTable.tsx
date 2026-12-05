import type { MetalRate } from "../../../types/pricing";
import { formatINR } from "../../../features/admin/pricing/calculatePrice";

export default function MetalRateTable({ rates, onEdit }: { rates: MetalRate[]; onEdit: (rate: MetalRate) => void }) {
  if (!rates.length) return <p className="p-5 text-xs text-[#777168]">No metal rates saved. Add a rate for each purity used by your products.</p>;
  return <div className="overflow-x-auto"><table className="w-full min-w-[520px] text-left text-xs"><thead className="bg-[#f7f4ee] text-[10px] uppercase tracking-wider text-[#797164]"><tr><th className="px-4 py-3">Metal</th><th className="px-4 py-3">Purity</th><th className="px-4 py-3">Rate / gram</th><th className="px-4 py-3">Updated</th><th className="px-4 py-3">Action</th></tr></thead><tbody>{rates.map(rate=><tr key={rate.id} className="border-t border-[#eee9e0]"><td className="px-4 py-3 capitalize">{rate.metal_type}</td><td className="px-4 py-3">{rate.purity}</td><td className="px-4 py-3">{formatINR(Number(rate.rate_per_gram))}</td><td className="px-4 py-3 text-[#777168]">{new Date(rate.updated_at).toLocaleString("en-IN")}</td><td className="px-4 py-3"><button onClick={()=>onEdit(rate)} className="border border-[#ded5c7] px-3 py-2 text-[10px]">EDIT RATE</button></td></tr>)}</tbody></table></div>;
}

import type { PriceBreakdown as Breakdown } from "../../../types/pricing";
import { formatINR } from "../../../features/admin/pricing/calculatePrice";

export default function PriceBreakdown({ breakdown }: { breakdown: Breakdown }) {
  return <div className="grid grid-cols-3 gap-2 border border-[#e8e0d4] bg-[#faf8f4] p-3 text-xs">
    <div><p className="text-[10px] text-[#81796e]">Metal value</p><p className="mt-1 font-medium">{formatINR(breakdown.metalValue)}</p></div>
    <div><p className="text-[10px] text-[#81796e]">Making charge</p><p className="mt-1 font-medium">{formatINR(breakdown.makingAmount)}</p></div>
    <div><p className="text-[10px] text-[#81796e]">Calculated price</p><p className="mt-1 font-semibold text-[#7a5b30]">{formatINR(breakdown.calculatedPrice)}</p></div>
  </div>;
}

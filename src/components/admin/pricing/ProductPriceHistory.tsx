import { useState } from "react";
import { listPriceHistory } from "../../../services/api/adminPricing";
import type { PriceHistoryEntry } from "../../../types/pricing";
import { formatINR } from "../../../features/admin/pricing/calculatePrice";

export default function ProductPriceHistory({ productId }: { productId: string }) {
  const [rows, setRows] = useState<PriceHistoryEntry[]>([]);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);
  async function toggle() {
    const next = !open; setOpen(next);
    if (!next || loaded) return;
    const result = await listPriceHistory(productId);
    if (result.error) setError(result.error); else setRows(result.data ?? []);
    setLoaded(true);
  }
  return <div className="mt-4 border-t border-[#eee9e0] pt-3"><button onClick={()=>void toggle()} className="text-[9px] tracking-[0.14em] text-[#8c806f]">{open?"HIDE":"VIEW"} RECENT PRICE CHANGES</button>{open&&(error?<p className="mt-2 text-[10px] text-red-700">{error}</p>:rows.length===0?<p className="mt-2 text-[10px] text-[#777168]">{loaded?"No price calculations recorded yet.":"Loading…"}</p>:<ul className="mt-2 space-y-2">{rows.slice(0,3).map(row=><li key={row.id} className="flex justify-between gap-3 text-[10px] text-[#625d54]"><span>{new Date(row.created_at).toLocaleString("en-IN")}</span><span>{row.previous_price==null?"New":formatINR(Number(row.previous_price))} → <b>{formatINR(Number(row.calculated_price))}</b></span></li>)}</ul>)}</div>;
}

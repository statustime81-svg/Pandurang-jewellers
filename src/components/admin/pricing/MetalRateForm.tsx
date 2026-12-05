import { useState, type FormEvent } from "react";
import type { MetalRate, MetalType } from "../../../types/pricing";

export default function MetalRateForm({ initial, onSave, busy }: { initial?: MetalRate; onSave: (value: Pick<MetalRate, "metal_type" | "purity" | "rate_per_gram">) => Promise<void>; busy: boolean }) {
  const [metal, setMetal] = useState<MetalType>(initial?.metal_type ?? "gold");
  const [purity, setPurity] = useState(initial?.purity ?? "");
  const [rate, setRate] = useState(initial ? String(initial.rate_per_gram) : "");
  async function submit(event: FormEvent) { event.preventDefault(); if (!purity.trim() || !Number.isFinite(Number(rate)) || Number(rate) < 0) return; await onSave({ metal_type: metal, purity: purity.trim().toUpperCase(), rate_per_gram: Number(rate) }); setPurity(""); setRate(""); }
  const field = "mt-1 w-full border border-[#ded5c7] bg-white px-3 py-2.5 text-xs outline-none focus:border-[#9a784b]";
  return <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
    <label className="text-[11px]">Metal<select value={metal} onChange={e=>setMetal(e.target.value as MetalType)} className={field}><option value="gold">Gold</option><option value="silver">Silver</option></select></label>
    <label className="text-[11px]">Purity<input required value={purity} onChange={e=>setPurity(e.target.value)} placeholder="22K / 18K / 925" className={field}/></label>
    <label className="text-[11px]">Rate per gram (₹)<input required min="0" step="0.01" type="number" value={rate} onChange={e=>setRate(e.target.value)} className={field}/></label>
    <button disabled={busy} className="bg-[#252622] px-5 py-3 text-[10px] tracking-[0.12em] text-white disabled:opacity-50">{busy?"SAVING…":"SAVE RATE"}</button>
  </form>;
}

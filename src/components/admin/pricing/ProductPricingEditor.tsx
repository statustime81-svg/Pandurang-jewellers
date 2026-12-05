import { useMemo, useState } from "react";
import { calculatePrice, formatINR } from "../../../features/admin/pricing/calculatePrice";
import { saveProductPricing } from "../../../services/api/adminPricing";
import type { MetalRate, MetalType, PricingProduct } from "../../../types/pricing";
import PriceBreakdown from "./PriceBreakdown";
import PricingApplyConfirmDialog from "./PricingApplyConfirmDialog";
import ProductPriceHistory from "./ProductPriceHistory";

export default function ProductPricingEditor({ product, rates, onSaved }: { product: PricingProduct; rates: MetalRate[]; onSaved: (id: string, result: { price: number; metal_rate_per_gram: number; weight_grams: number; making_charge: number; making_charge_type: "fixed" | "percentage"; metal_type: MetalType; purity: string }) => void }) {
  const [metal, setMetal] = useState<MetalType>(product.metal_type === "silver" ? "silver" : "gold");
  const [purity, setPurity] = useState(product.purity ?? "");
  const [weight, setWeight] = useState(String(product.weight_grams ?? ""));
  const [rate, setRate] = useState(String(product.metal_rate_per_gram ?? ""));
  const [charge, setCharge] = useState(String(product.making_charge ?? ""));
  const [chargeType, setChargeType] = useState<"fixed" | "percentage">(product.making_charge_type ?? "fixed");
  const [price, setPrice] = useState(String(product.price));
  const [salePrice, setSalePrice] = useState(product.sale_price == null ? "" : String(product.sale_price));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const parsedWeight = Number(weight), parsedRate = Number(rate), parsedCharge = Number(charge);
  const valid = weight !== "" && rate !== "" && charge !== "" && [parsedWeight, parsedRate, parsedCharge].every(value => Number.isFinite(value) && value >= 0);
  const breakdown = useMemo(() => valid ? calculatePrice(parsedWeight, parsedRate, parsedCharge, chargeType) : null, [valid, parsedWeight, parsedRate, parsedCharge, chargeType]);
  const suggestedRate = rates.find(item => item.metal_type === metal && item.purity.toUpperCase() === purity.trim().toUpperCase());
  const field = "mt-1 w-full border border-[#ded5c7] bg-white px-2.5 py-2 text-xs outline-none focus:border-[#9a784b]";
  async function save(apply: boolean) {
    setBusy(true); setError(""); setMessage("");
    const result = await saveProductPricing(product.id, { metal_type: metal, purity, weight_grams: parsedWeight, metal_rate_per_gram: parsedRate, making_charge: parsedCharge, making_charge_type: chargeType, price: Number(price), sale_price: salePrice === "" ? null : Number(salePrice), apply_calculated_price: apply });
    setBusy(false); setConfirm(false);
    if (result.error || !result.data) { setError(result.error ?? "Could not save price."); return; }
    const savedPrice = result.data.price;
    setPrice(String(savedPrice));
    onSaved(product.id, { price: savedPrice, metal_rate_per_gram: parsedRate, weight_grams: parsedWeight, making_charge: parsedCharge, making_charge_type: chargeType, metal_type: metal, purity });
    setMessage(apply ? "Calculated selling price applied." : "Pricing details saved. Final selling price unchanged.");
  }
  return <article className="border border-[#e8e0d4] bg-white p-4 sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3"><div><h3 className="font-display text-xl text-[#292821]">{product.name}</h3><p className="mt-1 text-[10px] uppercase tracking-[0.12em] text-[#918675]">{product.sku} · {product.status}</p></div><div className="text-right"><p className="text-[9px] uppercase tracking-wider text-[#8c806f]">Current selling price</p><p className="mt-1 text-sm font-semibold">{formatINR(Number(price))}</p></div></div>
    {product.metal_type !== "gold" && product.metal_type !== "silver" && <p className="mt-3 border border-amber-200 bg-amber-50 p-2 text-[10px] leading-4 text-amber-900">This product is {product.metal_type ?? "not assigned"}. Select Gold or Silver below if this formula applies to its base metal.</p>}
    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      <label className="text-[10px]">Base metal<select value={metal} onChange={e=>setMetal(e.target.value as MetalType)} className={field}><option value="gold">Gold</option><option value="silver">Silver</option></select></label>
      <label className="text-[10px]">Purity<input value={purity} onChange={e=>setPurity(e.target.value)} placeholder="22K / 925" className={field}/></label>
      <label className="text-[10px]">Net weight (g)<input type="number" min="0" step="0.001" value={weight} onChange={e=>setWeight(e.target.value)} className={field}/></label>
      <label className="text-[10px]">Rate per gram (₹)<span className="mt-1 flex gap-1"><input type="number" min="0" step="0.01" value={rate} onChange={e=>setRate(e.target.value)} className={field}/>{suggestedRate&&<button type="button" onClick={()=>setRate(String(suggestedRate.rate_per_gram))} className="shrink-0 border border-[#ded5c7] px-2 text-[9px]">USE RATE</button>}</span></label>
      <label className="text-[10px]">Making charge<input type="number" min="0" step="0.01" value={charge} onChange={e=>setCharge(e.target.value)} className={field}/></label>
      <label className="text-[10px]">Charge type<select value={chargeType} onChange={e=>setChargeType(e.target.value as "fixed"|"percentage")} className={field}><option value="fixed">Fixed ₹ amount</option><option value="percentage">Percent of metal value</option></select></label>
    </div>
    {breakdown&&<div className="mt-4"><PriceBreakdown breakdown={breakdown}/></div>}
    <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-[10px]">Current / manual final price (₹)<input type="number" min="0" step="0.01" value={price} onChange={e=>setPrice(e.target.value)} className={field}/></label><label className="text-[10px]">Sale price (optional)<input type="number" min="0" step="0.01" value={salePrice} onChange={e=>setSalePrice(e.target.value)} className={field}/></label></div>
    {error&&<p role="alert" className="mt-3 text-[10px] text-red-700">{error}</p>}{message&&<p role="status" className="mt-3 text-[10px] text-green-800">{message}</p>}
    <div className="mt-4 flex flex-wrap justify-end gap-2"><button type="button" disabled={busy||!valid} onClick={()=>void save(false)} className="border border-[#ded5c7] px-3 py-2.5 text-[9px] tracking-wider disabled:opacity-40">SAVE DETAILS ONLY</button><button type="button" disabled={busy||!valid||!breakdown} onClick={()=>setConfirm(true)} className="bg-[#252622] px-3 py-2.5 text-[9px] tracking-wider text-white disabled:opacity-40">APPLY CALCULATED PRICE</button></div>
    <ProductPriceHistory productId={product.id}/>
    <PricingApplyConfirmDialog open={confirm} currentPrice={Number(price)} calculatedPrice={breakdown?.calculatedPrice??0} busy={busy} onCancel={()=>setConfirm(false)} onConfirm={()=>void save(true)}/>
  </article>;
}

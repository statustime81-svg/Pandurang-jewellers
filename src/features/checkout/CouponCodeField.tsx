import { Tag } from "lucide-react";
import type { CouponState } from "./couponTypes";

type Props = {
  state: CouponState;
  onCodeChange: (value: string) => void;
  onApply: () => void;
  onRemove: () => void;
};

export default function CouponCodeField({ state, onCodeChange, onApply, onRemove }: Props) {
  return (
    <section aria-label="Coupon code" className="border border-[#e6ded2] bg-white p-5 shadow-[0_8px_24px_rgba(47,34,20,0.025)] sm:px-6">
      <div className="flex items-center gap-3">
        <span className="grid h-9 w-9 place-items-center rounded-full bg-[#f6f0e6] text-[#8f6d3f]"><Tag size={15} /></span>
        <div><p className="text-[9px] uppercase tracking-[0.18em] text-[#987748]">A little extra shine</p><h2 className="pj-display mt-0.5 text-xl text-[#302d29]">Have a coupon?</h2></div>
      </div>
      {state.status === "applied" ? (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#d9e6d5] bg-[#f6faf4] px-4 py-3">
          <p className="text-xs text-[#4e6749]"><span className="font-semibold tracking-[0.08em]">{state.code}</span> applied to your order</p>
          <button type="button" onClick={onRemove} className="text-[9px] uppercase tracking-[0.12em] text-[#641b2a] underline underline-offset-4">Remove</button>
        </div>
      ) : (
        <div className="mt-4 flex gap-2">
          <input aria-label="Coupon code" autoCapitalize="characters" className="min-w-0 flex-1 border border-[#ded6ca] bg-[#fffdfa] px-3 py-3 text-xs uppercase outline-none transition placeholder:text-[#aaa196] focus:border-[#8f6d3f] focus:ring-2 focus:ring-[#c6a46b]/15" placeholder="Enter code" value={state.code} onChange={(event) => onCodeChange(event.target.value)} />
          <button type="button" aria-label={state.status === "loading" ? "Checking coupon" : "Apply coupon"} disabled={state.status === "loading"} onClick={onApply} className="grid min-w-[88px] place-items-center bg-[#641b2a] px-4 py-3 text-[9px] font-medium uppercase tracking-[0.13em] text-white transition hover:bg-[#4c1320] disabled:cursor-wait disabled:opacity-70">
            {state.status === "loading" ? <img alt="" aria-hidden="true" src="/assets/pandurang-logo-transparent.webp" className="h-8 w-12 animate-pulse object-contain" /> : "Apply"}
          </button>
        </div>
      )}
      {state.error && <p role="alert" className="mt-3 text-xs text-[#9b342e]">{state.error}</p>}
    </section>
  );
}

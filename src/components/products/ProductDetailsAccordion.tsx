import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Product } from "../../types/product";

export default function ProductDetailsAccordion({ product }: { product: Product }) {
  const [open, setOpen] = useState(true);
  return (
    <section className="border-y border-[#e8e0d4]">
      <button
        aria-expanded={open}
        className="flex w-full items-center justify-between py-5 text-left"
        onClick={() => setOpen((value) => !value)}
        type="button"
      >
        <span className="pj-display text-2xl">Product details</span>
        <ChevronDown className={open ? "rotate-180 transition-transform" : "transition-transform"} size={18} />
      </button>
      {open && (
        <div className="grid gap-5 pb-6 text-sm leading-6 text-[#777168] sm:grid-cols-2">
          <p>{product.description}</p>
          <dl className="grid grid-cols-2 gap-y-2">
            <dt>Material</dt><dd className="text-[#302d29]">{product.material}</dd>
            <dt>Purity</dt><dd className="text-[#302d29]">{product.purity}</dd>
            <dt>Weight</dt><dd className="text-[#302d29]">{product.weightGrams} g</dd>
            {product.sku && <><dt>SKU</dt><dd className="text-[#302d29]">{product.sku}</dd></>}
          </dl>
        </div>
      )}
    </section>
  );
}

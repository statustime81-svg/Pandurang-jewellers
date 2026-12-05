import { useState } from "react";
import { BadgeCheck, FileText, Gem, PackageCheck } from "lucide-react";
import type { Product } from "../../types/product";

type DetailTab = "details" | "specifications" | "care";

export default function ProductDetailsAccordion({ product }: { product: Product }) {
  const [activeTab, setActiveTab] = useState<DetailTab>("details");
  const tabs: { id: DetailTab; label: string; Icon: typeof FileText }[] = [
    { id: "details", label: "Details", Icon: FileText },
    { id: "specifications", label: "Specifications", Icon: Gem },
    { id: "care", label: "Care & shipping", Icon: PackageCheck },
  ];

  return (
    <section className="border-y border-[#e8e0d4]">
      <div className="grid grid-cols-3 divide-x divide-[#e8e0d4]" role="tablist" aria-label="Product information">
        {tabs.map(({ id, label, Icon }) => (
          <button
            aria-selected={activeTab === id}
            className={`group flex min-h-12 items-center justify-center gap-2 px-2 text-[8px] font-medium uppercase tracking-[0.12em] transition-colors sm:min-h-14 sm:gap-3 sm:text-[10px] ${activeTab === id ? "bg-[#fbf1e7] text-[#541820]" : "text-[#655e56] hover:bg-[#fbf8f3] hover:text-[#8f6d3f]"}`}
            key={id}
            onClick={() => setActiveTab(id)}
            role="tab"
            type="button"
          >
            <Icon className="shrink-0 text-[#a17a43]" size={15} strokeWidth={1.5} />
            {label}
          </button>
        ))}
      </div>

      <div className="grid min-h-[96px] gap-5 bg-[#fbf8f3] px-4 py-5 sm:grid-cols-[0.9fr_1.1fr] sm:px-6 lg:px-8" role="tabpanel">
        {activeTab === "details" && <>
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-[#8f6d3f]">The details</p>
            <h2 className="pj-display mt-1 text-xl text-[#541820] sm:text-2xl">Made to be treasured</h2>
          </div>
          <div className="self-center border-t border-[#e8e0d4] pt-3 text-xs leading-5 text-[#655e56] sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">{product.description}</div>
        </>}
        {activeTab === "specifications" && <>
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-[#8f6d3f]">Piece information</p>
            <h2 className="pj-display mt-1 text-xl text-[#541820] sm:text-2xl">Specifications</h2>
          </div>
          <dl className="grid grid-cols-2 gap-x-5 gap-y-2 border-t border-[#e8e0d4] pt-3 text-xs sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <dt className="text-[#8b8278]">Material</dt><dd className="text-[#302d29]">{product.material}</dd>
            <dt className="text-[#8b8278]">Purity</dt><dd className="text-[#302d29]">{product.purity}</dd>
            <dt className="text-[#8b8278]">Approx. weight</dt><dd className="text-[#302d29]">{product.weightGrams} g</dd>
            {product.sku && <><dt className="text-[#8b8278]">SKU</dt><dd className="text-[#302d29]">{product.sku}</dd></>}
          </dl>
        </>}
        {activeTab === "care" && <>
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.18em] text-[#8f6d3f]">A little care goes a long way</p>
            <h2 className="pj-display mt-1 text-xl text-[#541820] sm:text-2xl">Care & shipping</h2>
          </div>
          <div className="space-y-2 self-center border-t border-[#e8e0d4] pt-3 text-xs leading-5 text-[#655e56] sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
            <p className="flex items-start gap-2"><BadgeCheck className="mt-0.5 shrink-0 text-[#9a6c2b]" size={14} /> Store team can confirm care guidance for this piece.</p>
            <p className="flex items-start gap-2"><PackageCheck className="mt-0.5 shrink-0 text-[#9a6c2b]" size={14} /> Shipping details will be confirmed by the store.</p>
          </div>
        </>}
      </div>
    </section>
  );
}

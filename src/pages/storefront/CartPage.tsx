import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Gem,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  Trash2,
  Truck,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useCart } from "../../features/cart/CartContext";
import { formatPrice } from "../../features/products/demoData";

function CartReveal({
  children,
  delay = 0,
  from = "bottom",
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  from?: "bottom" | "left" | "right";
  className?: string;
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setVisible(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const initialPosition = from === "left" ? "-translate-x-5" : from === "right" ? "translate-x-5" : "translate-y-5";

  return (
    <div
      style={{ transitionDelay: `${delay}ms` }}
      className={`${className} transform-gpu transition-[opacity,transform] duration-700 ease-[cubic-bezier(.2,.75,.25,1)] motion-reduce:transition-none ${visible ? "translate-x-0 translate-y-0 opacity-100" : `${initialPosition} opacity-0`}`}
    >
      {children}
    </div>
  );
}

export default function CartPage() {
  const { items, itemCount, subtotal, updateQuantity, removeItem } = useCart();

  return (
    <main className="pj-container min-h-[65vh] py-8 sm:py-10 lg:py-12">
      <CartReveal>
        <header className="flex flex-col justify-between gap-6 border-b border-[#e8e0d4] pb-6 sm:flex-row sm:items-end sm:pb-7">
          <div>
            <p className="text-[9px] font-medium tracking-[0.24em] text-[#8f6d3f] sm:text-[10px]">YOUR SELECTION</p>
            <h1 className="mt-2 font-sans text-4xl font-medium tracking-[-0.035em] text-[#4e1420] sm:text-5xl">Shopping bag</h1>
            <p className="mt-2 text-xs text-[#777168]">Thoughtfully chosen pieces, ready for your next special moment.</p>
          </div>

          {items.length > 0 && (
            <div aria-label="Checkout progress" className="flex w-full max-w-[360px] items-center pb-1 sm:w-[40%]">
              {[
                { label: "Bag", active: true },
                { label: "Delivery", active: false },
                { label: "Payment", active: false },
              ].map((step, index) => (
                <div key={step.label} className="relative flex flex-1 flex-col items-center">
                  {index > 0 && <span className="absolute right-1/2 top-[10px] h-px w-full bg-[#d7c8a9]" />}
                  <span className={`relative z-10 flex h-5 w-5 items-center justify-center rounded-full border text-[8px] transition-all duration-500 ${step.active ? "border-[#641b2a] bg-[#641b2a] text-white shadow-[0_0_0_4px_rgba(100,27,42,0.08)]" : "border-[#cbb88f] bg-[#fbf9f5] text-[#8f6d3f]"}`}>
                    {step.active ? <Check size={11} strokeWidth={2.5} /> : index + 1}
                  </span>
                  <span className={`mt-2 text-[8px] tracking-[0.08em] sm:text-[9px] ${step.active ? "font-medium text-[#541820]" : "text-[#8a8378]"}`}>{step.label}</span>
                </div>
              ))}
            </div>
          )}
        </header>
      </CartReveal>

      {items.length === 0 ? (
        <CartReveal delay={130}>
          <section className="group/empty relative mt-8 overflow-hidden border border-[#e8e0d4] bg-[linear-gradient(115deg,#fffdf9,#f4eee4)] px-6 py-12 text-center sm:mt-10 sm:py-16">
            <span className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full border border-[#d7c49c]/40 transition-transform duration-700 group-hover/empty:scale-110" />
            <span className="pointer-events-none absolute -bottom-24 -left-10 h-64 w-64 rounded-full border border-[#d7c49c]/25 transition-transform duration-700 group-hover/empty:scale-105" />
            <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-[#d9c89f] bg-white/60 text-[#8f6d3f] transition-all duration-300 group-hover/empty:scale-105 group-hover/empty:bg-[#641b2a] group-hover/empty:text-white">
              <Gem size={23} strokeWidth={1.3} />
            </div>
            <p className="relative mt-5 text-[9px] tracking-[0.2em] text-[#8f6d3f]">YOUR NEXT TREASURE AWAITS</p>
            <h2 className="relative mt-2 font-sans text-2xl font-medium text-[#541820] sm:text-3xl">Your bag is waiting for something special</h2>
            <p className="relative mx-auto mt-3 max-w-md text-xs leading-5 text-[#777168]">Explore the collection and find a piece to treasure for years to come.</p>
            <Link to="/collections" className="group/empty-cta relative mt-7 inline-flex items-center gap-3 bg-[#641b2a] px-6 py-4 text-[9px] font-medium tracking-[0.15em] text-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#4b111d] hover:shadow-[0_10px_24px_rgba(73,19,30,0.17)]">
              EXPLORE COLLECTIONS <ArrowRight size={14} className="transition-transform duration-300 group-hover/empty-cta:translate-x-1" />
            </Link>
          </section>
        </CartReveal>
      ) : (
        <div className="mt-6 grid items-start gap-7 sm:mt-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
          <section aria-label="Items in your shopping bag" className="min-w-0">
            <div className="mb-3 flex items-center justify-between px-1">
              <p className="text-[9px] tracking-[0.18em] text-[#8a7d65]">YOUR PIECES</p>
              <p className="text-[10px] text-[#777168]">{itemCount} {itemCount === 1 ? "piece" : "pieces"}</p>
            </div>

            <div className="border-y border-[#d9cdb8]">
              {items.map(({ product, quantity }, index) => (
                <CartReveal key={product.id} delay={100 + index * 85} from="left">
                  <article className="group/item grid grid-cols-[88px_minmax(0,1fr)] gap-x-4 gap-y-3 border-b border-[#e8e0d4] py-4 last:border-b-0 sm:grid-cols-[112px_minmax(0,1fr)_132px] sm:gap-x-5 sm:py-5 lg:grid-cols-[120px_minmax(0,1fr)_130px_108px] lg:items-center lg:gap-x-6">
                    <Link to={`/product/${product.slug}`} className="group/photo relative block aspect-[0.82] overflow-hidden bg-[#f3eee5] sm:row-span-2 lg:row-span-1">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover/photo:scale-[1.055]"
                      />
                      <span className="pointer-events-none absolute inset-2 border border-white/40 opacity-0 transition-opacity duration-300 group-hover/photo:opacity-100" />
                      <span className="absolute bottom-2 left-2 bg-[#fbf8f1]/90 px-1.5 py-1 text-[6px] tracking-[0.13em] text-[#6f5b3c] sm:text-[7px]">PANDURANG</span>
                    </Link>

                    <div className="flex min-w-0 flex-col justify-between py-1 lg:min-h-[106px]">
                      <div>
                        <p className="text-[8px] font-medium tracking-[0.14em] text-[#8f6d3f] sm:text-[9px]">
                          {product.purity ? `${product.purity} · ` : ""}{product.material}
                        </p>
                        <Link to={`/product/${product.slug}`} className="mt-1 block w-fit text-sm font-medium leading-5 text-[#302d29] transition-colors duration-300 hover:text-[#641b2a] sm:text-base">
                          {product.name}
                        </Link>
                        <p className="mt-1 text-[9px] text-[#777168] sm:text-[10px]">Approx. weight: {product.weight}</p>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <div className="inline-flex h-8 items-center border border-[#d9d0c3] bg-white/70 transition-colors duration-300 hover:border-[#b9915b]">
                          <button
                            type="button"
                            aria-label={`Decrease ${product.name} quantity`}
                            onClick={() => updateQuantity(product.id, quantity - 1)}
                            className="group/minus flex h-full w-8 items-center justify-center text-[#5a5146] transition-colors hover:bg-[#f2ece1] hover:text-[#641b2a]"
                          >
                            <Minus size={12} className="transition-transform duration-200 group-hover/minus:scale-110" />
                          </button>
                          <span aria-live="polite" className="min-w-7 text-center text-[10px] tabular-nums text-[#302d29]">{quantity}</span>
                          <button
                            type="button"
                            aria-label={`Increase ${product.name} quantity`}
                            onClick={() => updateQuantity(product.id, quantity + 1)}
                            className="group/plus flex h-full w-8 items-center justify-center text-[#5a5146] transition-colors hover:bg-[#f2ece1] hover:text-[#641b2a]"
                          >
                            <Plus size={12} className="transition-transform duration-200 group-hover/plus:scale-110" />
                          </button>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeItem(product.id)}
                          className="group/remove inline-flex items-center gap-1.5 text-[8px] tracking-[0.1em] text-[#827b70] transition-colors duration-300 hover:text-[#7a2634] sm:text-[9px]"
                        >
                          <Trash2 size={12} className="transition-transform duration-300 group-hover/remove:-translate-y-0.5" /> REMOVE
                        </button>
                      </div>
                    </div>

                    <p className="col-start-2 row-start-1 self-start pt-1 text-right text-xs font-medium text-[#541820] sm:col-start-3 sm:row-start-1 sm:text-sm lg:col-start-4 lg:row-start-1 lg:pt-0">
                      {formatPrice(product.price * quantity)}
                    </p>
                  </article>
                </CartReveal>
              ))}
            </div>

            <CartReveal delay={250 + items.length * 70}>
              <div className="mt-5 flex flex-col gap-3 border-b border-[#e8e0d4] pb-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2 text-[#7d6b4c]">
                  <ShieldCheck size={16} strokeWidth={1.4} />
                  <p className="text-[9px] leading-4 sm:text-[10px]">100% hallmarked gold <span className="px-1 text-[#c5ad7e]">|</span> Certified diamonds <span className="px-1 text-[#c5ad7e]">|</span> Insured shipping</p>
                </div>
                <Link to="/collections" className="group/continue inline-flex w-fit items-center gap-1.5 text-[9px] tracking-[0.1em] text-[#641b2a] transition-colors hover:text-[#9b7040]">
                  <ArrowLeft size={13} className="transition-transform duration-300 group-hover/continue:-translate-x-1" /> CONTINUE SHOPPING
                </Link>
              </div>
            </CartReveal>
          </section>

          <CartReveal delay={180} from="right" className="lg:sticky lg:top-28">
            <aside className="relative overflow-hidden border border-[#e8e0d4] bg-[linear-gradient(145deg,#f8f3e9_0%,#f3eadb_100%)] p-5 shadow-[0_12px_34px_rgba(70,44,22,0.07)] transition-all duration-300 hover:border-[#d4c095] hover:shadow-[0_18px_40px_rgba(70,44,22,0.11)] sm:p-6">
              <span className="pointer-events-none absolute -right-10 -top-14 h-44 w-44 rounded-full border border-[#d6c49c]/30 transition-transform duration-700 hover:scale-110" />
              <div className="relative">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[8px] font-medium tracking-[0.2em] text-[#927546]">A LITTLE MORE SPECIAL</p>
                    <h2 className="mt-1 font-sans text-xl font-medium text-[#541820] sm:text-2xl">Order summary</h2>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#ddcda8] bg-white/50 text-[#947545]"><Gem size={16} strokeWidth={1.3} /></span>
                </div>

                <div className="mt-6 flex justify-between gap-4 border-b border-[#dfd3bf] pb-4 text-[11px]">
                  <span className="text-[#665f55]">Subtotal <span className="text-[#918878]">({items.length} {items.length === 1 ? "item" : "items"})</span></span>
                  <span className="font-medium text-[#302d29]">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#dfd3bf] py-4 text-[11px]">
                  <span className="text-[#665f55]">Shipping</span>
                  <span className="max-w-[145px] text-right text-[9px] leading-4 text-[#777168]">Calculated at checkout</span>
                </div>
                <div className="flex justify-between gap-4 pt-4 text-sm font-semibold">
                  <span className="text-[#541820]">Estimated total</span>
                  <span className="text-[#541820]">{formatPrice(subtotal)}</span>
                </div>
                <p className="mt-3 text-[9px] leading-4 text-[#777168]">Taxes and shipping will be confirmed before payment.</p>

                <Link
                  to="/checkout"
                  className="group/checkout mt-6 flex min-h-12 items-center justify-center gap-2.5 bg-[#641b2a] px-4 py-3 text-center text-[9px] font-medium tracking-[0.12em] text-white shadow-[0_6px_15px_rgba(73,19,30,0.12)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#4b111d] hover:shadow-[0_12px_24px_rgba(73,19,30,0.2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8f6d3f] sm:text-[10px]"
                >
                  <PackageCheck size={15} strokeWidth={1.6} /> PROCEED TO CHECKOUT <ArrowRight size={15} className="transition-transform duration-300 group-hover/checkout:translate-x-1" />
                </Link>
                <Link to="/collections" className="group/return mt-4 flex items-center justify-center gap-2 py-2 text-[9px] tracking-[0.1em] text-[#641b2a] transition-colors hover:text-[#9b7040]">
                  <ArrowLeft size={13} className="transition-transform duration-300 group-hover/return:-translate-x-1" /> CONTINUE SHOPPING
                </Link>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[#dfd3bf] pt-4">
                  <div className="flex items-center gap-2 text-[#80683f]"><Truck size={15} strokeWidth={1.4} /><span className="text-[8px] leading-4 text-[#71685b]">Carefully packed<br />for safe delivery</span></div>
                  <div className="flex items-center gap-2 text-[#80683f]"><ShieldCheck size={15} strokeWidth={1.4} /><span className="text-[8px] leading-4 text-[#71685b]">Secure payment<br />at checkout</span></div>
                </div>
              </div>
            </aside>
          </CartReveal>
        </div>
      )}
    </main>
  );
}

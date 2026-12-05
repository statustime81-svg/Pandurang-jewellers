import { useState } from "react";
import { ArrowRight, Check, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Truck, X } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../../features/cart/CartContext";
import { useAuth } from "../../hooks/useAuth";
import { useWishlist } from "../../hooks/useWishlist";
import type { Product } from "../../types/product";

export default function ProductInformation({ product }: { product: Product }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const { isSaved, toggle } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedSize, setSelectedSize] = useState(product.sizeOptions[0] ?? "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const price = product.price.toLocaleString("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

  function handleAddToCart() {
    if (product.isDemo || !product.inStock || (product.sizeOptions.length > 0 && !selectedSize)) return;
    addItem(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  }

  function handleWishlist() {
    if (!user) {
      navigate("/auth/sign-in", { state: { from: location } });
      return;
    }
    toggle(product.id);
  }

  function handleOrderNow() {
    if (product.isDemo || !product.inStock || (product.sizeOptions.length > 0 && !selectedSize)) return;
    if (!user) {
      setShowLoginPrompt(true);
      return;
    }
    addItem(product, quantity);
    navigate("/checkout");
  }

  return (
    <section className="lg:sticky lg:top-28 lg:self-start">
      <p className="text-[8px] font-medium uppercase tracking-[0.18em] text-[#8f6d3f]">
        {product.material} <span className="mx-1 text-[#b9915b]">·</span> {product.purity}
      </p>
      <h1 className="pj-display mt-2 max-w-xl text-2xl leading-[1.1] text-[#302d29] sm:text-3xl lg:text-[2rem]">{product.name}</h1>
      <p className="mt-2 text-lg font-medium text-[#302d29] sm:text-xl">{price}</p>
      {product.isDemo && <p className="mt-1 text-[9px] text-[#8b8278]">Sample price for preview</p>}
      <p className="mt-3 max-w-xl text-xs leading-5 text-[#655e56] sm:text-[13px]">{product.shortDescription || product.description}</p>

      <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-2 border-y border-[#e8e0d4] py-3 text-[11px] sm:gap-x-8">
        <div><p className="text-[9px] uppercase tracking-[0.1em] text-[#8b8278]">Material</p><p className="mt-1 text-[#302d29]">{product.material}</p></div>
        <div><p className="text-[9px] uppercase tracking-[0.1em] text-[#8b8278]">Purity</p><p className="mt-1 text-[#302d29]">{product.purity}</p></div>
        <div><p className="text-[9px] uppercase tracking-[0.1em] text-[#8b8278]">Approx. weight</p><p className="mt-1 text-[#302d29]">{product.weightGrams} g</p></div>
        <div><p className="text-[9px] uppercase tracking-[0.1em] text-[#8b8278]">Availability</p><p className={`mt-1 ${product.inStock ? "text-[#526c4f]" : "text-[#8c3d3d]"}`}>{product.inStock ? "In stock" : "Currently unavailable"}</p></div>
      </div>

      {product.sizeOptions.length > 0 && (
        <label className="mt-4 block text-[9px] font-medium uppercase tracking-[0.12em] text-[#514b44]" htmlFor="product-size">
          Choose size
          <select id="product-size" className="mt-1.5 w-full rounded-sm border border-[#d9d0c3] bg-[#fffdf9] px-3 py-2.5 text-sm normal-case tracking-normal outline-none transition-colors focus:border-[#b9915b]" onChange={(event) => setSelectedSize(event.target.value)} value={selectedSize}>
            {product.sizeOptions.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <span className="text-[9px] font-medium uppercase tracking-[0.14em] text-[#514b44]">Quantity</span>
        <div className="flex h-8 items-center border border-[#d9d0c3] bg-[#fffdf9]">
          <button aria-label="Decrease quantity" className="grid h-7 w-8 place-items-center text-[#514b44] transition-colors hover:text-[#9a6c2b] disabled:opacity-40" disabled={quantity <= 1} onClick={() => setQuantity((value) => Math.max(1, value - 1))} type="button"><Minus size={12} /></button>
          <span aria-live="polite" className="min-w-8 text-center text-xs">{quantity}</span>
          <button aria-label="Increase quantity" className="grid h-7 w-8 place-items-center text-[#514b44] transition-colors hover:text-[#9a6c2b]" onClick={() => setQuantity((value) => Math.min(10, value + 1))} type="button"><Plus size={12} /></button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <button className="group flex min-h-10 w-full items-center justify-center gap-1.5 bg-[#541820] px-2 py-2.5 text-[8px] font-medium tracking-[0.12em] text-white shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#6a2b30] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50 sm:gap-2 sm:px-3 sm:text-[9px]" disabled={!product.inStock || product.isDemo} onClick={handleAddToCart} type="button">
          {added ? <Check size={14} /> : <ShoppingBag size={14} />}
          {added ? "ADDED TO BAG" : product.isDemo ? "SAMPLE · NOT FOR SALE" : product.inStock ? "ADD TO BAG" : "UNAVAILABLE"}
        </button>
        <button className="group flex min-h-10 w-full items-center justify-center gap-1.5 border border-[#541820] bg-[#fffdf9] px-2 py-2.5 text-[8px] font-medium tracking-[0.12em] text-[#541820] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#fbf1e7] hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-50 sm:gap-2 sm:px-3 sm:text-[9px]" disabled={!product.inStock || product.isDemo} onClick={handleOrderNow} type="button">
          ORDER NOW <ArrowRight size={14} />
        </button>
      </div>
      <div className="mt-2">
        <button aria-pressed={isSaved(product.id)} className="flex min-h-10 w-full items-center justify-center gap-2 border border-[#d9d0c3] bg-[#fffdf9] px-5 py-3 text-[9px] font-medium tracking-[0.16em] text-[#302d29] transition-all duration-300 hover:border-[#b9915b] hover:text-[#8f6d3f]" onClick={handleWishlist} type="button">
          <Heart className={isSaved(product.id) ? "fill-[#b9915b] text-[#b9915b]" : ""} size={16} />
          {isSaved(product.id) ? "SAVED TO WISHLIST" : "SAVE TO WISHLIST"}
        </button>
      </div>

      {showLoginPrompt && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#241617]/45 p-4" onClick={() => setShowLoginPrompt(false)} role="presentation">
          <section aria-labelledby="order-login-title" aria-modal="true" className="relative w-full max-w-sm border border-[#d8c8ae] bg-[#fbf8f3] p-6 shadow-2xl sm:p-8" onClick={(event) => event.stopPropagation()} role="dialog">
            <button aria-label="Close login prompt" className="absolute right-3 top-3 grid h-8 w-8 place-items-center text-[#655e56] transition-colors hover:text-[#541820]" onClick={() => setShowLoginPrompt(false)} type="button"><X size={16} /></button>
            <p className="text-[8px] font-medium uppercase tracking-[0.2em] text-[#8f6d3f]">Your jewellery awaits</p>
            <h2 id="order-login-title" className="pj-display mt-2 text-2xl text-[#541820]">Sign in to order</h2>
            <p className="mt-2 text-xs leading-5 text-[#655e56]">Please log in to continue to secure checkout and place your order.</p>
            <button className="mt-5 flex min-h-11 w-full items-center justify-center gap-2 bg-[#541820] px-4 py-3 text-[9px] font-medium uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#6a2b30]" onClick={() => navigate("/auth/sign-in", { state: { from: location } })} type="button">
              Login to continue <ArrowRight size={14} />
            </button>
            <button className="mt-3 w-full py-2 text-[9px] uppercase tracking-[0.12em] text-[#655e56] transition-colors hover:text-[#541820]" onClick={() => setShowLoginPrompt(false)} type="button">Continue browsing</button>
          </section>
        </div>
      )}

      <div className="mt-4 space-y-1.5 border-t border-[#e8e0d4] pt-3 text-[10px] leading-4 text-[#655e56]">
        <p className="flex items-center gap-2.5"><Truck className="shrink-0 text-[#9a6c2b]" size={14} strokeWidth={1.5} /> Shipping details will be confirmed by the store.</p>
        <p className="flex items-center gap-2.5"><ShieldCheck className="shrink-0 text-[#9a6c2b]" size={14} strokeWidth={1.5} /> Product and purity information is managed by Pandurang Jewellers.</p>
      </div>
    </section>
  );
}

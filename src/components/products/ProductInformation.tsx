import { useState } from "react";
import { Check, Heart, ShoppingBag } from "lucide-react";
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
  const [added, setAdded] = useState(false);
  const price = product.price.toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

  function handleAddToCart() {
    if (product.sizeOptions.length > 0 && !selectedSize) return;
    addItem(product);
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

  return (
    <section className="lg:sticky lg:top-28 lg:self-start">
      <p className="text-[10px] uppercase tracking-[0.18em] text-[#8f6d3f]">
        {product.material} · {product.purity}
      </p>
      <h1 className="pj-display mt-3 text-4xl leading-tight sm:text-5xl">{product.name}</h1>
      <p className="mt-5 text-2xl">{price}</p>
      {product.isDemo && <p className="mt-1 text-[10px] text-[#777168]">Sample price for preview</p>}
      <p className="mt-6 text-sm leading-7 text-[#777168]">
        {product.shortDescription || product.description}
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 border-y border-[#e8e0d4] py-5 text-xs">
        <div><p className="text-[#777168]">Material</p><p className="mt-1">{product.material}</p></div>
        <div><p className="text-[#777168]">Purity</p><p className="mt-1">{product.purity}</p></div>
        <div><p className="text-[#777168]">Approx. weight</p><p className="mt-1">{product.weightGrams} g</p></div>
        <div><p className="text-[#777168]">Availability</p><p className="mt-1">{product.inStock ? "In stock" : "Currently unavailable"}</p></div>
      </div>

      {product.sizeOptions.length > 0 && (
        <label className="mt-6 block text-xs" htmlFor="product-size">
          Choose size
          <select id="product-size" className="mt-2 w-full border border-[#d9d0c3] bg-white px-3 py-3" onChange={(event) => setSelectedSize(event.target.value)} value={selectedSize}>
            {product.sizeOptions.map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
        </label>
      )}

      <div className="mt-7 space-y-3">
        <button
          className="flex w-full items-center justify-center gap-2 bg-[#302d29] px-5 py-4 text-[10px] tracking-[0.16em] text-white disabled:opacity-50"
          disabled={!product.inStock}
          onClick={handleAddToCart}
          type="button"
        >
          {added ? <Check size={16} /> : <ShoppingBag size={16} />}
          {added ? "ADDED TO BAG" : product.inStock ? "ADD TO BAG" : "UNAVAILABLE"}
        </button>
        <button
          aria-pressed={isSaved(product.id)}
          className="flex w-full items-center justify-center gap-2 border border-[#d9d0c3] px-5 py-4 text-[10px] tracking-[0.16em]"
          onClick={handleWishlist}
          type="button"
        >
          <Heart className={isSaved(product.id) ? "fill-[#b9915b] text-[#b9915b]" : ""} size={16} />
          {isSaved(product.id) ? "SAVED TO WISHLIST" : "SAVE TO WISHLIST"}
        </button>
      </div>
    </section>
  );
}

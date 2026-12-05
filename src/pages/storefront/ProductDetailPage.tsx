import { useState } from "react";
import { ArrowLeft, Heart, Minus, Plus, ShieldCheck, Truck } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../../features/cart/CartContext";
import { formatPrice, products } from "../../features/products/demoData";

export default function ProductDetailPage() {
  const { slug } = useParams();
  const product = products.find((item) => item.slug === slug);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const { addItem } = useCart();

  if (!product) {
    return <main className="pj-container min-h-[60vh] py-20"><p className="text-[10px] tracking-[0.2em] text-[#8f6d3f]">PANDURANG JEWELLERS</p><h1 className="pj-display mt-4 text-4xl">Product not found</h1><Link to="/collections" className="mt-7 inline-block border-b border-[#b9915b] pb-2 text-xs tracking-[0.1em]">BROWSE COLLECTIONS</Link></main>;
  }

  return (
    <main className="pj-container py-8 sm:py-12">
      <Link to="/collections" className="mb-7 inline-flex items-center gap-2 text-[10px] tracking-[0.12em] text-[#777168]"><ArrowLeft size={14} /> BACK TO COLLECTIONS</Link>
      <div className="grid gap-9 md:grid-cols-2 md:gap-14">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="overflow-hidden bg-[#f3eee5] sm:col-span-2"><img src={product.image} alt={product.name} className="aspect-[0.92] w-full object-cover sm:aspect-[1.08]" /></div>
          <div className="hidden overflow-hidden bg-[#f3eee5] sm:block"><img src={product.image} alt={product.name + " detail view"} className="aspect-square w-full object-cover" /></div>
          <div className="hidden items-center justify-center bg-[#f3eee5] p-8 text-center sm:flex"><div><p className="pj-display text-2xl">Made to be treasured</p><p className="mt-3 text-xs leading-6 text-[#777168]">Thoughtful details, timeless design, and care in every piece.</p></div></div>
        </div>
        <section className="py-2 md:py-8">
          <p className="text-[10px] tracking-[0.18em] text-[#8f6d3f]">{product.material.toUpperCase()}</p>
          <h1 className="pj-display mt-3 text-4xl font-normal leading-tight sm:text-5xl">{product.name}</h1>
          <p className="mt-4 text-lg">{formatPrice(product.price)}</p>
          <p className="mt-6 text-sm leading-7 text-[#777168]">{product.description}</p>
          <div className="my-7 grid grid-cols-2 border-y border-[#e8e0d4] py-5 text-xs"><div><p className="text-[#777168]">Purity</p><p className="mt-1.5">{product.purity}</p></div><div><p className="text-[#777168]">Approx. weight</p><p className="mt-1.5">{product.weight}</p></div></div>
          <div className="flex items-center gap-4"><span className="text-xs">Quantity</span><div className="flex items-center border border-[#d9d0c3]"><button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))} className="p-2.5"><Minus size={14} /></button><span className="min-w-8 text-center text-xs">{quantity}</span><button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(10, value + 1))} className="p-2.5"><Plus size={14} /></button></div><span className={"text-xs " + (product.inStock ? "text-green-800" : "text-red-700")}>{product.inStock ? "In stock" : "Currently unavailable"}</span></div>
          <div className="mt-7 flex gap-3"><button type="button" disabled={!product.inStock} onClick={() => { addItem(product, quantity); setAdded(true); }} className="flex-1 bg-[#302d29] px-5 py-4 text-[10px] tracking-[0.16em] text-white transition-colors hover:bg-[#8f6d3f] disabled:cursor-not-allowed disabled:opacity-50">{added ? "ADDED TO BAG" : "ADD TO BAG"}</button><button type="button" aria-label="Toggle wishlist" onClick={() => setWishlisted((value) => !value)} className="border border-[#d9d0c3] px-4"><Heart size={18} className={wishlisted ? "fill-[#b9915b] text-[#b9915b]" : ""} strokeWidth={1.5} /></button></div>
          <Link to="/cart" className="mt-4 inline-block text-xs underline underline-offset-4">View shopping bag</Link>
          <div className="mt-8 space-y-4 border-t border-[#e8e0d4] pt-6 text-xs text-[#777168]"><p className="flex items-center gap-3"><Truck size={16} strokeWidth={1.5} /> Shipping details will be confirmed by the store.</p><p className="flex items-center gap-3"><ShieldCheck size={16} strokeWidth={1.5} /> Product and purity information is managed by Pandurang Jewellers.</p></div>
        </section>
      </div>
    </main>
  );
}

import { Link } from "react-router-dom";
import { formatPrice } from "../../features/products/demoData";
import type { Product } from "../../types/product";

export default function RelatedProducts({ currentProduct, products }: { currentProduct: Product; products: Product[] }) {
  const related = products
    .filter((product) => product.id !== currentProduct.id)
    .filter((product) => product.categorySlugs.some((slug) => currentProduct.categorySlugs.includes(slug)))
    .slice(0, 4);
  const items = related.length ? related : products.filter((product) => product.id !== currentProduct.id).slice(0, 4);

  if (!items.length) return null;

  return (
    <section className="min-w-0 py-5 lg:py-6">
      <div className="flex items-end justify-between gap-3 border-b border-[#e8e0d4] pb-3">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#8f6d3f]">Chosen for you</p>
          <h2 className="pj-display mt-1 text-xl text-[#541820] sm:text-2xl">You may also <span className="italic text-[#9a6c2b]">love</span></h2>
        </div>
        <Link className="hidden border-b border-[#b9915b] pb-1 text-[8px] font-medium uppercase tracking-[0.13em] text-[#514b44] transition-colors hover:text-[#9a6c2b] sm:inline-flex" to="/collections">View all pieces</Link>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 sm:gap-4">
        {items.map((product) => (
          <Link className="group min-w-0" key={product.id} to={`/product/${product.slug}`}>
            <div className="relative overflow-hidden border border-[#e8e0d4] bg-[#f3eee5] transition-shadow duration-300 group-hover:shadow-[0_8px_20px_rgba(58,40,25,0.12)]">
              <img alt={product.name} className="aspect-[1.12] w-full object-cover transition-transform duration-700 group-hover:scale-[1.05]" loading="lazy" src={product.image} />
              {product.label && <span className="absolute left-2 top-2 bg-[#fbf8f3]/95 px-2 py-1 text-[7px] font-medium uppercase tracking-[0.12em] text-[#514b44]">{product.label}</span>}
            </div>
            <p className="mt-2 text-[7px] uppercase tracking-[0.1em] text-[#8f6d3f]">{product.material}</p>
            <p className="mt-0.5 font-sans text-[10px] leading-4 text-[#302d29] transition-colors group-hover:text-[#8f6d3f] sm:text-[11px]">{product.name}</p>
            <p className="mt-1 text-[10px] text-[#302d29]">{formatPrice(product.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

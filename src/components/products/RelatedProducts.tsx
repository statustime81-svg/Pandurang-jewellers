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
    <section className="mx-auto max-w-[1440px] px-5 py-12 sm:px-8 sm:py-16 lg:px-12">
      <p className="text-[10px] uppercase tracking-[0.2em] text-[#8f6d3f]">You may also love</p>
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
        {items.map((product) => (
          <Link className="group" key={product.id} to={`/product/${product.slug}`}>
            <img alt={product.name} className="aspect-[0.82] w-full bg-[#f3eee5] object-cover transition-transform duration-500 group-hover:scale-[1.02]" src={product.image} />
            <p className="pj-display mt-3 text-lg">{product.name}</p>
            <p className="mt-1 text-xs">{formatPrice(product.price)}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

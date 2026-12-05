import { Search } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { formatPrice, products } from "../../features/products/demoData";

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const normalizedQuery = query.trim().toLowerCase();
  const matches = normalizedQuery
    ? products.filter((product) =>
        [product.name, product.material, ...product.categories]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : [];

  return (
    <main className="pj-container min-h-[60vh] py-12 sm:py-16">
      <p className="text-[10px] tracking-[0.22em] text-[#8f6d3f]">FIND YOUR PIECE</p>
      <h1 className="pj-display mt-3 text-4xl">Search jewellery</h1>
      <form
        className="mt-7 flex max-w-2xl border border-[#d9d0c3] bg-white"
        onSubmit={(event) => {
          event.preventDefault();
          const formData = new FormData(event.currentTarget);
          setSearchParams({ q: String(formData.get("q") ?? "") });
        }}
      >
        <label className="sr-only" htmlFor="catalogue-search">Search products</label>
        <input
          id="catalogue-search"
          name="q"
          defaultValue={query}
          placeholder="Try gold, earrings, or rings"
          className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none"
        />
        <button aria-label="Search" className="px-4 text-[#8f6d3f]" type="submit">
          <Search size={18} />
        </button>
      </form>

      {normalizedQuery && (
        <p className="mt-7 text-xs text-[#777168]">
          {matches.length} result{matches.length === 1 ? "" : "s"} for “{query}”
        </p>
      )}

      {normalizedQuery && matches.length > 0 && (
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {matches.map((product) => (
            <Link className="group" key={product.id} to={`/product/${product.slug}`}>
              <img
                alt={product.name}
                className="aspect-[0.82] w-full bg-[#f3eee5] object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                src={product.image}
              />
              <p className="mt-3 text-[9px] uppercase tracking-[0.12em] text-[#8f6d3f]">{product.material}</p>
              <h2 className="pj-display mt-1 text-lg">{product.name}</h2>
              <p className="mt-1 text-xs">{formatPrice(product.price)}</p>
            </Link>
          ))}
        </div>
      )}

      {normalizedQuery && matches.length === 0 && (
        <p className="mt-5 border border-[#e8e0d4] bg-white p-6 text-sm text-[#777168]">
          No matching pieces found. Try a different search term.
        </p>
      )}
    </main>
  );
}

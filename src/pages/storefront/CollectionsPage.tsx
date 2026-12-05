import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Grid2X2, Heart, List, ShoppingBag, SlidersHorizontal } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useCart } from "../../features/cart/CartContext";
import { formatPrice } from "../../features/products/demoData";
import { listStorefrontCategories, listStorefrontProducts } from "../../services/api/products";
import type { Product } from "../../types/product";

type SortMode = "featured" | "newest" | "price-low" | "price-high" | "name";
type ViewMode = "grid" | "feed";

const priceRanges = [
  { value: "under-10000", label: "Under ₹10,000", min: 0, max: 9999 },
  { value: "10000-25000", label: "₹10,000 – ₹25,000", min: 10000, max: 25000 },
  { value: "25000-50000", label: "₹25,000 – ₹50,000", min: 25000, max: 50000 },
  { value: "over-50000", label: "Over ₹50,000", min: 50001, max: Infinity },
];

export default function CollectionsPage() {
  const { slug } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Array<{ name: string; slug: string; image: string }>>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [sort, setSort] = useState<SortMode>("featured");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [addedId, setAddedId] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [newOnly, setNewOnly] = useState(false);
  const [selectedPriceRange, setSelectedPriceRange] = useState("");
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [view, setView] = useState<ViewMode>("grid");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const { addItem } = useCart();
  useEffect(() => {
    let active = true;
    Promise.all([listStorefrontProducts(), listStorefrontCategories()])
      .then(([productRows, categoryRows]) => {
        if (active) {
          setProducts(productRows);
          setCategories(categoryRows);
        }
      })
      .finally(() => {
        if (active) setCatalogLoading(false);
      });
    return () => { active = false; };
  }, []);
  const activeCategory = categories.find((category) => category.slug === slug);
  const materials = useMemo(() => [...new Set(products.map((product) => product.material))].sort(), [products]);

  const visibleProducts = useMemo(() => {
    let filtered = slug ? products.filter((product) => product.categories.includes(slug)) : [...products];
    if (availableOnly) filtered = filtered.filter((product) => product.inStock);
    if (newOnly) filtered = filtered.filter((product) => product.label?.toLowerCase().includes("new"));
    if (selectedPriceRange) {
      const range = priceRanges.find((item) => item.value === selectedPriceRange);
      if (range) filtered = filtered.filter((product) => product.price >= range.min && product.price <= range.max);
    }
    if (selectedMaterials.length) filtered = filtered.filter((product) => selectedMaterials.includes(product.material));
    if (selectedCategories.length) {
      filtered = filtered.filter((product) => selectedCategories.some((category) => product.categories.includes(category)));
    }
    const result = [...filtered];
    if (sort === "newest") result.sort((a, b) => Number(b.label?.toLowerCase().includes("new")) - Number(a.label?.toLowerCase().includes("new")));
    if (sort === "price-low") result.sort((a, b) => a.price - b.price);
    if (sort === "price-high") result.sort((a, b) => b.price - a.price);
    if (sort === "name") result.sort((a, b) => a.name.localeCompare(b.name));
    return result;
  }, [products, slug, sort, availableOnly, newOnly, selectedPriceRange, selectedMaterials, selectedCategories]);

  function toggleFavorite(id: string) {
    setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  function toggleCategory(categorySlug: string) {
    setSelectedCategories((current) => current.includes(categorySlug)
      ? current.filter((item) => item !== categorySlug)
      : [...current, categorySlug]);
  }

  function toggleMaterial(material: string) {
    setSelectedMaterials((current) => current.includes(material)
      ? current.filter((item) => item !== material)
      : [...current, material]);
  }

  const heroImage = "/images/pandurang-ring-banner.webp";
  const collectionName = activeCategory?.name ?? "All jewellery";

  return (
    <main className="min-h-[65vh] bg-[#fbf8f3]">
      <section className="grid overflow-hidden border-b border-[#e8e0d4] bg-[#f4eee7] lg:grid-cols-2">
        <div className="relative min-h-[210px] overflow-hidden bg-[#eee5da] sm:min-h-[270px] lg:min-h-[310px]">
          <img alt={`${collectionName} collection by Pandurang Jewellers`} className="absolute inset-0 h-full w-full object-cover object-center" src={heroImage} />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/5 via-transparent to-[#f4eee7]/15" />
        </div>
        <div className="flex flex-col justify-center px-6 py-8 sm:px-10 sm:py-10 lg:px-14 xl:px-20">
          <p className="text-[9px] font-medium uppercase tracking-[0.22em] text-[#8f6d3f]">PANDURANG JEWELLERS</p>
          <h1 className="mt-3 font-sans text-2xl font-semibold uppercase tracking-[0.07em] text-[#302d29] sm:text-3xl">{slug ? `All ${activeCategory?.name ?? "Jewellery"}` : "Explore jewellery"}</h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#655e56] sm:text-[15px] sm:leading-7">
            Discover thoughtfully chosen pieces, crafted to mark your everyday and special moments.
          </p>
        </div>
      </section>

      <div className="pj-container">
        <div className="flex min-h-[64px] flex-wrap items-center justify-between gap-x-5 gap-y-2 border-b border-[#e8e0d4] py-4 text-[10px] tracking-[0.12em] sm:min-h-[72px]">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 uppercase text-[#514b44]">
            <Link className="transition-colors hover:text-[#9a6c2b]" to="/">Home</Link><span>/</span>
            <Link className="transition-colors hover:text-[#9a6c2b]" to="/collections">Jewellery</Link>
            {activeCategory && <><span>/</span><span className="text-[#8f6d3f]">{activeCategory.name}</span></>}
          </nav>
          <span className="font-sans text-xs tracking-normal text-[#514b44] sm:text-sm">{visibleProducts.length} {visibleProducts.length === 1 ? "piece" : "pieces"}</span>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <span className="mr-1 hidden text-[9px] uppercase tracking-[0.12em] sm:inline">View</span>
            <button aria-label="Grid view" aria-pressed={view === "grid"} className={`grid h-8 w-8 place-items-center transition-colors ${view === "grid" ? "text-[#541820]" : "text-[#8e877e] hover:text-[#541820]"}`} onClick={() => setView("grid")} type="button"><Grid2X2 size={17} strokeWidth={1.5} /></button>
            <button aria-label="Feed view" aria-pressed={view === "feed"} className={`grid h-8 w-8 place-items-center transition-colors ${view === "feed" ? "text-[#541820]" : "text-[#8e877e] hover:text-[#541820]"}`} onClick={() => setView("feed")} type="button"><List size={19} strokeWidth={1.5} /></button>
          </div>
        </div>

        <div className="flex items-center justify-between py-4 lg:hidden">
          <button aria-expanded={filtersOpen} className="inline-flex items-center gap-2 border border-[#d9d0c3] px-3 py-2 text-[10px] font-medium uppercase tracking-[0.12em] text-[#302d29] transition-colors hover:border-[#b9915b] hover:text-[#8f6d3f]" onClick={() => setFiltersOpen((open) => !open)} type="button">
            <SlidersHorizontal size={14} /> Filters <ChevronDown className={`transition-transform ${filtersOpen ? "rotate-180" : ""}`} size={13} />
          </button>
          <label className="flex items-center gap-2 text-[10px] uppercase tracking-[0.1em] text-[#514b44]">
            Sort
            <select aria-label="Sort products" className="max-w-[140px] bg-transparent py-2 text-xs normal-case tracking-normal outline-none" onChange={(event) => setSort(event.target.value as SortMode)} value={sort}>
              <option value="featured">Featured</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name</option>
            </select>
          </label>
        </div>

        <div className="grid gap-7 pb-14 lg:grid-cols-[190px_minmax(0,1fr)] lg:gap-9 lg:pt-7">
          <aside className={`${filtersOpen ? "block" : "hidden"} border-y border-[#e8e0d4] py-5 lg:block lg:border-0 lg:py-0`}>
            <section>
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#302d29]">Sort by</h2>
              <div className="mt-3 space-y-3">
                {[
                  ["featured", "Featured"],
                  ["newest", "Newest"],
                  ["price-low", "Price: low to high"],
                  ["price-high", "Price: high to low"],
                  ["name", "Name"],
                ].map(([value, label]) => (
                  <label className="flex cursor-pointer items-center gap-2.5 text-[11px] uppercase tracking-[0.04em] text-[#514b44]" key={value}>
                    <input checked={sort === value} className="accent-[#541820]" name="collection-sort" onChange={() => setSort(value as SortMode)} type="radio" value={value} />{label}
                  </label>
                ))}
              </div>
            </section>

            <section className="mt-7 border-t border-[#e8e0d4] pt-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#302d29]">Filter by</h2>
              <div className="mt-3 space-y-3">
                <label className="flex cursor-pointer items-center gap-2.5 text-[11px] uppercase tracking-[0.04em] text-[#514b44]">
                  <input checked={availableOnly} className="accent-[#541820]" onChange={(event) => setAvailableOnly(event.target.checked)} type="checkbox" />Available online
                </label>
                <label className="flex cursor-pointer items-center gap-2.5 text-[11px] uppercase tracking-[0.04em] text-[#514b44]">
                  <input checked={newOnly} className="accent-[#541820]" onChange={(event) => setNewOnly(event.target.checked)} type="checkbox" />New arrivals
                </label>
              </div>
            </section>

            <section className="mt-7 border-t border-[#e8e0d4] pt-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#302d29]">Price</h2>
              <div className="mt-3 space-y-3">
                <label className="flex cursor-pointer items-center gap-2.5 text-[11px] text-[#514b44]">
                  <input checked={!selectedPriceRange} className="accent-[#541820]" name="price-range" onChange={() => setSelectedPriceRange("")} type="radio" />All prices
                </label>
                {priceRanges.map((range) => (
                  <label className="flex cursor-pointer items-center gap-2.5 text-[11px] text-[#514b44]" key={range.value}>
                    <input checked={selectedPriceRange === range.value} className="accent-[#541820]" name="price-range" onChange={() => setSelectedPriceRange(range.value)} type="radio" />{range.label}
                  </label>
                ))}
              </div>
            </section>

            <section className="mt-7 border-t border-[#e8e0d4] pt-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#302d29]">Material</h2>
              <div className="mt-3 space-y-3">
                {materials.map((material) => (
                  <label className="flex cursor-pointer items-start gap-2.5 text-[11px] text-[#514b44]" key={material}>
                    <input checked={selectedMaterials.includes(material)} className="mt-0.5 accent-[#541820]" onChange={() => toggleMaterial(material)} type="checkbox" />{material}
                  </label>
                ))}
              </div>
            </section>

            <section className="mt-7 border-t border-[#e8e0d4] pt-5">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#302d29]">Collection</h2>
              <div className="mt-3 space-y-3">
                {categories.map((category) => (
                  <label className="flex cursor-pointer items-center gap-2.5 text-[11px] uppercase tracking-[0.04em] text-[#514b44]" key={category.slug}>
                    <input checked={selectedCategories.includes(category.slug)} className="accent-[#541820]" onChange={() => toggleCategory(category.slug)} type="checkbox" />{category.name}
                  </label>
                ))}
              </div>
            </section>
          </aside>

          <section aria-label={`${collectionName} products`}>
            <div className="mb-5 hidden justify-end lg:flex">
              <label className="flex items-center gap-2 text-[10px] uppercase tracking-[0.1em] text-[#514b44]">
                Sort by
                <select aria-label="Sort products" className="border-b border-[#d9d0c3] bg-transparent px-1 py-2 text-xs normal-case tracking-normal outline-none focus:border-[#b9915b]" onChange={(event) => setSort(event.target.value as SortMode)} value={sort}>
                  <option value="featured">Featured</option><option value="newest">Newest</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name</option>
                </select>
              </label>
            </div>

            {catalogLoading ? (
              <div className="py-20 text-center text-sm text-[#777168]">Loading jewellery…</div>
            ) : visibleProducts.length === 0 ? (
              <div className="py-20 text-center">
                <h2 className="pj-display text-3xl text-[#302d29]">No pieces in this collection yet</h2>
                <p className="mt-3 text-sm text-[#777168]">Try changing your filters or explore all jewellery.</p>
                <button className="mt-6 border-b border-[#b9915b] pb-2 text-xs tracking-[0.1em] text-[#541820]" onClick={() => { setSelectedCategories([]); setSelectedMaterials([]); setSelectedPriceRange(""); setAvailableOnly(false); setNewOnly(false); }} type="button">CLEAR FILTERS</button>
              </div>
            ) : (
              <div className={view === "grid" ? "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-6 xl:grid-cols-4" : "grid grid-cols-1 gap-5"}>
                {visibleProducts.map((product) => {
                  const selected = favorites.includes(product.id);
                  return (
                    <article key={product.id} className={view === "grid" ? "group min-w-0" : "group grid min-w-0 grid-cols-[112px_minmax(0,1fr)] gap-4 border-b border-[#e8e0d4] pb-5 sm:grid-cols-[160px_minmax(0,1fr)]"}>
                      <div className={`relative overflow-hidden bg-[#f3eee5] ${view === "grid" ? "aspect-[0.82]" : "aspect-square"}`}>
                        <Link aria-label={`View ${product.name}`} className="block h-full w-full" to={`/product/${product.slug}`}><img src={product.image} alt={product.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" /></Link>
                        {product.label && <span className="absolute left-2 top-2 bg-[#fbf9f5] px-2 py-1 text-[8px] uppercase tracking-[0.1em] text-[#302d29]">{product.label}</span>}
                        <button type="button" onClick={() => toggleFavorite(product.id)} aria-label={selected ? "Remove from wishlist" : "Add to wishlist"} className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-[#fbf9f5]/95 text-[#302d29] transition-all hover:scale-110 hover:text-[#8f6d3f]"><Heart size={15} className={selected ? "fill-[#b9915b] text-[#b9915b]" : ""} strokeWidth={1.5} /></button>
                        {view === "grid" && <button type="button" disabled={product.isDemo} onClick={() => { if (product.isDemo) return; addItem(product); setAddedId(product.id); }} className="absolute bottom-0 left-0 right-0 flex translate-y-full items-center justify-center gap-2 bg-[#fbf9f5]/95 py-3 text-[9px] tracking-[0.14em] transition-transform duration-300 group-hover:translate-y-0 disabled:cursor-not-allowed disabled:text-[#8b8278]"><ShoppingBag size={13} />{product.isDemo ? "SAMPLE · NOT FOR SALE" : addedId === product.id ? "ADDED TO BAG" : "ADD TO BAG"}</button>}
                      </div>
                      <div className={view === "grid" ? "pt-3" : "flex flex-col items-start justify-center py-2"}>
                        <p className="text-[9px] uppercase tracking-[0.1em] text-[#8f6d3f]">{product.material}</p>
                        <Link to={`/product/${product.slug}`} className="mt-1 block font-sans text-sm text-[#302d29] transition-colors hover:text-[#8f6d3f] sm:text-base">{product.name}</Link>
                        <p className="mt-1.5 text-xs text-[#302d29]">{formatPrice(product.price)}</p>
                        {view === "feed" && <button type="button" disabled={product.isDemo} onClick={() => { if (product.isDemo) return; addItem(product); setAddedId(product.id); }} className="mt-3 inline-flex items-center gap-2 border-b border-[#b9915b] pb-1 text-[9px] font-medium tracking-[0.13em] text-[#541820] transition-colors hover:text-[#9a6c2b] disabled:cursor-not-allowed disabled:opacity-60"><ShoppingBag size={13} />{product.isDemo ? "SAMPLE · NOT FOR SALE" : addedId === product.id ? "ADDED TO BAG" : "ADD TO BAG"}</button>}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import ProductGallery from "../../components/product/ProductGallery";
import ProductInformation from "../../components/product/ProductInformation";
import ProductDetailsAccordion from "../../components/product/ProductDetailsAccordion";
import RelatedProducts from "../../components/product/RelatedProducts";
import { demoProducts } from "../../data/demo/products";
import { getStorefrontProduct, listStorefrontProducts } from "../../services/api/products";
import CatalogueLoadingState from "../../components/catalogue/CatalogueLoadingState";
import type { Product } from "../../types/product";
import ProductReviewsSection from "../reviews/ProductReviewsSection";

export default function ProductDetailPage() {
  const { slug = "" } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let active = true;
    Promise.all([getStorefrontProduct(slug), listStorefrontProducts()]).then(([item, items]) => {
      if (active) { setProduct(item); setProducts(items); }
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [slug]);

  if (loading) return <CatalogueLoadingState label="Loading product details…" />;

  if (!product) {
    return (
      <main className="mx-auto max-w-3xl px-6 py-24 text-center">
        <h1 className="font-display text-5xl">Piece not found</h1>
        <Link className="mt-6 inline-block border-b border-champagne pb-1 font-sans text-sm" to="/collections">Browse collections</Link>
      </main>
    );
  }

  return (
    <>
      <div className="mx-auto max-w-[1440px] px-5 pt-7 font-sans text-[0.62rem] uppercase tracking-[0.13em] text-charcoal/45 sm:px-8 lg:px-12">
        <Link className="transition-colors hover:text-[#9a6c2b]" to="/">Home</Link>
        <span className="mx-2">/</span>
        <Link className="transition-colors hover:text-[#9a6c2b]" to="/collections">Collections</Link>
        <span className="mx-2">/</span>
        <span className="text-charcoal/70">{product.name}</span>
      </div>

      <main className="mx-auto grid max-w-[1440px] items-start gap-7 px-5 py-6 sm:px-8 sm:py-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-12 lg:px-12 lg:py-9">
        <ProductGallery product={product} />
        <ProductInformation product={product} />
      </main>

      <section className="mx-auto max-w-[1320px] border-y border-[#e8e0d4] bg-[#fbf1e7] px-5 sm:px-8 lg:px-10">
        <ProductDetailsAccordion product={product} />
      </section>
      <section className="mx-auto grid max-w-[1320px] gap-4 px-5 py-4 sm:px-8 lg:grid-cols-[1.45fr_1fr] lg:gap-6 lg:px-10 lg:py-5">
        <RelatedProducts currentProduct={product} products={products} />
        <ProductReviewsSection productId={product.id} isDemo={product.isDemo} />
      </section>
    </>
  );
}

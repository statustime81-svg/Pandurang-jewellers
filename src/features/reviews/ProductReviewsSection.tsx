import { BadgeCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { useProductReviews } from "../../hooks/useProductReviews";
import ReviewSummary from "../../components/reviews/ReviewSummary";
import ReviewStars from "../../components/reviews/ReviewStars";
import ReviewForm from "../../components/reviews/ReviewForm";
import CatalogueLoadingState from "../../components/catalogue/CatalogueLoadingState";
import type { ProductReview, ProductReviewSummary } from "../../types/review";

const demoReviews: ProductReview[] = [
  { id: "preview-review-1", product_id: "preview", rating: 5, title: "Beautiful in person", content: "The detailing is lovely and the earrings feel light enough to wear comfortably through the day.", display_name: "Ayesha K.", verified_purchase: true, approval_status: "approved", created_at: "2026-11-18T10:00:00.000Z" },
  { id: "preview-review-2", product_id: "preview", rating: 5, title: "A special keepsake", content: "The finish and presentation were wonderful. It feels even more graceful in person.", display_name: "Sneha P.", verified_purchase: true, approval_status: "approved", created_at: "2026-10-28T10:00:00.000Z" },
  { id: "preview-review-3", product_id: "preview", rating: 4, title: "Lovely craftsmanship", content: "A timeless design with a beautiful sparkle. I received several compliments.", display_name: "Priya D.", verified_purchase: true, approval_status: "approved", created_at: "2026-09-12T10:00:00.000Z" },
];
const demoSummary: ProductReviewSummary = { averageRating: 4.7, reviewCount: demoReviews.length, reviews: demoReviews };
const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

export default function ProductReviewsSection({ productId, isDemo = false }: { productId: string; isDemo?: boolean }) {
  const { user } = useAuth();
  const { summary, loading, error, refresh } = useProductReviews(productId);
  const [formOpen, setFormOpen] = useState(false);
  const isPreview = isDemo || !isUuid(productId);
  const visibleSummary = isPreview ? demoSummary : summary;
  const featuredReview = visibleSummary.reviews[0];

  return (
    <section className="min-w-0 border-t border-[#e8e0d4] py-5 lg:border-l lg:border-t-0 lg:py-6 lg:pl-6" aria-labelledby="product-reviews-heading">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e8e0d4] pb-3">
        <div>
          <p className="text-[9px] font-medium uppercase tracking-[0.2em] text-[#8f6d3f]">Customer notes</p>
          <h2 id="product-reviews-heading" className="pj-display mt-1 text-xl text-[#541820] sm:text-2xl">Customer reviews</h2>
        </div>
        {!isPreview && <span className="text-[8px] uppercase tracking-[0.12em] text-[#8b8278]">Admin approved</span>}
      </div>

      {loading && !isPreview && <div className="mt-4"><CatalogueLoadingState label="Loading reviews…" /></div>}
      {error && !isPreview && <p role="alert" className="mt-4 text-xs text-[#8c3d3d]">{error}</p>}
      {(!loading || isPreview) && (isPreview || !error) && (
        <>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="pj-display text-3xl text-[#302d29]">{visibleSummary.reviewCount ? visibleSummary.averageRating.toFixed(1) : "—"}</span>
            <ReviewStars rating={Math.round(visibleSummary.averageRating)} />
            <span className="text-[10px] text-[#655e56]">({visibleSummary.reviewCount} {visibleSummary.reviewCount === 1 ? "review" : "reviews"})</span>
          </div>
          {featuredReview ? (
            <article className="mt-3 border border-[#e8e0d4] bg-[#fbf8f3] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#302d29]">{featuredReview.display_name}</span>
                  {featuredReview.verified_purchase && <span className="inline-flex items-center gap-1 text-[8px] text-[#526c4f]"><BadgeCheck size={12} /> Verified purchase</span>}
                </div>
                <span className="text-[8px] text-[#8b8278]">{new Date(featuredReview.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</span>
              </div>
              <div className="mt-2"><ReviewStars rating={featuredReview.rating} /></div>
              {featuredReview.title && <h3 className="mt-2 text-[11px] font-medium text-[#302d29]">{featuredReview.title}</h3>}
              <p className="mt-1.5 text-[10px] leading-5 text-[#655e56]">{featuredReview.content}</p>
              {visibleSummary.reviews.length > 1 && <p className="mt-2 border-t border-[#e8e0d4] pt-2 text-[8px] uppercase tracking-[0.12em] text-[#8f6d3f]">+ {visibleSummary.reviews.length - 1} more customer stories</p>}
            </article>
          ) : (
            <p className="mt-3 border border-dashed border-[#d8c8ae] p-4 text-xs leading-5 text-[#655e56]">No approved reviews yet. Customer reviews added and approved in admin will appear here.</p>
          )}
          {isPreview && <p className="mt-2 text-[8px] uppercase tracking-[0.1em] text-[#8f6d3f]">Sample preview · live reviews managed in admin</p>}
          {!isPreview && <div className="mt-3">
            {user ? (
              <button className="text-[8px] uppercase tracking-[0.12em] text-[#541820] underline decoration-[#b9915b] underline-offset-4 hover:text-[#9a6c2b]" onClick={() => setFormOpen((open) => !open)} type="button">{formOpen ? "Close review form" : "Write a review"}</button>
            ) : (
              <Link className="text-[8px] uppercase tracking-[0.12em] text-[#541820] underline decoration-[#b9915b] underline-offset-4 hover:text-[#9a6c2b]" to="/auth/sign-in">Sign in to review</Link>
            )}
            {formOpen && user && <div className="mt-3"><ReviewForm productId={productId} onSubmitted={() => void refresh()} /></div>}
          </div>}
        </>
      )}
    </section>
  );
}

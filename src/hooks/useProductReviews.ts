import { useEffect, useState } from "react";
import { listApprovedProductReviews } from "../services/api/reviews";
import type { ProductReviewSummary } from "../types/review";

const empty: ProductReviewSummary = { averageRating: 0, reviewCount: 0, reviews: [] };
const isUuid = (value: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);

export function useProductReviews(productId: string) {
  const [summary, setSummary] = useState(empty);
  const [loading, setLoading] = useState(isUuid(productId));
  const [error, setError] = useState("");

  async function refresh() {
    if (!isUuid(productId)) {
      setSummary(empty);
      setError("");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      setSummary(await listApprovedProductReviews(productId));
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not load product reviews.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!isUuid(productId)) {
      setSummary(empty);
      setError("");
      setLoading(false);
      return;
    }

    let active = true;
    listApprovedProductReviews(productId)
      .then((data) => { if (active) setSummary(data); })
      .catch((error) => { if (active) setError(error instanceof Error ? error.message : "Could not load product reviews."); })
      .finally(() => { if (active) setLoading(false); });

    return () => { active = false; };
  }, [productId]);

  return { summary, loading, error, refresh };
}

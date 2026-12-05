import { MessageSquareText } from "lucide-react";
import type { ProductReviewSummary as Summary } from "../../types/review";
import ReviewStars from "./ReviewStars";
export default function ReviewSummary({summary}:{summary:Summary}){return <div className="flex flex-wrap items-center gap-3"><div className="flex items-center gap-2"><span className="font-display text-3xl">{summary.reviewCount?summary.averageRating.toFixed(1):"—"}</span><ReviewStars rating={Math.round(summary.averageRating)}/></div><span className="inline-flex items-center gap-1.5 font-sans text-xs text-charcoal/55"><MessageSquareText size={14}/>{summary.reviewCount} {summary.reviewCount===1?"review":"reviews"}</span></div>;}

import type { ProductReview } from "../../types/review";
import ReviewCard from "./ReviewCard";
export default function ReviewList({reviews}:{reviews:ProductReview[]}){if(!reviews.length)return <p className="py-6 font-sans text-sm text-charcoal/50">No approved reviews yet. Share your experience after delivery.</p>;return <div className="divide-y divide-charcoal/10">{reviews.map(review=><ReviewCard key={review.id} review={review}/>)}</div>;}

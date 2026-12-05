export type ReviewStatus="pending"|"approved"|"rejected";
export type ProductReview={id:string;product_id:string;user_id?:string;rating:number;title:string|null;content:string;display_name:string;verified_purchase:boolean;approval_status?:ReviewStatus;moderation_note?:string|null;moderated_at?:string|null;created_at:string;products?:{name:string;slug:string}|null};
export type ProductReviewSummary={averageRating:number;reviewCount:number;reviews:ProductReview[]};
export type SubmitReviewInput={productId:string;rating:number;title?:string;content:string};

export type ProductStructuredData = { name:string; sku:string; description:string; price:number; image:string|null; inStock:boolean; url:string };
export type SeoMetadata = { title:string; description:string; canonical:string; noindex:boolean; product?:ProductStructuredData };
export type BreadcrumbItem = { label:string; url:string };

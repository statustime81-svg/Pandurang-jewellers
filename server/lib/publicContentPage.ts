export type PublicContentPageRow = { title:string; slug:string; content:string; seo_title:string|null; seo_description:string|null; updated_at:string };
export function isPublicSlug(value:string){return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);}
export function toPublicContentPage(row:PublicContentPageRow){return {title:row.title,slug:row.slug,content:row.content,seo_title:row.seo_title,seo_description:row.seo_description,updated_at:row.updated_at};}

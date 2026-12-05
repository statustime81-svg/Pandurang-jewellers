export type PublicContentPage={title:string;slug:string;content:string;seo_title:string|null;seo_description:string|null;updated_at:string};
export type AdminContentPage=PublicContentPage&{id:string;status:"draft"|"published"};

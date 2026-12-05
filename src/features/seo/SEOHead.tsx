import { useEffect } from "react";
import type { SeoMetadata } from "../../types/seo";
import { getSiteOrigin } from "./seoConfig";
import { canonicalUrl } from "./seoUrl";

function upsertMeta(selector:string,attribute:string,value:string){let element=document.head.querySelector<HTMLMetaElement>(selector);if(!element){element=document.createElement("meta");document.head.appendChild(element);}element.setAttribute(attribute,value);}
export default function SEOHead({metadata}:{metadata:SeoMetadata}){
 useEffect(()=>{
  document.title=metadata.title;
  upsertMeta('meta[name="description"]',"content",metadata.description);
  upsertMeta('meta[name="robots"]',"content",metadata.noindex?"noindex,nofollow":"index,follow,max-image-preview:large");
  upsertMeta('meta[property="og:title"]',"content",metadata.title);
  upsertMeta('meta[property="og:description"]',"content",metadata.description);
  upsertMeta('meta[property="og:type"]',"content",metadata.product?"product":"website");
  upsertMeta('meta[property="og:url"]',"content",metadata.canonical||canonicalUrl(window.location.pathname));
  upsertMeta('meta[property="og:site_name"]',"content","PANDURANG Jewellers");
  if(metadata.product?.image)upsertMeta('meta[property="og:image"]',"content",metadata.product.image);else document.head.querySelector('meta[property="og:image"]')?.remove();
  upsertMeta('meta[name="twitter:card"]',"content",metadata.product?.image?"summary_large_image":"summary");
  let canonical=document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');if(!canonical){canonical=document.createElement("link");canonical.rel="canonical";document.head.appendChild(canonical);}canonical.href=metadata.canonical||getSiteOrigin()+window.location.pathname;
 },[metadata]);
 return null;
}

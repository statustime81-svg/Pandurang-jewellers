import type { PublicContentPage } from "../../types/contentPage";
import { getSiteOrigin } from "../seo/seoConfig";
export function getContentPageSeo(page:PublicContentPage){return{title:(page.seo_title?.trim()||page.title)+" | PANDURANG Jewellers",description:(page.seo_description?.trim()||page.content.replace(/\s+/g," ").trim()).slice(0,300),canonical:`${getSiteOrigin()}/pages/${page.slug}`,noindex:false};}

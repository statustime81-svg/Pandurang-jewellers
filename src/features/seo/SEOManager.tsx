import { useEffect,useMemo,useState } from "react";
import { Outlet,useLocation } from "react-router";
import type { BreadcrumbItem,SeoMetadata } from "../../types/seo";
import { getPublicSeoMetadata } from "../../services/api/publicSeo";
import { canonicalUrl } from "./seoUrl";
import { DEFAULT_DESCRIPTION,DEFAULT_TITLE,getSiteOrigin } from "./seoConfig";
import { noIndexPrefixes,routeMetadata } from "./metadataMap";
import SEOHead from "./SEOHead";
import ProductStructuredData from "./ProductStructuredData";
import BreadcrumbStructuredData from "./BreadcrumbStructuredData";

function fallback(path:string):SeoMetadata{const page=routeMetadata[path]??{title:DEFAULT_TITLE,description:DEFAULT_DESCRIPTION};return{...page,canonical:canonicalUrl(path),noindex:noIndexPrefixes.some(prefix=>path===prefix||path.startsWith(prefix+"/"))};}
function breadcrumbs(path:string,metadata:SeoMetadata):BreadcrumbItem[]{const base=getSiteOrigin();const items:BreadcrumbItem[]=[{label:"Home",url:base+"/"}];if(path.startsWith("/pages/")){items.push({label:metadata.title.split("|")[0].trim(),url:metadata.canonical});}else if(path.startsWith("/product/")){items.push({label:"Collections",url:base+"/collections"},{label:metadata.title.split("|")[0].trim(),url:metadata.canonical});}else if(path.startsWith("/collections/")){items.push({label:"Collections",url:base+"/collections"},{label:metadata.title.split("|")[0].trim(),url:metadata.canonical});}else if(path!=="/"){items.push({label:metadata.title.split("|")[0].trim(),url:metadata.canonical});}return items;}
export default function SEOManager(){const{pathname}=useLocation();const[metadata,setMetadata]=useState<SeoMetadata>(()=>fallback(pathname));
 useEffect(()=>{let active=true;const base=fallback(pathname);setMetadata(base);if(!/^\/(product|collections|pages)\/[^/]+$/.test(pathname))return()=>{active=false;};void getPublicSeoMetadata(pathname).then(result=>{if(!active)return;if(result.data)setMetadata(result.data);else setMetadata({...base,noindex:true});});return()=>{active=false;};},[pathname]);
 const crumbs=useMemo(()=>breadcrumbs(pathname,metadata),[pathname,metadata]);
 return <><SEOHead metadata={metadata}/>{metadata.product&&<ProductStructuredData product={metadata.product}/>}<BreadcrumbStructuredData items={crumbs}/><Outlet/></>;
}

import { getSiteOrigin } from "./seoConfig";
export function canonicalUrl(pathname:string){const clean=pathname.split(/[?#]/,1)[0]||"/";return getSiteOrigin()+(clean.startsWith("/")?clean:`/${clean}`);}
export function safeJsonLd(value:unknown){return JSON.stringify(value).replace(/</g,"\\u003c");}

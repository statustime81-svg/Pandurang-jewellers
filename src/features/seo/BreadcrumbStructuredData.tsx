import type { BreadcrumbItem } from "../../types/seo";
import JsonLd from "../../components/seo/JsonLd";
import { makeBreadcrumbSchema } from "./structuredData";
export default function BreadcrumbStructuredData({items}:{items:BreadcrumbItem[]}){return items.length>1?<JsonLd id="pj-breadcrumb-schema" data={makeBreadcrumbSchema(items)}/>:null;}

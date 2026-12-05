import type { ProductStructuredData as ProductData } from "../../types/seo";
import JsonLd from "../../components/seo/JsonLd";
import { makeProductSchema } from "./structuredData";
export default function ProductStructuredData({product}:{product:ProductData}){return <JsonLd id="pj-product-schema" data={makeProductSchema(product)}/>;}

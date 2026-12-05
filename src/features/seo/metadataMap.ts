import { BRAND_NAME, DEFAULT_DESCRIPTION, DEFAULT_TITLE } from "./seoConfig";
export const routeMetadata: Record<string,{title:string;description:string}> = {
  "/": { title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION },
  "/collections": { title: `Collections | ${BRAND_NAME}`, description: "Explore gold, diamond, and silver jewellery collections by PANDURANG Jewellers." },
  "/about": { title: `Our Story | ${BRAND_NAME}`, description: "Learn about the craftsmanship and values behind PANDURANG Jewellers." },
  "/contact": { title: `Contact | ${BRAND_NAME}`, description: "Contact PANDURANG Jewellers for product and store enquiries." },
  "/faq": { title: `FAQs | ${BRAND_NAME}`, description: "Find answers to shopping, jewellery, delivery, and order questions." },
  "/shipping": { title: `Shipping Information | ${BRAND_NAME}`, description: "Read the shipping information for PANDURANG Jewellers orders." },
  "/returns": { title: `Returns and Refunds | ${BRAND_NAME}`, description: "Read the return and refund information for PANDURANG Jewellers." },
  "/privacy": { title: `Privacy Policy | ${BRAND_NAME}`, description: "Read how PANDURANG Jewellers handles customer information." },
  "/terms": { title: `Terms and Conditions | ${BRAND_NAME}`, description: "Review the terms for using the PANDURANG Jewellers website." },
  "/search": { title: `Search Jewellery | ${BRAND_NAME}`, description: "Search jewellery products and collections from PANDURANG Jewellers." },
};
export const noIndexPrefixes = ["/admin","/staff","/account","/auth","/cart","/checkout","/search"];

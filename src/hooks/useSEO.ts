import { useEffect } from "react";
import { canonicalUrl } from "../features/seo/seoUrl";

export function useSEO(title: string, description: string, options: { noindex?: boolean; canonical?: string } = {}) {
  useEffect(() => {
    document.title = title;
    let descriptionTag = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!descriptionTag) { descriptionTag = document.createElement("meta"); descriptionTag.name = "description"; document.head.appendChild(descriptionTag); }
    descriptionTag.content = description;
    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!robots) { robots = document.createElement("meta"); robots.name = "robots"; document.head.appendChild(robots); }
    robots.content = options.noindex ? "noindex,nofollow" : "index,follow,max-image-preview:large";
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = options.canonical ?? canonicalUrl(window.location.pathname);
  }, [title, description, options.noindex, options.canonical]);
}

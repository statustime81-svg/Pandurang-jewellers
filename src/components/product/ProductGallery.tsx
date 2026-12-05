import { useEffect, useState } from "react";
import type { Product } from "../../types/product";

const fallbackImage = "/images/pandurang-collection-editorial.webp";

export default function ProductGallery({ product }: { product: Product }) {
  const images = [...new Set([product.image, ...(product.gallery ?? [])].filter(Boolean))];
  const [activeImage, setActiveImage] = useState(images[0] || fallbackImage);
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setActiveImage(images[0] || fallbackImage);
    setImageFailed(false);
  }, [product.id, product.image]);

  return (
    <div className="min-w-0">
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-[62px_minmax(0,1fr)]">
        {images.length > 1 && (
          <div className="order-2 flex gap-2 overflow-x-auto lg:order-1 lg:flex-col lg:overflow-visible">
            {images.map((image, index) => (
              <button
                aria-label={`View product image ${index + 1}`}
                aria-pressed={activeImage === image}
                className={`w-[54px] shrink-0 overflow-hidden border transition-all duration-300 lg:w-full ${
                  activeImage === image
                    ? "border-[#8f6d3f] shadow-[0_3px_12px_rgba(74,45,22,0.10)]"
                    : "border-[#e8e0d4] opacity-75 hover:border-[#b9915b] hover:opacity-100"
                }`}
                key={`${image}-${index}`}
                onClick={() => {
                  setActiveImage(image);
                  setImageFailed(false);
                }}
                type="button"
              >
                <img
                  alt=""
                  className="aspect-square w-full object-cover"
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = fallbackImage;
                  }}
                  src={image}
                />
              </button>
            ))}
          </div>
        )}

        <div className="group relative order-1 aspect-[1.12] min-h-[250px] min-w-0 overflow-hidden border border-[#e8e0d4] bg-[#f3eee5] sm:aspect-[1.3] sm:min-h-[320px] lg:order-2 lg:aspect-[1.38] lg:min-h-[360px]">
          <img
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
            decoding="async"
            onError={() => setImageFailed(true)}
            src={imageFailed ? fallbackImage : activeImage}
          />
          <span className="absolute bottom-3 left-3 bg-[#fbf8f3]/90 px-3 py-2 text-[8px] font-medium uppercase tracking-[0.16em] text-[#514b44]">
            Made with care
          </span>
          {images.length > 1 && (
            <span className="absolute right-3 top-3 bg-[#fbf8f3]/90 px-2.5 py-1.5 text-[8px] uppercase tracking-[0.12em] text-[#514b44]">
              {images.indexOf(activeImage) + 1} / {images.length}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
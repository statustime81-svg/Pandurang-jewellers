import { useState } from "react";
import type { Product } from "../../types/product";

export default function ProductGallery({ product }: { product: Product }) {
  const images = product.gallery.length ? product.gallery : [product.image];
  const [activeImage, setActiveImage] = useState(images[0]);

  return (
    <div className="min-w-0">
      <div className="overflow-hidden bg-[#f3eee5]">
        <img
          alt={product.name}
          className="aspect-[0.9] w-full object-cover"
          src={activeImage}
        />
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-4 gap-3">
          {images.map((image, index) => (
            <button
              aria-label={`View product image ${index + 1}`}
              aria-pressed={activeImage === image}
              className={`overflow-hidden border ${activeImage === image ? "border-[#8f6d3f]" : "border-transparent"}`}
              key={`${image}-${index}`}
              onClick={() => setActiveImage(image)}
              type="button"
            >
              <img alt="" className="aspect-square w-full object-cover" src={image} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

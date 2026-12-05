import { products } from "../../features/products/demoData";
import type { Product } from "../../types/product";

export const demoProducts: Product[] = products.map((product) => ({
  ...product,
  sku: product.id.toUpperCase(),
  shortDescription: product.description,
  weightGrams: Number.parseFloat(product.weight) || 0,
  sizeOptions: [],
  categorySlugs: product.categories,
  gallery: [product.image],
  isDemo: true,
}));

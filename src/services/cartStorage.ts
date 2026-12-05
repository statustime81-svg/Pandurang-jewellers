import type { Product } from "../types/product";

export type CartEntry = {
  product: Product;
  quantity: number;
  selectedSize?: string;
  variantId?: string | null;
};

const CART_KEY = "pandurang-cart";

export function getCartItems(): CartEntry[] {
  try {
    const stored = localStorage.getItem(CART_KEY);
    if (!stored) return [];
    const parsed: unknown = JSON.parse(stored);
    if (!Array.isArray(parsed)) return [];
    return parsed.flatMap((row: any) => {
      if (!row?.product?.id || !Number.isInteger(row.quantity) || row.quantity < 1) return [];
      return [{ product: row.product as Product, quantity: row.quantity, selectedSize: row.selectedSize || undefined, variantId: row.variantId || null }];
    });
  } catch {
    return [];
  }
}

function writeCart(items: CartEntry[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("pandurang-cart-updated", { detail: items }));
}

export function addToCart(product: Product, selectedSize?: string, variantId?: string) {
  const items = getCartItems();
  const existing = items.find((item) => item.product.id === product.id && item.selectedSize === selectedSize && item.variantId === (variantId || null));
  if (existing) writeCart(items.map((item) => item === existing ? { ...item, quantity: item.quantity + 1 } : item));
  else writeCart([...items, { product, quantity: 1, selectedSize, variantId: variantId || null }]);
}

export function setCartQuantity(productId: string, quantity: number, selectedSize?: string) {
  const next = Math.floor(Number(quantity));
  if (!Number.isFinite(next) || next < 1) return removeFromCart(productId, selectedSize);
  writeCart(getCartItems().map((item) => item.product.id === productId && item.selectedSize === selectedSize ? { ...item, quantity: next } : item));
}

export function removeFromCart(productId: string, selectedSize?: string) {
  writeCart(getCartItems().filter((item) => !(item.product.id === productId && item.selectedSize === selectedSize)));
}

export function clearCart() {
  writeCart([]);
}

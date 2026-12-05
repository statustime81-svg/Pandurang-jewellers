export type Product = {
  id: string;
  slug: string;
  name: string;
  categories: string[];
  material: string;
  price: number;
  image: string;
  label?: string;
  description: string;
  weight: string;
  purity: string;
  inStock: boolean;
};

export const categories = [
  { name: "Gold", slug: "gold", image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85" },
  { name: "Diamond", slug: "diamond", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85" },
  { name: "Earrings", slug: "earrings", image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85" },
  { name: "Rings", slug: "rings", image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85" },
  { name: "Necklaces", slug: "necklaces", image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85" },
  { name: "Bracelets", slug: "bracelets", image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85" },
  { name: "Silver", slug: "silver", image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=85" },
];

export const products: Product[] = [
  { id: "pj-001", slug: "noor-gold-earrings", name: "The Noor Gold Earrings", categories: ["gold", "earrings"], material: "22K Yellow Gold", price: 28450, image: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1000&q=85", label: "Bestseller", description: "A graceful gold design made to bring a quiet glow to everyday and occasion looks.", weight: "3.8 g", purity: "22K", inStock: true },
  { id: "pj-002", slug: "aarohi-diamond-ring", name: "Aarohi Diamond Ring", categories: ["diamond", "rings"], material: "18K Gold · Diamond", price: 42800, image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85", label: "New arrival", description: "A refined ring with a delicate silhouette and a brilliant centre stone.", weight: "2.6 g", purity: "18K", inStock: true },
  { id: "pj-003", slug: "meher-gold-pendant", name: "Meher Gold Pendant", categories: ["gold", "necklaces"], material: "22K Yellow Gold", price: 19650, image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85", description: "A timeless pendant shaped for easy layering and meaningful gifting.", weight: "2.1 g", purity: "22K", inStock: true },
  { id: "pj-004", slug: "sitara-everyday-bracelet", name: "Sitara Everyday Bracelet", categories: ["gold", "bracelets"], material: "18K Yellow Gold", price: 31200, image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85", description: "A slender bracelet with a polished finish for a subtle everyday statement.", weight: "4.2 g", purity: "18K", inStock: true },
  { id: "pj-005", slug: "tara-silver-studs", name: "Tara Silver Studs", categories: ["silver", "earrings"], material: "925 Sterling Silver", price: 3850, image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=1000&q=85", description: "Clean, understated silver studs designed to be worn on repeat.", weight: "2.4 g", purity: "925 Silver", inStock: true },
  { id: "pj-006", slug: "diya-gold-ring", name: "Diya Gold Ring", categories: ["gold", "rings"], material: "22K Yellow Gold", price: 22500, image: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1000&q=85", description: "A softly sculpted gold ring with a balanced, comfortable profile.", weight: "3.0 g", purity: "22K", inStock: true },
  { id: "pj-007", slug: "noor-diamond-pendant", name: "Noor Diamond Pendant", categories: ["diamond", "necklaces"], material: "18K Gold · Diamond", price: 36800, image: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=1000&q=85", label: "Featured", description: "A delicate diamond pendant that catches the light with every movement.", weight: "2.3 g", purity: "18K", inStock: true },
  { id: "pj-008", slug: "ruhi-silver-bracelet", name: "Ruhi Silver Bracelet", categories: ["silver", "bracelets"], material: "925 Sterling Silver", price: 6200, image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1000&q=85", description: "A polished sterling silver bracelet with a simple, versatile finish.", weight: "5.1 g", purity: "925 Silver", inStock: true },
];

export function formatPrice(amount: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(amount);
}

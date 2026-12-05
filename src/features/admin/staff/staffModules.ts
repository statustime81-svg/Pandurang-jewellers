import type { StaffModule } from "../../../types/staff";
export const staffModules: { id: StaffModule; label: string; description: string }[] = [
  { id: "orders", label: "Orders", description: "Review and process customer orders" },
  { id: "inventory", label: "Inventory", description: "View stock and record adjustments" },
  { id: "products", label: "Products", description: "View or manage the product catalogue" },
  { id: "categories", label: "Categories", description: "View or manage product categories" },
  { id: "pricing", label: "Jewellery pricing", description: "View or manage metal rates and product prices" },
  { id: "reviews", label: "Product reviews", description: "Moderate customer reviews" },
  { id: "cms", label: "Store content", description: "Manage banners, pages, and testimonials" },
  { id: "customers", label: "Customers", description: "View customer records" },
  { id: "coupons", label: "Coupons", description: "View or manage discount coupons" },
  { id: "refunds", label: "Refunds", description: "View refund requests and outcomes" },
  { id: "media", label: "Media library", description: "Upload and organise store images" },
];

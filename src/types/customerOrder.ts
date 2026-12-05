export type CustomerOrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
export type CustomerPaymentStatus = "pending" | "paid" | "failed" | "refunded" | "partially_refunded";

export type CustomerOrderItem = {
  id: string;
  product_id: string | null;
  variant_id?: string | null;
  product_name_snapshot?: string;
  product_name?: string;
  sku_snapshot?: string;
  product_sku?: string;
  price_snapshot?: number | string;
  unit_price?: number | string;
  quantity: number;
  line_total: number | string;
};

export type CustomerOrderHistory = {
  id: string;
  old_status?: string | null;
  new_status?: CustomerOrderStatus;
  from_status?: string | null;
  to_status?: CustomerOrderStatus;
  note?: string | null;
  created_at: string;
};

export type CustomerOrder = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: Record<string, string>;
  subtotal: number | string;
  discount_amount: number | string;
  shipping_amount: number | string;
  tax_amount: number | string;
  total_amount: number | string;
  payment_status: CustomerPaymentStatus;
  order_status: CustomerOrderStatus;
  payment_method?: string | null;
  payment_reference?: string | null;
  courier_name?: string | null;
  tracking_number?: string | null;
  cancellation_reason?: string | null;
  created_at?: string;
  placed_at?: string;
  order_items: CustomerOrderItem[];
  order_status_history: CustomerOrderHistory[];
};

export function orderItemName(item: CustomerOrderItem) {
  return item.product_name_snapshot ?? item.product_name ?? "Jewellery item";
}
export function orderItemSku(item: CustomerOrderItem) {
  return item.sku_snapshot ?? item.product_sku ?? "—";
}
export function orderItemPrice(item: CustomerOrderItem) {
  return Number(item.price_snapshot ?? item.unit_price ?? 0);
}

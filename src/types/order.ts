export type OrderStatus = "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export type OrderItemRecord = {
  id: string;
  product_id: string | null;
  product_name: string;
  product_sku: string;
  unit_price: number;
  quantity: number;
  line_total: number;
  selected_options: Record<string, string>;
};

export type OrderHistoryRecord = {
  id: string;
  from_status: OrderStatus | null;
  to_status: OrderStatus;
  note: string | null;
  created_at: string;
};

export type AdminOrderRecord = {
  id: string;
  order_number: string;
  customer_id: string | null;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: Record<string, string>;
  subtotal: number;
  discount_amount: number;
  shipping_amount: number;
  tax_amount: number;
  total_amount: number;
  coupon_code: string | null;
  order_status: OrderStatus;
  payment_status: PaymentStatus;
  payment_method: string | null;
  payment_reference: string | null;
  courier_name: string | null;
  tracking_number: string | null;
  cancellation_reason: string | null;
  refund_reason: string | null;
  placed_at: string;
  order_items: OrderItemRecord[];
  order_status_history: OrderHistoryRecord[];
};

export type OrderStatusUpdate = {
  orderId: string;
  status: OrderStatus;
  note?: string;
  courierName?: string;
  trackingNumber?: string;
};

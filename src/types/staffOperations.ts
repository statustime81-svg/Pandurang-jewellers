export type StaffOrder = {
  id: string; order_number: string; customer_name: string; customer_email: string; customer_phone: string;
  total_amount: number; payment_status: string; order_status: "pending"|"confirmed"|"processing"|"shipped"|"delivered"|"cancelled";
  courier_name: string|null; tracking_number: string|null; created_at: string;
};
export type StaffInventoryItem = {
  id: string; variant_id: string|null; name: string; sku: string; stock_quantity: number;
  low_stock_threshold: number; status: string; variant_name: string|null;
};

export type OverviewReport={totalOrders:number;pendingOrders:number;totalProducts:number;lowStockProducts:number;totalCustomers:number;paidSales:number;recentOrders:RecentOrder[]};
export type RecentOrder={id:string;order_number:string;customer_name:string;created_at:string;total_amount:number;payment_status:string;order_status:string};
export type DailySales={date:string;orders:number;paidOrders:number;revenue:number};
export type StatusCount={status:string;count:number};
export type SalesReport={startDate:string;endDate:string;totals:{orders:number;paid_orders:number;revenue:number};daily:DailySales[];orderStatuses:StatusCount[];paymentStatuses:StatusCount[]};
export type LowStockProduct={id:string;name:string;sku:string;stock_quantity:number;low_stock_threshold:number;status:string};

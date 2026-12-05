import { supabase } from "../../lib/supabase/client";
import type { AdminOrderRecord,OrderStatusUpdate } from "../../types/order";
function getClient(){if(!supabase)throw new Error("Supabase is not configured.");return supabase;}
export async function listAdminOrders():Promise<AdminOrderRecord[]>{
 const {data,error}=await getClient().from("orders").select("*,order_items(*),order_status_history(*)").order("created_at",{ascending:false}).limit(250);
 if(error)throw new Error(error.message||"Could not load orders.");
 return (data??[]).map((row:any)=>({
  ...row,customer_id:row.customer_id??row.user_id??null,placed_at:row.placed_at??row.created_at,
  subtotal:Number(row.subtotal??0),discount_amount:Number(row.discount_amount??0),shipping_amount:Number(row.shipping_amount??0),tax_amount:Number(row.tax_amount??0),total_amount:Number(row.total_amount??0),
  order_items:(row.order_items??[]).map((item:any)=>({...item,product_name:item.product_name??item.product_name_snapshot??"Jewellery item",product_sku:item.product_sku??item.sku_snapshot??"—",unit_price:Number(item.unit_price??item.price_snapshot??0),line_total:Number(item.line_total??0),selected_options:item.selected_options??{}})),
  order_status_history:(row.order_status_history??[]).map((entry:any)=>({...entry,from_status:entry.from_status??entry.old_status??null,to_status:entry.to_status??entry.new_status})).sort((a:any,b:any)=>new Date(a.created_at).getTime()-new Date(b.created_at).getTime()),
 })) as AdminOrderRecord[];
}
export async function updateAdminOrder(input:OrderStatusUpdate):Promise<void>{const {error}=await getClient().functions.invoke("admin-orders",{body:{action:"update_status",...input}});if(error)throw error;}

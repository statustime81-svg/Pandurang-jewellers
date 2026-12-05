import { adaptFetchHandler } from "../../../server/lib/apiHandlerAdapter.js";
import {jsonResponse,requireAdmin} from "../../../server/lib/requireAdmin.js";
async function fetchHandler(request: Request) {if(request.method!=="GET")return jsonResponse({error:"Method not allowed."},405);const auth=await requireAdmin(request);if("response" in auth)return auth.response;const{data,error}=await auth.client.from("products").select("id,name,sku,stock_quantity,low_stock_threshold,status").order("stock_quantity").limit(5000);if(error)return jsonResponse({error:error.message},500);return jsonResponse({data:(data??[]).filter((row:any)=>Number(row.stock_quantity)<=Number(row.low_stock_threshold)).slice(0,20)});}

export default adaptFetchHandler(fetchHandler);

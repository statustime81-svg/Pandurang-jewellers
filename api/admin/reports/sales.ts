import { adaptFetchHandler } from "../../../server/lib/apiHandlerAdapter.js";
import {jsonResponse,requireAdmin} from "../../../server/lib/requireAdmin.js";
import {parseDateRange} from "../../../server/lib/reportingValidation.js";
async function fetchHandler(request: Request) {if(request.method!=="GET")return jsonResponse({error:"Method not allowed."},405);const auth=await requireAdmin(request);if("response" in auth)return auth.response;const url=new URL(request.url),range=parseDateRange(url.searchParams.get("start"),url.searchParams.get("end"));if(typeof range==="string")return jsonResponse({error:range},400);const{data,error}=await auth.client.rpc("admin_sales_analytics",{p_start_date:range.startDate,p_end_date:range.endDate});if(error)return jsonResponse({error:error.message},500);return jsonResponse({data});}

export default adaptFetchHandler(fetchHandler);

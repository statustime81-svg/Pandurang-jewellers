import { adaptFetchHandler } from "../../../server/lib/apiHandlerAdapter.js";
import {jsonResponse,requireAdmin} from "../../../server/lib/requireAdmin.js";
async function fetchHandler(request: Request) {if(request.method!=="GET")return jsonResponse({error:"Method not allowed."},405);const auth=await requireAdmin(request);if("response" in auth)return auth.response;const{data,error}=await auth.client.rpc("admin_overview_report");if(error)return jsonResponse({error:error.message},500);return jsonResponse({data});}

export default adaptFetchHandler(fetchHandler);

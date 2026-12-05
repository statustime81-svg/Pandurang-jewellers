import { serverSupabase } from "../../../server/lib/supabaseAdmin";
import { jsonResponse } from "../../../server/lib/requireAdmin";
import { isPublicSlug,toPublicContentPage } from "../../../server/lib/publicContentPage";

export default {
  async fetch(request:Request){
    if(request.method!=="GET")return jsonResponse({error:"Method not allowed."},405);
    const slug=decodeURIComponent(new URL(request.url).pathname.split("/").filter(Boolean).at(-1)??"");
    if(!isPublicSlug(slug))return jsonResponse({error:"Page not found."},404);
    if(!serverSupabase)return jsonResponse({error:"Public content is temporarily unavailable."},503);
    const{data,error}=await serverSupabase.from("content_pages").select("title,slug,content,seo_title,seo_description,updated_at").eq("slug",slug).eq("status","published").maybeSingle();
    if(error)return jsonResponse({error:"Public content could not be loaded."},500);
    if(!data)return jsonResponse({error:"Page not found."},404);
    return Response.json({data:toPublicContentPage(data)},{headers:{"Cache-Control":"public, s-maxage=300, stale-while-revalidate=3600"}});
  },
};

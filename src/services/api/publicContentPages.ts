import type { PublicContentPage } from "../../types/contentPage";
export async function getPublicContentPage(slug:string):Promise<{data:PublicContentPage|null;error:string|null;status:number}>{
 try{const response=await fetch("/api/public/pages/"+encodeURIComponent(slug),{headers:{Accept:"application/json"}});const result=await response.json() as {data?:PublicContentPage;error?:string};return{data:result.data??null,error:response.ok?null:result.error??"Page could not be loaded.",status:response.status};}
 catch{return{data:null,error:"Could not reach the content service.",status:0};}
}

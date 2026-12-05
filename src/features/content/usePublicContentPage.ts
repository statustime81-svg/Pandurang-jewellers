import { useEffect,useState } from "react";
import { getPublicContentPage } from "../../services/api/publicContentPages";
import type { PublicContentPage } from "../../types/contentPage";
export function usePublicContentPage(slug:string|undefined){const[page,setPage]=useState<PublicContentPage|null>(null);const[loading,setLoading]=useState(true);const[error,setError]=useState("");useEffect(()=>{let active=true;if(!slug){setPage(null);setError("Page not found.");setLoading(false);return()=>{active=false;};}setLoading(true);setError("");void getPublicContentPage(slug).then(result=>{if(!active)return;setPage(result.data);setError(result.error??"");setLoading(false);});return()=>{active=false;};},[slug]);return{page,loading,error};}

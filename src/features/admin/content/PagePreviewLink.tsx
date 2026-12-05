import { ExternalLink } from "lucide-react";
import { Link } from "react-router";
export default function PagePreviewLink({slug,status}:{slug:string;status:"draft"|"published"}){return status==="published"?<Link to={`/pages/${slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 border border-[#e8e0d4] px-3 py-2 text-[9px] hover:border-[#b9915b]">VIEW PAGE <ExternalLink size={12}/></Link>:<span className="text-[10px] text-[#8c806f]">Publish to preview</span>;}

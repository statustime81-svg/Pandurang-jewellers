import { useParams } from "react-router";
import { usePublicContentPage } from "./usePublicContentPage";
import { getContentPageSeo } from "./contentPageSeo";
import { useSEO } from "../../hooks/useSEO";
import PublicContentBody from "../../components/content/PublicContentBody";
import ContentPageSkeleton from "../../components/content/ContentPageSkeleton";
import ContentPageError from "../../components/content/ContentPageError";
import ContentPageNotice from "../../components/content/ContentPageNotice";
export default function DynamicContentPage(){const{slug}=useParams();const{page,loading,error}=usePublicContentPage(slug);const seo=page?getContentPageSeo(page):{title:"PANDURANG Jewellers",description:"",canonical:window.location.origin+window.location.pathname};useSEO(seo.title,seo.description,{noindex:!page&&!loading,canonical:seo.canonical});if(loading)return <ContentPageSkeleton/>;if(error||!page)return <ContentPageError message={error||undefined}/>;return <main className="min-h-[60vh] px-5 py-14 sm:px-8 sm:py-20"><article className="mx-auto max-w-[820px]"><p className="text-[9px] tracking-[0.22em] text-[#987748]">PANDURANG JEWELLERS · STORE INFORMATION</p><h1 className="mt-4 font-display text-4xl leading-tight text-[#292821] sm:text-5xl">{page.title}</h1><div className="mt-8 h-px w-16 bg-[#c6a46b]"/><div className="mt-8"><PublicContentBody content={page.content}/></div><ContentPageNotice updatedAt={page.updated_at}/></article></main>;}

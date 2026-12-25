import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import { Skeleton } from "@/components/ui/skeleton";
import { Megaphone } from "lucide-react";
import PageHeader from "@/components/site/PageHeader";
import AnnouncementCard from "@/components/site/AnnouncementCard";
import EmptyState from "@/components/site/EmptyState";

export const Route = createFileRoute("/_site/annonces")({head:()=>({meta:[{title:"Annonces — VisibilitéPulse"},{name:"description",content:"Nouvelles fonctionnalités, informations, partenariats et conseils de visibilité."}]}),component:AnnouncementsPage});
function AnnouncementsPage(){
 const {data:announcements=[],isLoading}=useQuery({queryKey:["announcements"],queryFn:async()=>{const {data,error}=await supabase.from("announcement").select("*").eq("published",true).order("created_date",{ascending:false}).limit(30);if(error)throw error;return data??[];}});
 return <div className="container-page py-12"><PageHeader icon={Megaphone} eyebrow="Annonces" title="La vie de la plateforme" description="Les communications officielles de l'administration : nouveautés, partenariats, campagnes et conseils."/><div className="mt-8">{isLoading?<div className="grid gap-4 sm:grid-cols-2">{[0,1].map(i=><Skeleton key={i} className="h-48 rounded-3xl"/>)}</div>:announcements.length===0?<EmptyState title="Aucune annonce pour le moment" description="Les annonces officielles seront publiées ici."/>:<div className="grid gap-4 sm:grid-cols-2">{announcements.map(item=><AnnouncementCard key={item.id} announcement={item}/>)}</div>}</div></div>;
}

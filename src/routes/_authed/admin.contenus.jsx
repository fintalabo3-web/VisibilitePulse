import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery,useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { AnnouncementForm,FaqForm } from "@/components/admin/ContentForms";
import PublicContactCard from "@/components/admin/PublicContactCard";
import { formatDate } from "@/lib/format";
import { logAction } from "@/lib/admin-log";
import { useAuth } from "@/lib/AuthContext";

export const Route=createFileRoute("/_authed/admin/contenus")({component:AdminContent});
const IDEA_STATUS=[["nouvelle","Nouvelle"],["etudiee","À l'étude"],["acceptee","Acceptée"],["refusee","Non retenue"]];

function AdminContent(){
  const {user}=useAuth();const queryClient=useQueryClient();
  const [announcementOpen,setAnnouncementOpen]=useState(false),[faqOpen,setFaqOpen]=useState(false),[ideaNotes,setIdeaNotes]=useState({});
  const useTable=(key,table,order="created_date")=>useQuery({queryKey:key,queryFn:async()=>{const {data,error}=await supabase.from(table).select("*").order(order,{ascending:order==="order"}).limit(100);if(error)throw error;return data??[];}});
  const announcements=useTable(["admin-announcements"],"announcement");
  const faqs=useTable(["admin-faq"],"faq_item","order");
  const ideas=useTable(["admin-ideas"],"idea");
  const contacts=useTable(["admin-contacts"],"contact_message");
  const refresh=()=>{
    for(const key of [["admin-announcements"],["admin-faq"],["announcements"],["faq"],["admin-ideas"],["ideas"],["admin-contacts"],["admin-stats"]])queryClient.invalidateQueries({queryKey:key});
  };
  const removeItem=async(table,item,label)=>{
    try{const {error}=await supabase.from(table).delete().eq("id",item.id);if(error)throw error;
      await logAction(user?.full_name||user?.email,"Contenu supprimé",table,label);toast.success("Supprimé.");refresh();
    }catch(error){toast.error(error.message||"Suppression impossible.");}
  };
  const updateIdea=async(idea,status)=>{
    try{const {error}=await supabase.from("idea").update({status,admin_note:ideaNotes[idea.id]??idea.admin_note??""}).eq("id",idea.id);if(error)throw error;
      await logAction(user?.full_name||user?.email,"Idée mise à jour","idee",idea.title,status);toast.success("Idée mise à jour.");refresh();
    }catch(error){toast.error(error.message||"Mise à jour impossible.");}
  };
  const treatContact=async(message)=>{
    try{const {error}=await supabase.from("contact_message").update({status:"traite"}).eq("id",message.id);if(error)throw error;toast.success("Message marqué comme traité.");refresh();}
    catch(error){toast.error(error.message||"Action impossible.");}
  };
  const toggleAnnouncement=async(item)=>{
    try{const {error}=await supabase.from("announcement").update({published:!item.published}).eq("id",item.id);if(error)throw error;toast.success(item.published?"Annonce dépubliée.":"Annonce publiée.");refresh();}
    catch(error){toast.error(error.message||"Action impossible.");}
  };
  return <div>
    <p className="eyebrow">Contenus</p><h1 className="mt-2 font-display text-3xl font-normal">Communication officielle</h1>
    <div className="mt-6"><PublicContactCard/></div>
    <section className="mt-6"><div className="flex items-center justify-between"><h2 className="font-display text-xl font-normal">Annonces</h2><Button size="sm" className="rounded-full" onClick={()=>setAnnouncementOpen(true)}><Plus className="mr-1.5 h-3.5 w-3.5"/>Nouvelle annonce</Button></div>
      <div className="mt-3 space-y-2">{announcements.isLoading?<Skeleton className="h-20 rounded-2xl"/>:announcements.data?.length===0?<p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">Aucune annonce enregistrée.</p>:
        announcements.data?.map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card p-4"><div className="min-w-0"><p className="text-[13.5px] font-medium">{item.title}</p><p className="text-[11.5px] text-muted-foreground">{formatDate(item.created_date)} · {item.published?"Publiée":"Brouillon"}</p></div><div className="flex gap-2"><Button size="sm" variant="outline" className="rounded-full" onClick={()=>toggleAnnouncement(item)}>{item.published?"Dépublier":"Publier"}</Button><Button size="sm" variant="ghost" className="rounded-full text-[#A3352A]" onClick={()=>removeItem("announcement",item,item.title)}>Supprimer</Button></div></div>)}</div>
    </section>
    <section className="mt-10"><div className="flex items-center justify-between"><h2 className="font-display text-xl font-normal">FAQ</h2><Button size="sm" className="rounded-full" onClick={()=>setFaqOpen(true)}><Plus className="mr-1.5 h-3.5 w-3.5"/>Nouvelle question</Button></div>
      <div className="mt-3 space-y-2">{faqs.data?.length===0?<p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">Aucune question enregistrée.</p>:faqs.data?.map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/70 bg-card p-4"><p className="min-w-0 flex-1 text-[13px]">{item.question}</p><div className="flex items-center gap-2"><span className="text-[11px] text-muted-foreground">{item.published?"Publiée":"Brouillon"}</span><Button size="sm" variant="outline" className="rounded-full" onClick={async()=>{const {error}=await supabase.from("faq_item").update({published:!item.published}).eq("id",item.id);if(error)toast.error(error.message);else refresh();}}>{item.published?"Masquer":"Publier"}</Button><Button size="sm" variant="ghost" className="rounded-full text-[#A3352A]" onClick={()=>removeItem("faq_item",item,item.question)}>Supprimer</Button></div></div>)}</div>
    </section>
    <section className="mt-10"><h2 className="font-display text-xl font-normal">Boîte à idées</h2><div className="mt-3 space-y-2">{ideas.data?.length===0?<p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">Aucune suggestion pour le moment.</p>:ideas.data?.map(idea=><div key={idea.id} className="card-soft p-4"><p className="text-[13.5px] font-medium">{idea.title}</p><p className="mt-1 text-[12px] leading-relaxed text-muted-foreground">{idea.description}</p><div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center"><Textarea rows={1} value={ideaNotes[idea.id]??idea.admin_note??""} onChange={event=>setIdeaNotes(prev=>({...prev,[idea.id]:event.target.value}))} placeholder="Réponse de l'administration" className="min-h-[38px] flex-1 text-[12.5px]"/><select value={idea.status} onChange={event=>updateIdea(idea,event.target.value)} className="h-9 rounded-full border border-input bg-card px-3 text-[12px]" aria-label="Statut de l'idée">{IDEA_STATUS.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><Button size="sm" variant="outline" className="rounded-full" onClick={()=>updateIdea(idea,idea.status)}>Enregistrer</Button></div></div>)}</div></section>
    <section className="mt-10"><h2 className="font-display text-xl font-normal">Messages de contact</h2><div className="mt-3 space-y-2">{contacts.data?.length===0?<p className="rounded-2xl border border-dashed border-border bg-card/50 p-4 text-[12.5px] text-muted-foreground">Aucun message de contact.</p>:contacts.data?.map(message=><div key={message.id} className="rounded-2xl border border-border/70 bg-card p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-[13px] font-medium">{message.subject||"Sans sujet"} · {message.name}</p><span className="text-[11px] text-muted-foreground">{message.status==="traite"?"Traité":"Nouveau"}</span></div><p className="mt-1 text-[11.5px] text-muted-foreground">{message.email} · {formatDate(message.created_date)}</p><p className="mt-2 whitespace-pre-line text-[12.5px] leading-relaxed text-foreground/80">{message.message}</p><div className="mt-2 flex gap-2"><Button asChild size="sm" variant="outline" className="rounded-full"><a href={`mailto:${message.email}`}>Répondre par e-mail</a></Button>{message.status!=="traite"&&<Button size="sm" variant="ghost" className="rounded-full" onClick={()=>treatContact(message)}>Marquer traité</Button>}</div></div>)}</div></section>
    {announcementOpen&&<AnnouncementForm open={announcementOpen} onOpenChange={setAnnouncementOpen} onSaved={refresh}/>}
    {faqOpen&&<FaqForm open={faqOpen} onOpenChange={setFaqOpen} onSaved={refresh}/>}
  </div>;
}

import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";

const ANNOUNCEMENT_CATEGORIES = [["nouveaute","Nouveauté"],["information","Information"],["partenariat","Partenariat"],["campagne","Campagne"],["conseil","Conseil"],["evenement","Événement"]];
const FAQ_CATEGORIES = [["fonctionnement","Fonctionnement"],["inscription","Inscription"],["demandes","Demandes"],["missions","Missions"],["offres","Offres professionnelles"],["securite","Sécurité"],["profil","Profils"]];

export function AnnouncementForm({ open, onOpenChange, onSaved }) {
  const [form,setForm]=useState({title:"",body:"",image_url:"",link_url:"",category:"nouveaute",published:true});
  const [saving,setSaving]=useState(false);
  const set=(key,value)=>setForm(prev=>({...prev,[key]:value}));
  const field=key=>event=>set(key,event.target.value);
  const submit=async event=>{
    event.preventDefault();setSaving(true);
    try{
      const {error}=await supabase.from("announcement").insert(form);
      if(error)throw error;
      toast.success("Annonce enregistrée.");onSaved?.();onOpenChange(false);
      setForm({title:"",body:"",image_url:"",link_url:"",category:"nouveaute",published:true});
    }catch(error){toast.error(error.message||"Publication impossible.");}
    finally{setSaving(false);}
  };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg"><DialogHeader><DialogTitle className="font-display text-xl font-normal">Nouvelle annonce</DialogTitle></DialogHeader>
    <form className="space-y-3" onSubmit={submit}>
      <div><Label htmlFor="announcement-title">Titre</Label><Input id="announcement-title" required maxLength={160} value={form.title} onChange={field("title")} className="mt-1.5"/></div>
      <div><Label htmlFor="announcement-body">Texte</Label><Textarea id="announcement-body" required rows={5} value={form.body} onChange={field("body")} className="mt-1.5"/></div>
      <div className="grid gap-3 sm:grid-cols-2"><div><Label>Catégorie</Label><select value={form.category} onChange={field("category")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">{ANNOUNCEMENT_CATEGORIES.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>
      <div><Label>Lien (facultatif)</Label><Input type="url" value={form.link_url} onChange={field("link_url")} className="mt-1.5" placeholder="https://"/></div></div>
      <div><Label>URL de l'image (facultatif)</Label><Input type="url" value={form.image_url} onChange={field("image_url")} className="mt-1.5" placeholder="https://..."/></div>
      <div className="flex items-center justify-between"><span className="text-[13px]">Publier immédiatement</span><Switch checked={form.published} onCheckedChange={value=>set("published",value)}/></div>
      <Button type="submit" className="w-full rounded-full" disabled={saving}>{saving?"Enregistrement…":"Enregistrer l'annonce"}</Button>
    </form>
  </DialogContent></Dialog>;
}

export function FaqForm({ open,onOpenChange,onSaved }) {
  const [form,setForm]=useState({question:"",answer:"",category:"fonctionnement",order:0,published:true});
  const [saving,setSaving]=useState(false);
  const set=(key,value)=>setForm(prev=>({...prev,[key]:value}));
  const field=key=>event=>set(key,event.target.value);
  const submit=async event=>{
    event.preventDefault();setSaving(true);
    try{
      const {error}=await supabase.from("faq_item").insert({...form,order:Number(form.order)||0});
      if(error)throw error;
      toast.success("Question ajoutée.");onSaved?.();onOpenChange(false);
      setForm({question:"",answer:"",category:"fonctionnement",order:0,published:true});
    }catch(error){toast.error(error.message||"Enregistrement impossible.");}
    finally{setSaving(false);}
  };
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg"><DialogHeader><DialogTitle className="font-display text-xl font-normal">Nouvelle question</DialogTitle></DialogHeader>
    <form className="space-y-3" onSubmit={submit}>
      <div><Label>Question</Label><Input required value={form.question} onChange={field("question")} className="mt-1.5"/></div>
      <div><Label>Réponse</Label><Textarea required rows={5} value={form.answer} onChange={field("answer")} className="mt-1.5"/></div>
      <div className="grid gap-3 sm:grid-cols-2"><div><Label>Catégorie</Label><select value={form.category} onChange={field("category")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">{FAQ_CATEGORIES.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></div>
      <div><Label>Ordre d'affichage</Label><Input type="number" value={form.order} onChange={field("order")} className="mt-1.5"/></div></div>
      <div className="flex items-center justify-between"><span className="text-[13px]">Publier la question</span><Switch checked={form.published} onCheckedChange={value=>set("published",value)}/></div>
      <Button type="submit" className="w-full rounded-full" disabled={saving}>{saving?"Enregistrement…":"Ajouter la question"}</Button>
    </form>
  </DialogContent></Dialog>;
}

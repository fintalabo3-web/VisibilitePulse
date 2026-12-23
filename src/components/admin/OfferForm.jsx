import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Dialog,DialogContent,DialogHeader,DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PLATFORMS } from "@/lib/constants";

const EMPTY={title:"",platform:"instagram",description:"",offer_type:"personnalise",price_label:"Sur devis",duration:"",participants:"",features:"",status:"publiee"};
export default function OfferForm({open,onOpenChange,offer,onSaved}){
 const [form,setForm]=useState(()=>({...EMPTY,...(offer||{}),features:Array.isArray(offer?.features)?offer.features.join("\n"):offer?.features||""}));
 const [saving,setSaving]=useState(false);
 const set=(key,value)=>setForm(prev=>({...prev,[key]:value}));
 const field=key=>event=>set(key,event.target.value);
 const submit=async event=>{
  event.preventDefault();setSaving(true);
  try{
   const payload={...form,features:form.features.split("\n").map(line=>line.trim()).filter(Boolean)};
   const result=offer?await supabase.from("professional_offer").update(payload).eq("id",offer.id):await supabase.from("professional_offer").insert(payload);
   if(result.error)throw result.error;
   toast.success("Offre enregistrée.");onSaved?.();onOpenChange(false);
  }catch(error){toast.error(error.message||"Enregistrement impossible.");}
  finally{setSaving(false);}
 };
 return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg"><DialogHeader><DialogTitle className="font-display text-xl font-normal">{offer?"Modifier l'offre":"Nouvelle offre"}</DialogTitle></DialogHeader>
 <form className="space-y-3" onSubmit={submit}>
  <div><Label>Titre</Label><Input required value={form.title} onChange={field("title")} className="mt-1.5"/></div>
  <div className="grid gap-3 sm:grid-cols-2"><div><Label>Plateforme</Label><select value={form.platform} onChange={field("platform")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm">{PLATFORMS.map(item=><option key={item.value} value={item.value}>{item.label}</option>)}</select></div><div><Label>Type</Label><select value={form.offer_type} onChange={field("offer_type")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm"><option value="gratuit">Gratuit</option><option value="payant">Payant</option><option value="personnalise">Sur devis</option></select></div></div>
  <div><Label>Description</Label><Textarea required rows={3} value={form.description} onChange={field("description")} className="mt-1.5"/></div>
  <div className="grid gap-3 sm:grid-cols-2"><div><Label>Prix affiché</Label><Input value={form.price_label} onChange={field("price_label")} className="mt-1.5" placeholder="Sur devis"/></div><div><Label>Durée</Label><Input value={form.duration} onChange={field("duration")} className="mt-1.5" placeholder="2 semaines"/></div></div>
  <div><Label>Volume / participants</Label><Input value={form.participants} onChange={field("participants")} className="mt-1.5" placeholder="10 à 20 participants"/></div>
  <div><Label>Prestations (une par ligne)</Label><Textarea rows={4} value={form.features} onChange={field("features")} className="mt-1.5"/></div>
  <div><Label>Statut</Label><select value={form.status} onChange={field("status")} className="mt-1.5 h-10 w-full rounded-xl border border-input bg-card px-3 text-sm"><option value="publiee">Publiée</option><option value="brouillon">Brouillon</option></select></div>
  <p className="text-[11.5px] leading-relaxed text-muted-foreground">Aucun paiement en ligne. Les prix affichés servent de référence et ne garantissent aucun résultat.</p>
  <Button type="submit" className="w-full rounded-full" disabled={saving}>{saving?"Enregistrement…":"Enregistrer l'offre"}</Button>
 </form></DialogContent></Dialog>;
}

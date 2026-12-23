import { useEffect, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Send } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import EmptyState from "@/components/site/EmptyState";
import { formatDateTime } from "@/lib/format";
import { useAuth } from "@/lib/AuthContext";
import { sendMessage, markConversationRead } from "@/lib/server-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/tableau-de-bord/messages/$conversationId")({ component: ConversationPage });

function ConversationPage() {
  const { conversationId } = Route.useParams();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const send = useServerFn(sendMessage);
  const markRead = useServerFn(markConversationRead);
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const { data: conversation, isLoading } = useQuery({
    queryKey: ["conversation", conversationId],
    enabled: Boolean(supabase && user?.id),
    queryFn: async () => {
      const { data, error } = await supabase.from("conversation").select("*").eq("id", conversationId).maybeSingle();
      if (error) throw error;
      return data;
    },
    retry: false,
  });
  const { data: items = [] } = useQuery({
    queryKey: ["messages", conversationId],
    enabled: Boolean(conversation && user?.id),
    queryFn: async () => {
      const { data, error } = await supabase.from("message").select("*").eq("conversation_id", conversationId).order("created_date", { ascending: true }).limit(200);
      if (error) throw error;
      return data ?? [];
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [items.length]);

  useEffect(() => {
    if (!conversation || !user?.id) return;
    markRead({ data: { conversationId } }).catch((error) => console.error("Unable to mark conversation read:", error));
  }, [conversation?.id, user?.id, conversationId, markRead]);

  const submit = async (event) => {
    event.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    try {
      await send({ data: { conversationId, body: body.trim() } });
      setBody("");
      queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
      queryClient.invalidateQueries({ queryKey: ["conversation", conversationId] });
      queryClient.invalidateQueries({ queryKey: ["conversations", user?.id] });
    } catch (error) {
      toast.error(error.message || "Envoi impossible.");
    } finally { setSending(false); }
  };

  if (isLoading) return <Skeleton className="h-96 rounded-3xl" />;
  if (!conversation) return <EmptyState title="Conversation introuvable" description="Cet échange n'existe pas ou ne vous est pas accessible.">
    <Button asChild className="rounded-full"><Link to="/tableau-de-bord/messages">Retour aux messages</Link></Button>
  </EmptyState>;

  const other = conversation.user_a_id === user?.id ? conversation.user_b_name : conversation.user_a_name;
  return (
    <div>
      <Link to="/tableau-de-bord/messages" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Toutes les conversations</Link>
      <div className="card-soft mt-4 flex h-[calc(100vh-16rem)] min-h-[420px] flex-col">
        <div className="border-b border-border/70 px-5 py-4"><p className="font-display text-lg font-normal">{other || "Membre"}</p><p className="text-[11.5px] text-muted-foreground">{conversation.subject || "Conversation"}</p></div>
        <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
          {items.length === 0 ? <p className="text-center text-[12.5px] text-muted-foreground">Aucun message. Écrivez le premier.</p>
            : items.map((message) => {
              const mine = message.sender_id === user?.id;
              return <div key={message.id} className={cn("flex", mine ? "justify-end" : "justify-start")}>
                <div className={cn("max-w-[80%] rounded-2xl px-3.5 py-2.5", mine ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground")}>
                  <p className="whitespace-pre-line text-[13px] leading-relaxed">{message.body}</p>
                  <p className={cn("mt-1 text-[10px]", mine ? "text-primary-foreground/60" : "text-muted-foreground")}>{formatDateTime(message.created_date)}</p>
                </div>
              </div>;
            })}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={submit} className="flex items-end gap-2 border-t border-border/70 p-3">
          <Textarea value={body} onChange={(event) => setBody(event.target.value)} rows={1} maxLength={3000} placeholder="Écrire un message…" className="min-h-[44px] resize-none rounded-xl"
            onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); submit(event); } }} />
          <Button type="submit" size="icon" className="h-11 w-11 shrink-0 rounded-xl" disabled={sending || !body.trim()}><Send className="h-4 w-4" /></Button>
        </form>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">Les messages abusifs peuvent être signalés à l'administration. Aucun paiement ne doit être demandé entre membres.</p>
    </div>
  );
}

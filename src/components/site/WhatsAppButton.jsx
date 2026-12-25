import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSetting } from "@/lib/useSiteSetting";
import { cn } from "@/lib/utils";

export default function WhatsAppButton({ className, variant = "default" }) {
  const { data } = useSiteSetting();
  const number = (data?.whatsapp_number || "").replace(/[^\d]/g, "");
  if (!number) return null;

  return (
    <Button asChild variant={variant} className={cn("rounded-full", className)}>
      <a href={`https://wa.me/${number}`} target="_blank" rel="noreferrer noopener">
        <MessageCircle className="mr-1.5 h-4 w-4" /> Écrire sur WhatsApp
      </a>
    </Button>
  );
}
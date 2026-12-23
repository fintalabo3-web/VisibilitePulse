import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LinkEditor({ links, onChange }) {
  const update = (index, key, value) => {
    const next = links.map((link, i) => (i === index ? { ...link, [key]: value } : link));
    onChange(next);
  };

  return (
    <div className="space-y-2">
      {links.length === 0 && (
        <p className="text-[12px] text-muted-foreground">Ajoutez vos réseaux sociaux, applications ou sites.</p>
      )}
      {links.map((link, index) => (
        <div key={index} className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={link.label || ""}
            onChange={(event) => update(index, "label", event.target.value)}
            placeholder="Nom du lien (YouTube, mon site…)"
            className="sm:w-2/5"
          />
          <Input
            value={link.url || ""}
            onChange={(event) => update(index, "url", event.target.value)}
            placeholder="https://"
            className="flex-1"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => onChange(links.filter((_, i) => i !== index))}
            aria-label="Supprimer le lien"
          >
            <Trash2 className="h-4 w-4 text-muted-foreground" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="rounded-full"
        onClick={() => onChange([...links, { label: "", url: "", kind: "lien" }])}
      >
        <Plus className="mr-1.5 h-3.5 w-3.5" /> Ajouter un lien
      </Button>
    </div>
  );
}
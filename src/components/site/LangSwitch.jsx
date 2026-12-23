import { useI18n } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export default function LangSwitch({ className }) {
  const { lang, setLang } = useI18n();

  return (
    <div className={cn("inline-flex items-center rounded-full border border-border/70 bg-card/70 p-0.5", className)}>
      {["fr", "en"].map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => setLang(code)}
          aria-pressed={lang === code}
          className={cn(
            "rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide transition-colors",
            lang === code ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
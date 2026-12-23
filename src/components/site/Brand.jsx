import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export default function Brand({ className, asLink = true }) {
  const content = (
    <span className={cn("group inline-flex items-baseline gap-1.5", className)}>
      <span className="font-display text-[21px] font-semibold leading-none tracking-[-0.02em] text-primary sm:text-[23px]">
        VisibilitéPulse
      </span>
      <span className="h-1.5 w-1.5 rounded-full bg-signal transition-transform duration-300 group-hover:scale-150" />
    </span>
  );

  if (!asLink) return content;

  return (
    <Link to="/" aria-label="VisibilitéPulse — accueil">
      {content}
    </Link>
  );
}
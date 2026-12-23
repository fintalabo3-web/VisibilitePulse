import { cn } from "@/lib/utils";

export default function SectionHeading({ eyebrow, title, description, action, className }) {
  return (
    <div className={cn("flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="mt-2 font-display text-3xl font-semibold leading-[1.12] tracking-tight text-balance sm:text-[2.15rem]">
          {title}
        </h2>
        {description && <p className="mt-2.5 text-[15px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}
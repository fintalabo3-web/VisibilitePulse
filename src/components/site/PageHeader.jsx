import { cn } from "@/lib/utils";

export default function PageHeader({ eyebrow, title, description, icon: Icon, children, className }) {
  return (
    <div className={cn("flex flex-col gap-6 border-b border-border/70 pb-8 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="eyebrow flex items-center gap-1.5">
            {Icon && <Icon className="h-3.5 w-3.5 text-primary" />}
            {eyebrow}
          </p>
        )}
        <h1 className="mt-2 font-display text-3xl font-semibold leading-[1.1] tracking-tight text-balance sm:text-4xl">
          {title}
        </h1>
        {description && <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
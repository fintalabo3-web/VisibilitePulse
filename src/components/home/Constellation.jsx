const CHIPS = [
  { label: "YouTube", initial: "Y", position: "left-0 top-[10%]", delay: "0s" },
  { label: "Instagram", initial: "I", position: "right-0 top-[22%]", delay: "1.2s" },
  { label: "TikTok", initial: "T", position: "left-[2%] bottom-[20%]", delay: "2.1s" },
  { label: "LinkedIn", initial: "L", position: "right-[3%] bottom-[10%]", delay: "0.7s" },
  { label: "Telegram", initial: "G", position: "left-[38%] top-0", delay: "1.7s" },
];

export default function Constellation() {
  return (
    <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px]">
      <div className="absolute inset-x-4 inset-y-6 rounded-[2.5rem] border border-border/70 bg-white/60 backdrop-blur-sm" />
      <div className="absolute left-1/2 top-1/2 h-[74%] w-[74%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-primary/15" />
      <div className="absolute left-1/2 top-1/2 h-[96%] w-[96%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/10" />
      <div
        aria-hidden
        className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/25 opacity-50 blur-3xl"
      />

      <div className="absolute left-1/2 top-1/2 w-[72%] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border/80 bg-white p-5 shadow-[0_28px_70px_-38px_rgba(18,40,32,0.65)]">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-signal/10 px-2.5 py-1 text-[10.5px] font-semibold uppercase tracking-wide text-signal">
          Demande de soutien
        </span>
        <p className="mt-3 font-display text-[19px] leading-snug">Faire découvrir ma nouvelle chaîne</p>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted-foreground">
          Un regard, un partage, un retour sincère : chaque geste compte.
        </p>
        <div className="mt-4 flex items-center gap-2 border-t border-border/70 pt-3">
          <div className="flex -space-x-2">
            {["A", "M", "K"].map((letter, index) => (
              <span
                key={letter}
                className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-primary/90 text-[10px] font-semibold text-primary-foreground"
                style={{ opacity: 1 - index * 0.18 }}
              >
                {letter}
              </span>
            ))}
          </div>
          <span className="text-[11px] font-medium text-muted-foreground">Soutien communautaire</span>
        </div>
      </div>

      {CHIPS.map((chip) => (
        <div
          key={chip.label}
          className={`absolute ${chip.position} animate-floaty flex items-center gap-1.5 rounded-full border border-border/80 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-foreground shadow-[0_8px_20px_-12px_rgba(18,40,32,0.5)]`}
          style={{ animationDelay: chip.delay }}
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-secondary text-[9px] font-bold text-primary">
            {chip.initial}
          </span>
          {chip.label}
        </div>
      ))}
    </div>
  );
}
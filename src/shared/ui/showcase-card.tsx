export const showcaseCardClass =
  "group relative flex overflow-hidden rounded-2xl border border-ink/[0.08] bg-zinc-950/70 transition-[border-color,box-shadow,translate] duration-200 hover:border-blue-500/35 hover:shadow-[0_20px_56px_rgba(0,0,0,0.36)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring light:hover:shadow-[var(--card-shadow)] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none";

export const showcaseCardBadgeClass =
  "inline-flex rounded-full border border-blue-500/25 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-200";

export const showcaseCardArrowClass =
  "inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-ink/10 bg-ink/[0.03] text-zinc-400 transition-colors duration-200 group-hover:border-blue-500/40 group-hover:text-blue-300 group-focus-visible:border-blue-500/40 group-focus-visible:text-blue-300 motion-reduce:transition-none";

export function ShowcaseCardHighlight() {
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{ background: "radial-gradient(circle at 18% 0%, rgba(59,130,246,0.13), transparent 34%), linear-gradient(180deg, rgba(255,255,255,0.035), transparent 42%)" }}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-60"
        style={{ background: "linear-gradient(90deg, transparent, rgba(96,165,250,0.55), transparent)" }}
      />
    </>
  );
}

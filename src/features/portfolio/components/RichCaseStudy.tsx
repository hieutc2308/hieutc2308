import { AlertTriangle, ArrowDownRight, CheckCircle2, Database, ListOrdered } from "lucide-react";
import type { PortfolioProject } from "@/content/portfolio-projects";

type CaseStudy = NonNullable<PortfolioProject["caseStudy"]>;
type CaseStudyVisual = NonNullable<CaseStudy["sections"][number]["visual"]>;

function Visual({ visual }: { visual: CaseStudyVisual }) {
  if (visual.kind === "split-bar") {
    const total = visual.values.reduce((sum, item) => sum + item.value, 0);

    return (
      <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">{visual.label}</p>
          <p className="text-xs text-zinc-500">{visual.totalLabel}</p>
        </div>
        <div className="mt-5 flex h-4 overflow-hidden rounded-full border border-white/[0.08] bg-zinc-900" role="img" aria-label={visual.values.map((item) => `${item.label}: ${item.display}`).join(", ")}>
          {visual.values.map((item) => (
            <div
              key={item.label}
              className={item.tone === "blue" ? "bg-blue-500" : "bg-zinc-500"}
              style={{ width: `${(item.value / total) * 100}%` }}
            />
          ))}
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {visual.values.map((item) => (
            <div key={item.label} className="rounded-xl border border-white/[0.06] bg-zinc-950/60 p-3">
              <p className="text-xs font-medium text-zinc-400">{item.label}</p>
              <p className="mt-1 text-lg font-bold text-zinc-100">{item.display}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-zinc-500">{visual.note}</p>
      </div>
    );
  }

  if (visual.kind === "comparison") {
    const maxValue = Math.max(...visual.items.map((item) => item.value));

    return (
      <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">{visual.label}</p>
        <div className="mt-5 space-y-4" role="img" aria-label={visual.items.map((item) => `${item.label}: ${item.display}`).join(", ")}>
          {visual.items.map((item) => (
            <div key={item.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-zinc-300">{item.label}</span>
                <span className="font-bold text-zinc-100">{item.display}</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full rounded-full bg-blue-500" style={{ width: `${Math.max((item.value / maxValue) * 100, 1)}%` }} />
              </div>
            </div>
          ))}
        </div>
        <p className="mt-5 flex gap-2 text-xs leading-relaxed text-zinc-500"><ArrowDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" aria-hidden />{visual.note}</p>
      </div>
    );
  }

  if (visual.kind === "confusion-matrix") {
    const [[trueNegative, falsePositive], [falseNegative, truePositive]] = visual.values;
    const cells = [
      { label: `${visual.labels.negative} predicted as ${visual.labels.negative}`, value: trueNegative, tone: "bg-blue-500/15 text-blue-100" },
      { label: `${visual.labels.negative} predicted as ${visual.labels.positive}`, value: falsePositive, tone: "bg-zinc-900 text-zinc-400" },
      { label: `${visual.labels.positive} predicted as ${visual.labels.negative}`, value: falseNegative, tone: "bg-amber-500/10 text-amber-100" },
      { label: `${visual.labels.positive} predicted as ${visual.labels.positive}`, value: truePositive, tone: "bg-blue-500/15 text-blue-100" },
    ];

    return (
      <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-5">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-300"><CheckCircle2 className="h-4 w-4" aria-hidden />Test holdout confusion matrix</div>
        <div className="mt-5 grid grid-cols-[auto_1fr_1fr] gap-2 text-center text-xs">
          <span className="self-end pb-2 text-zinc-600">Actual / predicted</span>
          <span className="pb-2 font-semibold text-zinc-400">{visual.labels.negative}</span>
          <span className="pb-2 font-semibold text-zinc-400">{visual.labels.positive}</span>
          <span className="flex items-center justify-end pr-2 font-semibold text-zinc-400">{visual.labels.negative}</span>
          {cells.slice(0, 2).map((cell) => <div key={cell.label} className={`rounded-xl p-4 ${cell.tone}`} aria-label={`${cell.label}: ${cell.value}`}><span className="block text-2xl font-bold">{cell.value.toLocaleString()}</span></div>)}
          <span className="flex items-center justify-end pr-2 font-semibold text-zinc-400">{visual.labels.positive}</span>
          {cells.slice(2).map((cell) => <div key={cell.label} className={`rounded-xl p-4 ${cell.tone}`} aria-label={`${cell.label}: ${cell.value}`}><span className="block text-2xl font-bold">{cell.value.toLocaleString()}</span></div>)}
        </div>
        <p className="mt-5 text-xs leading-relaxed text-zinc-500">{visual.note}</p>
      </div>
    );
  }

  if (visual.kind === "finding-grid") {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">{visual.label}</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {visual.findings.map((finding) => (
            <div key={finding.label} className="rounded-xl border border-white/[0.06] bg-zinc-950/60 p-3">
              <p className="text-xs font-medium text-zinc-500">{finding.label}</p>
              <p className="mt-2 text-lg font-bold leading-tight text-zinc-100">{finding.value}</p>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">{finding.detail}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs leading-relaxed text-zinc-500">{visual.note}</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/[0.08] bg-black/20 p-5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-300"><ListOrdered className="h-4 w-4" aria-hidden />{visual.label}</div>
      <ol className="mt-4 space-y-2">
        {visual.items.map((item, index) => <li key={item} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-zinc-950/60 px-3 py-2.5 text-sm text-zinc-300"><span className="font-mono text-xs text-blue-400">{String(index + 1).padStart(2, "0")}</span>{item}</li>)}
      </ol>
      <p className="mt-4 text-xs leading-relaxed text-zinc-500">{visual.note}</p>
    </div>
  );
}

export function RichCaseStudy({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <div className="mt-14 space-y-14">
      {caseStudy.sections.map((section) => (
        <section key={section.id} aria-labelledby={section.id} className="grid gap-6 border-t border-white/[0.08] pt-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div>
            {section.eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">{section.eyebrow}</p>}
            <h2 id={section.id} className="mt-3 text-2xl font-bold leading-tight text-zinc-100 md:text-3xl">{section.title}</h2>
          </div>
          <div className="space-y-5">
            <div className="space-y-4 text-base leading-relaxed text-zinc-300">{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
            {section.bullets && <ul className="space-y-2 text-sm leading-relaxed text-zinc-400">{section.bullets.map((bullet) => <li key={bullet} className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />{bullet}</li>)}</ul>}
            {section.visual && <Visual visual={section.visual} />}
          </div>
        </section>
      ))}

      <section className="rounded-2xl border border-amber-400/15 bg-amber-400/[0.04] p-6" aria-labelledby="limitations">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-amber-200"><AlertTriangle className="h-4 w-4" aria-hidden />Limitations & next steps</div>
        <ul id="limitations" className="mt-5 grid gap-3 text-sm leading-relaxed text-zinc-300 md:grid-cols-2">
          {caseStudy.limitations.map((item) => <li key={item} className="rounded-xl border border-amber-100/[0.08] bg-black/10 p-4">{item}</li>)}
        </ul>
      </section>
    </div>
  );
}

export function CaseStudyProfile({ caseStudy }: { caseStudy: CaseStudy }) {
  return (
    <aside className="rounded-2xl border border-white/[0.08] bg-zinc-950/75 p-6 lg:sticky lg:top-28">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-300"><Database className="h-4 w-4" aria-hidden />Project profile</div>
      <dl className="mt-6 space-y-4">
        {caseStudy.profile.map((item) => <div key={item.label} className="border-b border-white/[0.08] pb-4 last:border-0 last:pb-0"><dt className="text-xs font-medium uppercase tracking-wider text-zinc-500">{item.label}</dt><dd className="mt-1.5 text-sm leading-relaxed text-zinc-200">{item.value}</dd></div>)}
      </dl>
      <div className="mt-7 rounded-xl border border-blue-400/15 bg-blue-500/[0.06] p-4"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">{caseStudy.badge}</p><p className="mt-2 text-xs leading-relaxed text-zinc-400">{caseStudy.disclosure}</p></div>
    </aside>
  );
}

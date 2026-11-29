"use client";

import resume from "@/content/portfolio-content.json";

export function StatCardStack() {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 light:auto-rows-fr light:grid-cols-2 light:gap-3 light:md:gap-4">
      {resume.headlineMetrics.map((metric, index) => {
        const value = metric.startYear
          ? `${new Date().getFullYear() - metric.startYear}+`
          : metric.value;

        return (
          <div
            key={metric.label}
            data-testid="about-metric-card"
            className="relative min-h-40 overflow-hidden rounded-2xl border border-ink/[0.08] bg-zinc-950/65 p-5 transition-colors duration-200 hover:border-blue-500/30 light:rounded-3xl light:bg-card light:p-3.5 light:shadow-[var(--card-shadow)] light:first:bg-[#eaf2ff] light:sm:p-5"
          >
          <div
            className="absolute inset-x-0 top-0 h-px opacity-70"
            style={{ background: "linear-gradient(90deg, transparent, rgba(96,165,250,0.55), transparent)" }}
          />
          <div
            className="absolute right-[-20%] top-[-35%] h-28 w-28 rounded-full bg-blue-500/10 blur-3xl"
            aria-hidden
          />

          <div className="relative flex h-full flex-col justify-between">
            <div>
              <div className="mb-3 flex justify-end">
                <span className="h-1.5 w-10 rounded-full bg-zinc-800">
                  <span
                    className="block h-full rounded-full bg-blue-500/70"
                    style={{ width: `${Math.max(42, 88 - index * 10)}%` }}
                  />
                </span>
              </div>
              <div className="text-5xl font-extrabold leading-none tracking-[-0.04em] text-zinc-100 light:text-4xl light:sm:text-5xl">
                <span suppressHydrationWarning>{value}</span>
              </div>
              <div className="mt-3 text-sm font-semibold text-zinc-100">
                {metric.label}
              </div>
            </div>

            <p className="mt-5 text-xs leading-relaxed text-zinc-500">
              {metric.detail}
            </p>
          </div>
          </div>
        );
      })}
    </div>
  );
}

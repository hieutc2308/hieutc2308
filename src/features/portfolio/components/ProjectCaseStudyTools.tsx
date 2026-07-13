"use client";

import { useState } from "react";
import { Database, Info, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { SectionNav } from "@/shared/ui/section-nav";
import type { PortfolioProject } from "@/content/portfolio-projects";
import { MOTION_EASE } from "@/shared/ui/motion";

type CaseStudy = NonNullable<PortfolioProject["caseStudy"]>;

export function ProjectProfilePopover({ caseStudy }: { caseStudy: CaseStudy }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-flex" onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        onMouseEnter={() => setOpen(true)}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="project-profile"
        className="inline-flex items-center gap-2 rounded-full border border-white/[0.1] bg-zinc-950/75 px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-zinc-300 transition-colors hover:border-blue-400/40 hover:text-blue-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
      >
        <Info className="h-3.5 w-3.5 text-blue-300" aria-hidden />
        Project profile
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            id="project-profile"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18, ease: MOTION_EASE }}
            className="absolute left-0 top-[calc(100%+0.75rem)] z-40 w-[min(22rem,calc(100vw-3rem))] rounded-2xl border border-white/[0.1] bg-zinc-950/95 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl"
          >
            <div className="flex items-center justify-between gap-3 text-xs font-semibold uppercase tracking-[0.16em] text-blue-300">
              <span className="flex items-center gap-2"><Database className="h-4 w-4" aria-hidden />Project profile</span>
              <button type="button" onClick={() => setOpen(false)} className="rounded-md p-1 text-zinc-500 hover:text-zinc-200" aria-label="Close project profile"><X className="h-4 w-4" /></button>
            </div>
            <dl className="mt-5 space-y-3">
              {caseStudy.profile.map((item) => <div key={item.label} className="border-b border-white/[0.08] pb-3 last:border-0 last:pb-0"><dt className="text-[0.68rem] font-medium uppercase tracking-wider text-zinc-500">{item.label}</dt><dd className="mt-1 text-sm leading-relaxed text-zinc-200">{item.value}</dd></div>)}
            </dl>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function CaseStudyScroller({ caseStudy }: { caseStudy: CaseStudy }) {
  return <SectionNav sections={caseStudy.sections.map((section) => ({ id: section.id, label: section.eyebrow?.replace(/^\d+\s+ - \s+/, "") ?? section.title }))} />;
}

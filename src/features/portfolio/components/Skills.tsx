"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import RadialOrbitalTimeline, { type OrbitalItem } from "@/shared/ui/radial-orbital-timeline";
import { useRevealInView } from "@/shared/ui/use-reveal-in-view";
import {
  BarChart3,
  Code2,
  Database,
  Cloud,
  GitBranch,
} from "lucide-react";
import content from "@/content/portfolio-content.json";

const skillIcons = {
  barChart: BarChart3,
  code: Code2,
  database: Database,
  cloud: Cloud,
  gitBranch: GitBranch,
};

const skillsData: OrbitalItem[] = content.skillsSection.items.map((skill) => ({
  ...skill,
  icon: skillIcons[skill.icon as keyof typeof skillIcons],
  status: skill.status as OrbitalItem["status"],
}));

export function Skills() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useRevealInView(ref, { once: true, margin: "-100px" });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setMounted(true));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <section ref={ref} id="skills" className="relative py-24 md:py-32 px-6">


      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="mb-6">
          <motion.span
            initial={false}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5 }}
            className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-4 flex items-center gap-2"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden><path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12 4.5 7.5 0 6l4.5-1.5z" fill="currentColor" /></svg>
            <span className="shine-text">{content.skillsSection.sectionLabel}</span>
          </motion.span>
          <motion.h2
            initial={false}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.05 }}
            className="text-4xl md:text-5xl font-bold text-zinc-100 mb-2"
          >
            {content.skillsSection.heading}
          </motion.h2>
        </div>

        <motion.div
          initial={false}
          animate={isInView ? { opacity: 1, scale: 1 } : {}}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          <div className="md:hidden" data-testid="skills-capability-matrix">
            <div className="mb-4 flex items-center justify-between gap-4 rounded-2xl border border-white/[0.08] bg-zinc-950/70 p-4">
              <div>
                <p className="text-sm font-semibold text-zinc-100">{content.skillsSection.mobileTitle}</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                  {content.skillsSection.mobileDescription}
                </p>
              </div>
              <div className="rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-xs font-semibold text-blue-300">
                {content.skills.length} {content.skillsSection.lanesLabel}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {skillsData.map((skill) => (
                <div
                  key={skill.id}
                  className="rounded-2xl border border-white/[0.08] bg-zinc-950/70 p-4"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold text-zinc-100">{skill.title}</p>
                      <p className="mt-2 text-xs leading-relaxed text-zinc-500">{skill.content}</p>
                    </div>
                    <span className="shrink-0 font-mono text-xs text-blue-300">{skill.energy}%</span>
                  </div>
                  <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-zinc-900">
                    <div
                      className="h-full rounded-full bg-blue-500/70"
                      style={{ width: `${skill.energy}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden md:block" data-testid="skills-orbit">
            {mounted ? (
              <RadialOrbitalTimeline timelineData={skillsData} />
            ) : (
              <div className="grid min-h-[360px] grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {skillsData.map((skill) => (
                  <div
                    key={skill.id}
                    className="rounded-lg border border-white/[0.08] bg-zinc-950/70 p-5"
                  >
                    <p className="text-sm font-semibold text-zinc-100">{skill.title}</p>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-500">{skill.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useEffect, useRef } from "react";
import content from "@/content/portfolio-content.json";
import { useRevealInView } from "@/shared/ui/use-reveal-in-view";
import { revealFromBelow } from "@/shared/ui/motion";
import { showcaseCardArrowClass, showcaseCardBadgeClass, showcaseCardClass, ShowcaseCardHighlight } from "@/shared/ui/showcase-card";

const MotionLink = motion.create(Link);

type Project = (typeof content.projects)[number];

function ProjectCard({ project, index, isInView }: { project: Project; index: number; isInView: boolean }) {
  const featured = index === 0;

  return (
    <MotionLink
      href={project.slug ? `/projects/${project.slug}` : "#"}
      data-project-reveal
      {...revealFromBelow(isInView, index * 0.07)}
      className={`${showcaseCardClass} min-h-[320px] p-6 ${featured ? "md:col-span-2 md:min-h-[390px] md:p-8" : "md:min-h-[390px]"}`}
    >
      <ShowcaseCardHighlight />

      <div className="relative z-10 flex min-h-full w-full flex-col justify-between">
        <div>
          <div className="mb-8 flex items-center justify-between gap-4">
            <div className="space-y-2">
              <span className="block text-[10px] font-bold uppercase tracking-[0.24em] text-blue-400">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className={showcaseCardBadgeClass}>
                {project.businessArea}
              </span>
            </div>
            <span className={showcaseCardArrowClass}>
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>

          <h3 className={featured ? "max-w-xl text-3xl font-extrabold leading-tight text-zinc-100 md:text-4xl" : "text-2xl font-extrabold leading-tight text-zinc-100"}>
            {project.name}
          </h3>
          <p className={featured ? "mt-5 max-w-2xl text-base leading-relaxed text-zinc-400" : "mt-4 text-sm leading-relaxed text-zinc-400"}>
            {project.description}
          </p>

          <div className="mt-6 rounded-xl border border-ink/[0.08] bg-black/20 p-4 light:bg-blue-500/5">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-500">
              {content.projectsSection.outcomeLabel}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-zinc-200">
              {project.outcome}
            </p>
          </div>
        </div>

        <div className="mt-10">
          <div className="mb-4 flex items-center justify-between border-t border-ink/[0.08] pt-4 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
            <span>{content.projectsSection.stackLabel}</span>
            <span>{content.projectsSection.caseStudyLabel}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {project.tech.slice(0, featured ? 6 : 5).map((tool) => (
              <span
                key={tool}
                className="rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1 text-xs font-medium text-zinc-300"
              >
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>
    </MotionLink>
  );
}

export function Projects() {
  const ref = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const isInView = useRevealInView(ref, { once: true, margin: "-80px" });

  useEffect(() => {
    if (window.location.hash === "#projects") {
      headingRef.current?.focus({ preventScroll: true });
      ref.current?.scrollIntoView({ behavior: "instant" });
    }
  }, []);

  return (
    <section ref={ref} id="projects" className="relative py-24 md:py-32 px-6">
      <div className="relative z-10 mx-auto max-w-6xl">
        <div className="mb-12 max-w-2xl">
          <motion.span
            data-project-reveal
            {...revealFromBelow(isInView)}
            className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-4 flex items-center gap-2"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
              <path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12 4.5 7.5 0 6l4.5-1.5z" fill="currentColor" />
            </svg>
            <span>{content.projectsSection.sectionLabel}</span>
          </motion.span>
          <motion.h2
            ref={headingRef}
            id="projects-heading"
            tabIndex={-1}
            data-project-reveal
            {...revealFromBelow(isInView, 0.05)}
            className="text-4xl md:text-5xl font-bold text-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
          >
            {content.projectsSection.heading}
          </motion.h2>
          <motion.p
            data-project-reveal
            {...revealFromBelow(isInView, 0.1)}
            className="mt-4 text-base leading-relaxed text-zinc-400"
          >
            {content.projectsSection.description}
          </motion.p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {content.projects.slice(0, 5).map((project, index) => (
            <ProjectCard
              key={project.name}
              project={project}
              index={index}
              isInView={isInView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

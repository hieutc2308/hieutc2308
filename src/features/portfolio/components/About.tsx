"use client";

import { motion } from "framer-motion";
import { useRef } from "react";
import { HyperTextParagraph } from "@/shared/ui/hyper-text-paragraph";
import { StatCardStack } from "@/features/portfolio/components/StatCardStack";
import { useRevealInView } from "@/shared/ui/use-reveal-in-view";
import { revealFromBelow } from "@/shared/ui/motion";
import content from "@/content/portfolio-content.json";

export function About() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useRevealInView(ref, { once: true, margin: "-100px" });

  return (
    <section ref={ref} id="about" className="relative py-24 md:py-32 px-6">


      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="grid grid-cols-1 gap-14 md:grid-cols-[0.95fr_1.05fr] md:gap-16 md:items-center light:gap-4 light:md:items-stretch">
          {/* Text */}
          <motion.div
            {...revealFromBelow(isInView)}
            className="light:rounded-3xl light:border light:border-border light:bg-card light:p-6 light:md:p-8 light:shadow-[var(--card-shadow)]"
          >
            <span className="text-xs font-semibold text-blue-400 uppercase tracking-widest mb-4 flex items-center gap-2">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden><path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12 4.5 7.5 0 6l4.5-1.5z" fill="currentColor" /></svg>
              <span>{content.about.sectionLabel}</span>
            </span>
            <h2 className="text-4xl md:text-5xl font-bold text-zinc-100 mb-6">
              {content.about.heading}
              <br />
              <span className="text-zinc-500">{content.about.subheading}</span>
            </h2>
            <HyperTextParagraph
              className="text-base md:text-lg leading-relaxed mt-8 text-justify light:text-left"
              paragraphs={content.about.paragraphs}
              highlightWords={content.about.highlightWords}
            />

          </motion.div>

          {/* Stat card stack */}
          <motion.div
            {...revealFromBelow(isInView, 0.08)}
            className="md:pl-2 light:grid light:pl-0"
          >
            <StatCardStack />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

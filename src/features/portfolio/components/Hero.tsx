"use client";

import { motion } from "framer-motion";
import { Download } from "lucide-react";
import { AnimatedHero } from "@/shared/ui/animated-hero";
import { BorderGlowButton } from "@/shared/ui/border-glow-button";
import { GithubIcon, LinkedinIcon } from "@/shared/ui/icons";
import content from "@/content/portfolio-content.json";

export function Hero() {
  return (
    <section className="relative flex min-h-[92svh] w-full items-center justify-center px-6 py-28 sm:py-32">
      {/* Plasma: top-right corner (page start) + bottom-left (Hero/About boundary) */}
      <div className="absolute inset-0 pointer-events-none overflow-visible light:opacity-55">
        <div className="absolute right-[-15%] top-[-5%] w-[45%] h-[55%] rounded-full bg-blue-600/15 blur-[140px]" />
        <div className="absolute left-[-15%] bottom-[-5%] w-[45%] h-[55%] rounded-full bg-blue-600/12 blur-[140px]" />
      </div>
      {/* Content */}
      <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center text-center">
        <div className="mb-6">
          <span className="inline-block text-sm font-medium text-blue-400 border border-blue-500/30 rounded-full px-4 py-1.5 bg-blue-500/10 tracking-wide uppercase">
            {content.basics.location}
          </span>
        </div>

        <div className="mb-8">
          <AnimatedHero
            prefix={content.basics.name}
            titles={content.hero.titles}
          />
        </div>

        <div className="relative mb-8 max-w-3xl text-base sm:text-lg md:text-xl">
          <p className="leading-relaxed text-zinc-300">
            {content.hero.summary}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <button
              className="rounded-full border border-blue-500/35 bg-blue-500/10 px-8 py-3 text-sm font-semibold text-blue-100 transition-colors duration-200 hover:border-blue-400/60 hover:bg-blue-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
              onClick={() => {
                const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                document.getElementById("projects-heading")?.focus({ preventScroll: true });
                document.getElementById("projects")?.scrollIntoView({ behavior: reduceMotion ? "instant" : "smooth" });
              }}
            >
              {content.hero.primaryCta}
            </button>
            <a
              href={content.resume.primaryHref}
              download
              className="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-700 bg-zinc-900/80 px-8 py-3 text-sm font-semibold text-zinc-100 transition-colors duration-200 hover:border-zinc-500 hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
            >
              <Download className="h-4 w-4" />
              {content.resume.primaryLabel}
            </a>
          </div>

          <div className="flex items-center gap-3">
            <BorderGlowButton
              href={content.basics.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="bgb-icon text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <LinkedinIcon />
            </BorderGlowButton>
            <BorderGlowButton
              href={content.basics.github}
              target="_blank"
              rel="noopener noreferrer"
              className="bgb-icon text-zinc-400 hover:text-zinc-100 transition-colors"
            >
              <GithubIcon />
            </BorderGlowButton>
          </div>
        </div>
      </div>

      {/* Scroll indicator - mouse wheel style */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 1.2 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 sm:flex"
      >
        <span className="text-[10px] font-medium tracking-[0.3em] uppercase text-zinc-600">
          {content.hero.scrollLabel}
        </span>
        {/* Mouse outline */}
        <div className="w-5 h-8 rounded-full border border-zinc-700 flex items-start justify-center pt-1.5">
          <div className="h-1.5 w-0.5 rounded-full bg-zinc-400" />
        </div>
      </motion.div>
    </section>
  );
}

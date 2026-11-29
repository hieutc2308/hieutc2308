"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import content from "@/content/portfolio-content.json";
import { revealFromBelow } from "@/shared/ui/motion";
import { useRevealInView } from "@/shared/ui/use-reveal-in-view";

const TESTIMONIALS = content.testimonialsSection.items;

const AVATAR_SIZE = 84;
const ORBIT_DURATION_MS = 10_000;
const RING_RADIUS = 38;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

const MULTIPLIER = 5;
const n = TESTIMONIALS.length;
const EXTENDED_TESTIMONIALS = Array.from({ length: MULTIPLIER }).flatMap((_, chunkIdx) =>
  TESTIMONIALS.map((t) => ({ ...t, uiId: `${chunkIdx}-${t.id}` }))
);

function ProgressRing({ progress }: { progress: number }) {
  const center = AVATAR_SIZE / 2;

  return (
    <svg
      width={AVATAR_SIZE}
      height={AVATAR_SIZE}
      viewBox={`0 0 ${AVATAR_SIZE} ${AVATAR_SIZE}`}
      className="pointer-events-none absolute inset-0 -rotate-90"
      aria-hidden
    >
      <circle
        cx={center}
        cy={center}
        r={RING_RADIUS}
        fill="none"
        stroke="color-mix(in srgb, var(--ink) 10%, transparent)"
        strokeWidth="2"
      />
      <circle
        cx={center}
        cy={center}
        r={RING_RADIUS}
        fill="none"
        stroke="var(--accent-blue)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeDasharray={RING_CIRCUMFERENCE}
        strokeDashoffset={-RING_CIRCUMFERENCE * Math.min(progress, 1)}
      />
    </svg>
  );
}

export function Testimonials() {
  const ref = useRef<HTMLElement>(null);
  const isInView = useRevealInView(ref, { once: true, margin: "-100px" });
  const [virtualCurrent, setVirtualCurrent] = useState(2 * n);
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [progress, setProgress] = useState(0);
  const animationFrameRef = useRef<number>(0);
  const animationStartRef = useRef<number>(0);

  const navigateTo = useCallback((nextVirtualIdx: number) => {
    window.cancelAnimationFrame(animationFrameRef.current);
    if (!isTransitioning) setIsTransitioning(true);
    setVirtualCurrent(nextVirtualIdx);
    setProgress(0);
  }, [isTransitioning]);

  const handleTransitionEnd = () => {
    if (virtualCurrent < 2 * n || virtualCurrent >= 3 * n) {
      setIsTransitioning(false);
      const remainder = ((virtualCurrent % n) + n) % n;
      setVirtualCurrent(2 * n + remainder);
    }
  };

  const actualIndex = ((virtualCurrent % n) + n) % n;

  useEffect(() => {
    if (!isInView) return;

    animationStartRef.current = performance.now();

    const tick = (now: number) => {
      const nextProgress = (now - animationStartRef.current) / ORBIT_DURATION_MS;
      setProgress(nextProgress);

      if (nextProgress < 1) {
        animationFrameRef.current = window.requestAnimationFrame(tick);
      } else {
        navigateTo(virtualCurrent + 1);
      }
    };

    animationFrameRef.current = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animationFrameRef.current);
  }, [isInView, navigateTo, virtualCurrent]);

  return (
    <motion.section
      ref={ref}
      id="testimonials"
      {...revealFromBelow(isInView)}
      className="relative w-full overflow-hidden px-6 py-24"
    >
      <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.8fr] gap-16 items-center">
        <div>
          <div className="flex items-center gap-2 mb-5">
            <span className="text-xs font-semibold text-blue-400 uppercase tracking-widest flex items-center gap-2">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                <path d="M6 0l1.5 4.5L12 6l-4.5 1.5L6 12 4.5 7.5 0 6l4.5-1.5z" fill="currentColor" />
              </svg>
              <span>{content.testimonialsSection.sectionLabel}</span>
            </span>
          </div>

          <h2 className="text-4xl md:text-5xl font-bold text-zinc-100 mb-6">
            {content.testimonialsSection.headingLine1}<br />{content.testimonialsSection.headingLine2}
          </h2>

          <p className="text-zinc-400 text-sm leading-relaxed max-w-xs">
            {content.testimonialsSection.description}
          </p>
        </div>

        <div className="flex flex-col min-w-0 w-full">
          <div
            className="overflow-hidden w-full relative -mr-6 pr-6 lg:mr-0 lg:pr-0 pb-4"
            style={{ maskImage: "linear-gradient(to right, transparent, black 5%, black 95%, transparent)", WebkitMaskImage: "linear-gradient(to right, transparent, black 5%, black 95%, transparent)" }}
          >
            <div
              className="flex"
              onTransitionEnd={handleTransitionEnd}
              style={{
                gap: "1.5rem",
                transform: `translateX(calc(7.5% - ${virtualCurrent} * (85% + 1.5rem)))`,
                transition: isTransitioning ? "transform 700ms cubic-bezier(0.25,1,0.5,1)" : "none",
              }}
            >
              {EXTENDED_TESTIMONIALS.map((t, idx) => (
                <div
                  key={t.uiId}
                  className="w-[85%] shrink-0 testimonial-card"
                  aria-hidden={idx !== virtualCurrent}
                >
                  <div
                    className={`transition-opacity duration-700 ${
                      idx === virtualCurrent ? "opacity-100" : "opacity-40 pointer-events-none"
                    }`}
                  >
                    <div className="flex items-center gap-4 mb-5">
                      <div
                        className="relative shrink-0"
                        style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }}
                      >
                        <div className="absolute rounded-full overflow-hidden" style={{ inset: 4 }}>
                          <Image
                            src={t.avatar}
                            alt={t.name}
                            fill
                            className="object-cover"
                            loading={idx === virtualCurrent ? "eager" : "lazy"}
                            priority={idx === virtualCurrent}
                            sizes="(max-width: 768px) 80px, 80px"
                          />
                        </div>
                        {idx === virtualCurrent && <ProgressRing progress={progress} />}
                      </div>

                      <div className="min-w-0">
                        <p className="text-zinc-100 font-semibold text-base md:text-lg leading-tight truncate">{t.name}</p>
                        <p className="text-zinc-400 text-[13px] md:text-sm mt-0.5 truncate">{t.title}</p>
                      </div>
                    </div>

                    <blockquote className="text-zinc-300 text-[15px] leading-relaxed">
                      &ldquo;{t.quote}&rdquo;
                    </blockquote>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-5 mt-2 lg:mr-[7.5%]">
            <button
              id="testimonial-prev"
              onClick={() => navigateTo(virtualCurrent - 1)}
              aria-label={content.testimonialsSection.previousLabel}
              className="w-10 h-10 shrink-0 cursor-pointer rounded-full border border-zinc-700 flex items-center justify-center text-zinc-400 hover:border-blue-500/60 hover:text-blue-500 transition-colors"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" clipRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" />
              </svg>
            </button>

            <span className="text-sm font-medium text-zinc-400 tabular-nums">
              {String(actualIndex + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>

            <button
              id="testimonial-next"
              onClick={() => navigateTo(virtualCurrent + 1)}
              aria-label={content.testimonialsSection.nextLabel}
              className="w-10 h-10 shrink-0 cursor-pointer rounded-full border border-zinc-700 flex items-center justify-center text-zinc-400 hover:border-blue-500/60 hover:text-blue-500 transition-colors"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="w-4 h-4">
                <path fillRule="evenodd" clipRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .testimonial-card {
          border: 1px solid color-mix(in srgb, var(--ink) 15%, transparent);
          border-radius: 1rem;
          padding: 1.5rem 1.75rem;
        }
      `}</style>
    </motion.section>
  );
}

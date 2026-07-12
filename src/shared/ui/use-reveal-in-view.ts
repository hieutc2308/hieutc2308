"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useInView } from "framer-motion";

type UseInViewOptions = Parameters<typeof useInView>[1];

function isInViewport(element: Element) {
  const rect = element.getBoundingClientRect();
  return rect.bottom >= 0 && rect.top <= window.innerHeight;
}

function isRestoringScrollPosition() {
  const navigation = performance.getEntriesByType("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;

  return navigation?.type === "back_forward" || window.scrollY > 0;
}

export function useRevealInView<T extends Element>(
  ref: RefObject<T | null>,
  options?: UseInViewOptions
) {
  const inView = useInView(ref, options);
  const [restoredInView, setRestoredInView] = useState(false);
  const [canReveal, setCanReveal] = useState(false);
  const restorationWindowRef = useRef(true);

  useEffect(() => {
    let secondFrame = 0;
    const firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => setCanReveal(true));
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, []);

  useEffect(() => {
    if (restoredInView || inView) return;

    let frame = 0;
    const timeouts: number[] = [];
    const closeRestorationWindow = window.setTimeout(() => {
      restorationWindowRef.current = false;
    }, 750);

    const checkRestoredPosition = () => {
      const element = ref.current;
      if (
        restorationWindowRef.current &&
        isRestoringScrollPosition() &&
        element &&
        isInViewport(element)
      ) {
        setRestoredInView(true);
      }
    };

    frame = window.requestAnimationFrame(checkRestoredPosition);
    [0, 100, 300, 700].forEach((delay) => {
      timeouts.push(window.setTimeout(checkRestoredPosition, delay));
    });
    window.addEventListener("pageshow", checkRestoredPosition);
    window.addEventListener("scroll", checkRestoredPosition, { passive: true });
    window.addEventListener("resize", checkRestoredPosition);

    return () => {
      window.cancelAnimationFrame(frame);
      timeouts.forEach((timeout) => window.clearTimeout(timeout));
      window.clearTimeout(closeRestorationWindow);
      window.removeEventListener("pageshow", checkRestoredPosition);
      window.removeEventListener("scroll", checkRestoredPosition);
      window.removeEventListener("resize", checkRestoredPosition);
    };
  }, [inView, restoredInView, ref]);

  return canReveal && (inView || restoredInView);
}

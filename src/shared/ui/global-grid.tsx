"use client";

import React, { useCallback } from "react";
import {
  motion,
  useMotionValue,
  useMotionTemplate,
} from "framer-motion";

export function GlobalGrid() {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    mouseX.set(e.clientX);
    mouseY.set(e.clientY);
  }, [mouseX, mouseY]);

  React.useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  const maskImage = useMotionTemplate`radial-gradient(400px circle at ${mouseX}px ${mouseY}px, black, transparent)`;

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* Base faint grid - always visible */}
      <div className="absolute inset-0 opacity-[0.04]">
        <GridPattern id="base-grid" />
      </div>
      {/* Mouse-revealed brighter grid */}
      <motion.div
        className="absolute inset-0 opacity-60"
        style={{ maskImage, WebkitMaskImage: maskImage }}
      >
        <GridPattern id="hover-grid" strokeColor="var(--accent-blue-soft)" />
      </motion.div>
    </div>
  );
}

function GridPattern({
  id,
  strokeColor = "var(--grid-stroke)",
}: {
  id: string;
  strokeColor?: string;
}) {
  return (
    <svg className="w-full h-full">
      <defs>
        <pattern
          id={id}
          width="40"
          height="40"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M 40 0 L 0 0 0 40"
            fill="none"
            stroke={strokeColor}
            strokeWidth="0.8"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

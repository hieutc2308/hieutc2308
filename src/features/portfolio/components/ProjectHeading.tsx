"use client";

import { useEffect, useRef } from "react";

export function ProjectHeading({ children }: { children: string }) {
  const ref = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1
      ref={ref}
      tabIndex={-1}
      className="max-w-4xl text-4xl font-bold leading-tight text-zinc-100 md:text-6xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-400"
    >
      {children}
    </h1>
  );
}

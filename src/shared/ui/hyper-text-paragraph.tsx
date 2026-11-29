"use client";

import { cn } from "@/shared/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import React, { useCallback, useRef, useState } from "react";

interface HyperTextParagraphProps {
  text?: string;
  /** Pass multiple strings to render as separate visual paragraphs sharing one hover state */
  paragraphs?: string[];
  className?: string;
  /** Single words OR multi-word phrases, e.g. ["6+ years", "data models", "DAX", "Power BI"] */
  highlightWords?: string[];
  defaultColor?: string;
}

interface Token {
  text: string;
  isHighlight: boolean;
}

interface WordProps {
  children: string;
  wordIndex: number;
  isHovered: boolean;
  isDimmed: boolean;
  isHighlightable: boolean;
  defaultColor: string;
  onHoverStart: (index: number) => void;
  onHoverEnd: () => void;
}

const Word = React.memo(
  React.forwardRef<HTMLSpanElement, WordProps>(function Word(
    {
      children,
      wordIndex,
      isHovered,
      isDimmed,
      isHighlightable,
      defaultColor,
      onHoverStart,
      onHoverEnd,
    },
    ref,
  ) {
    return (
      <motion.span
        ref={ref}
        className={cn(
          "relative inline-block whitespace-nowrap font-mono font-medium transition-colors duration-150",
          isHighlightable ? "cursor-pointer" : "cursor-default",
        )}
        onMouseEnter={() => isHighlightable && onHoverStart(wordIndex)}
        onMouseLeave={() => isHighlightable && onHoverEnd()}
        style={{
          color: isHovered ? "var(--ink)" : isHighlightable ? "var(--accent-blue-soft)" : defaultColor,
        }}
        animate={{
          scale: isHovered ? 1.1 : 1,
          opacity: isDimmed ? 0.3 : 1,
          filter: isDimmed ? "blur(2px)" : "blur(0px)",
          zIndex: isHovered ? 20 : 1,
        }}
        transition={{ type: "spring", stiffness: 180, damping: 22 }}
      >
        <span className="relative z-10 px-1">{children}</span>
      </motion.span>
    );
  }),
);

interface PillPosition {
  left: number;
  top: number;
  width: number;
  height: number;
}

function cleanWord(w: string) {
  return w.toLowerCase().replace(/[^a-z0-9+]/g, "");
}

function tokenize(text: string, highlightWords: string[]): Token[] {
  const words = text.split(" ");
  const phrases = [...highlightWords].sort(
    (a, b) => b.split(" ").length - a.split(" ").length
  );
  const tokens: Token[] = [];
  let i = 0;
  while (i < words.length) {
    let matched = false;
    for (const phrase of phrases) {
      const phraseWords = phrase.split(" ");
      const len = phraseWords.length;
      if (i + len > words.length) continue;
      const isMatch = phraseWords.every(
        (pw, j) => cleanWord(words[i + j]) === cleanWord(pw)
      );
      if (isMatch) {
        tokens.push({ text: words.slice(i, i + len).join(" "), isHighlight: true });
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      tokens.push({ text: words[i], isHighlight: false });
      i++;
    }
  }
  return tokens;
}

export function HyperTextParagraph({
  text,
  paragraphs,
  className,
  highlightWords = [],
  defaultColor = "var(--text-secondary)",
}: HyperTextParagraphProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [pillPosition, setPillPosition] = useState<PillPosition>({ left: 0, top: 0, width: 0, height: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const tokenRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const allTexts = paragraphs ?? (text ? [text] : []);
  const paragraphTokens: { tokens: Token[]; offset: number }[] = [];
  let offset = 0;

  for (const paragraph of allTexts) {
    const tokens = tokenize(paragraph, highlightWords);
    paragraphTokens.push({ tokens, offset });
    offset += tokens.length;
  }

  const handleHoverStart = useCallback((index: number) => {
    const element = tokenRefs.current[index];
    const container = containerRef.current;
    if (!element || !container) return;

    const elementRect = element.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    setPillPosition({
      left: elementRect.left - containerRect.left - 14,
      top: elementRect.top - containerRect.top - 8,
      width: elementRect.width + 28,
      height: elementRect.height + 16,
    });
    setHoveredIndex(index);
  }, []);

  const handleHoverEnd = useCallback(() => setHoveredIndex(null), []);

  function renderTokens(tokens: Token[], startOffset: number) {
    return tokens.map((token, i) => {
      const globalIndex = startOffset + i;
      return (
        <React.Fragment key={globalIndex}>
          <Word
            ref={(element) => {
              tokenRefs.current[globalIndex] = element;
            }}
            wordIndex={globalIndex}
            isHovered={hoveredIndex === globalIndex}
            isDimmed={hoveredIndex !== null && hoveredIndex !== globalIndex}
            isHighlightable={token.isHighlight}
            defaultColor={defaultColor}
            onHoverStart={handleHoverStart}
            onHoverEnd={handleHoverEnd}
          >
            {token.text}
          </Word>
          {i < tokens.length - 1 && " "}
        </React.Fragment>
      );
    });
  }

  return (
    <div ref={containerRef} className={cn("relative leading-relaxed tracking-wide", className)}>
      <AnimatePresence>
        {hoveredIndex !== null && (
          <motion.span
            className="pointer-events-none absolute z-0 rounded-lg bg-zinc-600/60 light:bg-blue-500/10"
            initial={{ opacity: 0, ...pillPosition }}
            animate={{ opacity: 1, ...pillPosition }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 0.15, ease: "easeOut" },
              left: { type: "spring", stiffness: 180, damping: 22 },
              top: { type: "spring", stiffness: 180, damping: 22 },
              width: { type: "spring", stiffness: 180, damping: 22 },
              height: { type: "spring", stiffness: 180, damping: 22 },
            }}
            style={{ boxShadow: "0 8px 20px -4px rgba(59, 130, 246, 0.25)" }}
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -right-1 -top-1 h-1.5 w-1.5 rounded-full bg-blue-500"
            />
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -bottom-1 -left-1 h-1.5 w-1.5 rounded-full bg-pink-500"
            />
          </motion.span>
        )}
      </AnimatePresence>

      {paragraphTokens.map(({ tokens, offset: paragraphOffset }, pi) => (
        <p key={pi} className={pi < paragraphTokens.length - 1 ? "mb-6" : undefined}>
          {renderTokens(tokens, paragraphOffset)}
        </p>
      ))}
    </div>
  );
}

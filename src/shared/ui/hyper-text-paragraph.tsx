import { cn } from "@/shared/lib/utils";
import React from "react";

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
  defaultColor = "#a1a1aa",
}: HyperTextParagraphProps) {
  const allTexts = paragraphs ?? (text ? [text] : []);
  const paragraphTokens = allTexts.map((paragraph) => tokenize(paragraph, highlightWords));

  function renderTokens(tokens: Token[]) {
    return tokens.map((token, i) => {
      return (
        <React.Fragment key={`${token.text}-${i}`}>
          <span
            className={cn(
              "font-medium",
              token.isHighlight && "text-blue-300"
            )}
            style={token.isHighlight ? undefined : { color: defaultColor }}
          >
            {token.text}
          </span>
          {i < tokens.length - 1 && " "}
        </React.Fragment>
      );
    });
  }

  return (
    <div className={cn("relative leading-relaxed tracking-wide", className)}>
      {paragraphTokens.map((tokens, pi) => (
        <p key={pi} className={pi < paragraphTokens.length - 1 ? "mb-6" : undefined}>
          {renderTokens(tokens)}
        </p>
      ))}
    </div>
  );
}

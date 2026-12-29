"use client";

import React, { useState, useEffect } from "react";
import { AlertTriangle, ChevronLeft, ChevronRight, MapPin, ExternalLink, Search } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import type { PlaceSuggestion } from "../types";


interface PlaceCardProps {
  position: number;
  place: PlaceSuggestion & { tempId: number };
  handleMove: (steps: number) => void;
  cardSize: number;
}

const PlaceCard: React.FC<PlaceCardProps> = ({ position, place, handleMove, cardSize }) => {
  const isCenter = position === 0;
  const moveToCard = () => handleMove(position);

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={moveToCard}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          moveToCard();
        }
      }}
      className={cn(
        "absolute left-1/2 top-1/2 cursor-pointer border p-6 rounded-[18px] motion-reduce:transition-none transition-all duration-500 ease-in-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        isCenter
          ? "bg-blue-600 text-white border-blue-500"
          : "bg-zinc-900 text-foreground border-zinc-700 hover:border-blue-500/50 light:bg-card"
      )}
      style={{
        width: cardSize,
        height: cardSize,
        transform: `
          translate(-50%, -50%)
          translateX(${(cardSize / 1.5) * position}px)
          translateY(${isCenter ? -65 : position % 2 ? 15 : -15}px)
          rotate(${isCenter ? 0 : position % 2 ? 2.5 : -2.5}deg)
        `,
        boxShadow: isCenter
          ? "0px 8px 0px 4px var(--secondary)"
          : "0px 0px 0px 0px transparent",
        zIndex: isCenter ? 10 : 5 - Math.abs(position),
      }}
    >
      {/* Icon */}
      <div
        className={cn(
          "mb-3 w-[35px] h-[35px] rounded-[11px] flex items-center justify-center",
          isCenter
            ? "bg-white/20 border border-white/30"
            : "bg-blue-500/10 border border-blue-500/20"
        )}
      >
        <MapPin className={cn("w-5 h-5", isCenter ? "text-white" : "text-blue-400")} />
      </div>

      {/* Place name */}
      <h3 className={cn("line-clamp-2 text-base sm:text-lg font-semibold leading-snug mb-2", isCenter ? "text-white" : "text-foreground")}>
        {place.name}
      </h3>

      {/* Note */}
      {(place.note || place.summary || place.address) && (
        <p className={cn("text-sm leading-relaxed line-clamp-2 sm:line-clamp-3", isCenter ? "text-white/85" : "text-zinc-400")}>
          {place.note.replace(/https?:\/\/\S+/gi, "").trim() || place.summary || place.address}
        </p>
      )}

      {/* Footer */}
      <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
        <span
          className={cn(
            "truncate text-xs px-2 py-0.5 rounded-full",
            isCenter
              ? "bg-white/20 text-white/80"
              : "bg-zinc-800 text-zinc-400"
          )}
        >
          {place.list_name}
        </span>
        {place.google_maps_url && (
          <a
            aria-label="Google Maps"
            href={place.google_maps_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className={cn(
              "w-11 h-11 flex items-center justify-center rounded-lg border transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              isCenter
                ? "border-white/30 text-white/70 hover:text-white hover:border-white/60"
                : "border-zinc-700 text-zinc-500 hover:text-zinc-100 hover:border-zinc-500"
            )}
          >
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
};

interface ResultCarouselProps {
  suggestions: PlaceSuggestion[];
  loading: boolean;
  error: string | null;
  hasSearched: boolean;
  searchCount: number;
}

function buildCarouselList(suggestions: PlaceSuggestion[]) {
  const cards = suggestions.map((place, tempId) => ({ ...place, tempId }));
  const middle = Math.floor(cards.length / 2);
  return cards.slice(cards.length - middle).concat(cards.slice(0, cards.length - middle));
}

function CarouselCards({ suggestions }: { suggestions: PlaceSuggestion[] }) {
  const [cardSize, setCardSize] = useState(320);
  const [list, setList] = useState(() => buildCarouselList(suggestions));

  useEffect(() => {
    const update = () => {
      setCardSize(window.matchMedia("(min-width: 640px)").matches ? 320 : 260);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  function handleMove(steps: number) {
    const newList = [...list];
    if (steps > 0) {
      for (let i = steps; i > 0; i--) {
        const item = newList.shift();
        if (!item) return;
        newList.push({ ...item, tempId: Math.random() });
      }
    } else {
      for (let i = steps; i < 0; i++) {
        const item = newList.pop();
        if (!item) return;
        newList.unshift({ ...item, tempId: Math.random() });
      }
    }
    setList(newList);
  }

  if (list.length === 0) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.6, 0, 0.25, 1] }}
        className="relative w-full overflow-clip"
        style={{ height: 500 }}
      >
        {list.map((place, index) => {
          const position = index - Math.floor(list.length / 2);
          return (
            <PlaceCard
              key={place.tempId}
              place={place}
              handleMove={handleMove}
              position={position}
              cardSize={cardSize}
            />
          );
        })}

        {/* Navigation */}
        <div className="absolute z-20 bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
          <button
            onClick={() => handleMove(1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-400 light:bg-card transition-all duration-200 hover:border-blue-500 hover:bg-blue-600 hover:text-white light:hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label="Previous"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleMove(-1)}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-400 light:bg-card transition-all duration-200 hover:border-blue-500 hover:bg-blue-600 hover:text-white light:hover:bg-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            aria-label="Next"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

export function ResultCarousel({ suggestions, loading, error, hasSearched, searchCount }: ResultCarouselProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-80 gap-4">
        <div className="animate-spin">
          <Loader2 className="w-7 h-7 text-blue-400" />
        </div>
        <p className="text-zinc-500 text-sm">Finding the best places for you...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <AlertTriangle className="h-7 w-7 text-red-400" aria-hidden />
        <p className="text-zinc-400 text-center text-sm">{error}</p>
      </div>
    );
  }

  if (hasSearched && suggestions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <Search className="h-7 w-7 text-zinc-500" aria-hidden />
        <p className="text-zinc-400 text-center text-sm">No matching places found. Try a different query.</p>
      </div>
    );
  }

  if (!hasSearched || suggestions.length === 0) return null;

  return <CarouselCards key={searchCount} suggestions={suggestions} />;
}

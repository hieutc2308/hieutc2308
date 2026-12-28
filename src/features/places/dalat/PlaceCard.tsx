"use client";

import * as Popover from "@radix-ui/react-popover";
import {
  ArrowDown,
  ArrowRightLeft,
  ArrowUp,
  ExternalLink,
  GripVertical,
  MapPin,
  Plus,
  Star,
  Wallet,
  X,
} from "lucide-react";
import { useState, type DragEvent } from "react";
import { cn } from "@/shared/lib/utils";
import { formatPriceCompact } from "./planner";
import type { DalatPlace, TripDay } from "./types";

interface PlaceCardProps {
  place: DalatPlace;
  variant: "pool" | "day";
  days: TripDay[];
  currentDayId?: string;
  assignedDayTitle?: string | null;
  indexInDay?: number;
  totalInDay?: number;
  isDragging?: boolean;
  onOpenDetail: (place: DalatPlace) => void;
  onMoveToDay: (itemId: number, dayId: string) => void;
  onRemove?: (itemId: number) => void;
  onReorder?: (direction: "up" | "down") => void;
  onDragStart?: (event: DragEvent<HTMLElement>, placeId: number, fromDayId: string | null) => void;
  onDragEnd?: () => void;
}

export function PlaceCard({
  place,
  variant,
  days,
  currentDayId,
  assignedDayTitle,
  indexInDay = 0,
  totalInDay = 1,
  isDragging = false,
  onOpenDetail,
  onMoveToDay,
  onRemove,
  onReorder,
  onDragStart,
  onDragEnd,
}: PlaceCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const isFirst = indexInDay === 0;
  const isLast = indexInDay >= totalInDay - 1;

  return (
    <article
      draggable={Boolean(onDragStart)}
      onDragStart={(event) => onDragStart?.(event, place.id, variant === "day" ? currentDayId ?? null : null)}
      onDragEnd={onDragEnd}
      className={cn(
        "group relative w-full min-w-0 overflow-hidden rounded-xl border border-border bg-card p-3 transition-[border-color,opacity,box-shadow] duration-200 hover:border-blue-500/40 light:shadow-[var(--card-shadow)]",
        onDragStart && "lg:cursor-grab lg:active:cursor-grabbing",
        isDragging && "opacity-45 ring-2 ring-blue-500/50"
      )}
    >
      <div className="flex min-w-0 items-start gap-2">
        {onDragStart && (
          <span
            aria-hidden
            className="mt-1 hidden shrink-0 text-muted-foreground/60 transition-colors group-hover:text-muted-foreground lg:inline-flex"
          >
            <GripVertical className="h-4 w-4" />
          </span>
        )}

        <div className="min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onOpenDetail(place)}
            className="w-full rounded-sm text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <h3 className="break-words text-sm font-semibold leading-snug text-foreground transition-colors group-hover:text-blue-400">
              {place.name}
            </h3>
          </button>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-muted-foreground">
            {variant === "day" && (
              <span className="rounded-full border border-border bg-secondary/70 px-2 py-0.5 text-[11px] font-medium text-foreground/85">
                {place.category}
              </span>
            )}
            {place.distanceKm !== null && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-blue-400/80" aria-hidden />
                {place.distanceKm} km
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Wallet className="h-3 w-3 text-blue-400/80" aria-hidden />
              {formatPriceCompact(place.priceVnd)}
            </span>
            {place.ratingScore !== null && (
              <span className="inline-flex items-center gap-1">
                <Star className="h-3 w-3 text-blue-400/80" aria-hidden />
                {place.ratingScore}
              </span>
            )}
          </div>

          {variant === "pool" && assignedDayTitle && (
            <div className="mt-2">
              <span className="inline-flex rounded-full border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-300">
                Đã xếp: {assignedDayTitle}
              </span>
            </div>
          )}

          {place.userNote && (
            <p className="mt-1.5 line-clamp-2 break-words text-xs leading-relaxed text-muted-foreground/90">
              {place.userNote}
            </p>
          )}
        </div>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-1 border-t border-border/70 pt-2">
        <div className="flex items-center gap-1">
          {variant === "day" && onReorder && (
            <>
              <button
                type="button"
                onClick={() => onReorder("up")}
                disabled={isFirst}
                aria-label={`Đưa ${place.name} lên trên`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-blue-500/40 hover:text-foreground disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-7 lg:w-7"
              >
                <ArrowUp className="h-3.5 w-3.5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => onReorder("down")}
                disabled={isLast}
                aria-label={`Đưa ${place.name} xuống dưới`}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-blue-500/40 hover:text-foreground disabled:opacity-35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-7 lg:w-7"
              >
                <ArrowDown className="h-3.5 w-3.5" aria-hidden />
              </button>
            </>
          )}

          <Popover.Root open={menuOpen} onOpenChange={setMenuOpen}>
            <Popover.Trigger asChild>
              <button
                type="button"
                className={cn(
                  "inline-flex min-h-10 items-center gap-1 rounded-lg border px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:min-h-7 lg:px-1.5",
                  variant === "pool"
                    ? "border-blue-500/35 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20"
                    : "border-border bg-secondary/40 text-muted-foreground hover:border-blue-500/40 hover:text-foreground"
                )}
              >
                {variant === "pool" ? (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden />
                    <span>{assignedDayTitle ? "Đổi ngày" : "Thêm"}</span>
                  </>
                ) : (
                  <>
                    <ArrowRightLeft className="h-3.5 w-3.5" aria-hidden />
                    <span>Chuyển</span>
                  </>
                )}
              </button>
            </Popover.Trigger>
            <Popover.Portal>
              <Popover.Content
                sideOffset={6}
                align="start"
                className="z-50 w-48 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl"
              >
                <p className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {variant === "pool" ? "Chọn ngày" : "Chuyển tới"}
                </p>
                <div className="space-y-0.5">
                  {days.map((day) => {
                    const isSameDay = currentDayId === day.id;
                    return (
                      <button
                        key={day.id}
                        type="button"
                        disabled={isSameDay}
                        onClick={() => {
                          onMoveToDay(place.id, day.id);
                          setMenuOpen(false);
                        }}
                        className="flex min-h-10 w-full items-center justify-between rounded-lg px-2.5 text-left text-xs font-medium text-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <span className="truncate">{day.title}</span>
                        <span className="text-[11px] text-muted-foreground">{day.itemIds.length}</span>
                      </button>
                    );
                  })}
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>

        <div className="flex items-center gap-1">
          {place.googleMapsUrl && (
            <a
              href={place.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Mở ${place.name} trên Google Maps`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-blue-500/40 hover:text-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-7 lg:w-7"
            >
              <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          )}
          {variant === "day" && onRemove && (
            <button
              type="button"
              onClick={() => onRemove(place.id)}
              aria-label={`Gỡ ${place.name} khỏi ngày này`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-destructive/40 hover:text-red-400 light:hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-7 lg:w-7"
            >
              <X className="h-3.5 w-3.5" aria-hidden />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

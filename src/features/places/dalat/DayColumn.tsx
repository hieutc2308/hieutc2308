"use client";

import * as Popover from "@radix-ui/react-popover";
import { Check, MoreHorizontal, Pencil, Trash2, X } from "lucide-react";
import { useState, type DragEvent } from "react";
import { cn } from "@/shared/lib/utils";
import { ShowcaseCardHighlight } from "@/shared/ui/showcase-card";
import { formatPriceCompact, summarizeCost } from "./planner";
import { PlaceCard } from "./PlaceCard";
import type { DalatPlace, TripDay } from "./types";

interface DayColumnProps {
  day: TripDay;
  days: TripDay[];
  placeMap: Map<number, DalatPlace>;
  canDeleteDay: boolean;
  className?: string;
  draggedItemId: number | null;
  dropTarget: { dayId: string; index: number } | null;
  onOpenDetail: (place: DalatPlace) => void;
  onMoveToDay: (itemId: number, dayId: string, toIndex?: number) => void;
  onReorderItem: (dayId: string, fromIndex: number, toIndex: number) => void;
  onRemoveItem: (itemId: number) => void;
  onRenameDay: (dayId: string, title: string) => void;
  onClearDay: (dayId: string) => void;
  onDeleteDay: (dayId: string) => void;
  onDragStart: (event: DragEvent<HTMLElement>, placeId: number, fromDayId: string | null) => void;
  onDragEnd: () => void;
  onDragOverSlot: (dayId: string, index: number) => void;
  onDropOnDay: (event: DragEvent<HTMLElement>, dayId: string, index: number) => void;
}

export function DayColumn({
  day,
  days,
  placeMap,
  canDeleteDay,
  className,
  draggedItemId,
  dropTarget,
  onOpenDetail,
  onMoveToDay,
  onReorderItem,
  onRemoveItem,
  onRenameDay,
  onClearDay,
  onDeleteDay,
  onDragStart,
  onDragEnd,
  onDragOverSlot,
  onDropOnDay,
}: DayColumnProps) {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(day.title);
  const [menuOpen, setMenuOpen] = useState(false);

  const cost = summarizeCost(day.itemIds, placeMap);
  const isColumnTargeted = dropTarget?.dayId === day.id;

  function commitRename() {
    const trimmed = draftTitle.trim();
    if (trimmed) onRenameDay(day.id, trimmed);
    setEditing(false);
  }

  return (
    <section
      aria-label={day.title}
      onDragOver={(event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
        onDragOverSlot(day.id, day.itemIds.length);
      }}
      onDrop={(event) => onDropOnDay(event, day.id, dropTarget?.dayId === day.id ? dropTarget.index : day.itemIds.length)}
      className={cn(
        "relative flex min-h-[260px] w-full min-w-0 max-w-full flex-col overflow-hidden rounded-2xl border bg-zinc-950/65 p-3 transition-colors duration-200 light:bg-card/80 light:shadow-[var(--card-shadow)] lg:w-[258px] lg:shrink-0 xl:w-[262px]",
        isColumnTargeted ? "border-blue-500/60" : "border-border",
        className
      )}
    >
      <ShowcaseCardHighlight />

      <div className="relative z-10 mb-3 flex items-start justify-between gap-2 border-b border-border/80 pb-3">
        <div className="min-w-0 flex-1">
          {editing ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                commitRename();
              }}
              className="flex items-center gap-1"
            >
              <input
                autoFocus
                value={draftTitle}
                onChange={(event) => setDraftTitle(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    setDraftTitle(day.title);
                    setEditing(false);
                  }
                }}
                aria-label="Tên ngày"
                className="min-h-9 w-full rounded-lg border border-input bg-background px-2 text-sm font-semibold text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              <button
                type="submit"
                aria-label="Lưu tên ngày"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white hover:bg-blue-500"
              >
                <Check className="h-4 w-4" aria-hidden />
              </button>
              <button
                type="button"
                aria-label="Hủy đổi tên"
                onClick={() => {
                  setDraftTitle(day.title);
                  setEditing(false);
                }}
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
            </form>
          ) : (
            <h2 className="truncate text-base font-bold text-foreground">{day.title}</h2>
          )}
          <p className="mt-1 text-xs text-muted-foreground">
            {day.itemIds.length} địa điểm · ~{formatPriceCompact(cost.totalVnd)}/người
            {cost.unpricedCount > 0 ? ` (+${cost.unpricedCount} chưa rõ giá)` : ""}
          </p>
        </div>

        <Popover.Root open={menuOpen} onOpenChange={setMenuOpen}>
          <Popover.Trigger asChild>
            <button
              type="button"
              aria-label={`Tùy chọn cho ${day.title}`}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-card hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:h-8 lg:w-8"
            >
              <MoreHorizontal className="h-4 w-4" aria-hidden />
            </button>
          </Popover.Trigger>
          <Popover.Portal>
            <Popover.Content
              sideOffset={6}
              align="end"
              className="z-50 w-44 rounded-xl border border-border bg-popover p-1.5 text-popover-foreground shadow-xl"
            >
              <button
                type="button"
                onClick={() => {
                  setDraftTitle(day.title);
                  setEditing(true);
                  setMenuOpen(false);
                }}
                className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-medium text-foreground hover:bg-accent"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden />
                <span>Đổi tên</span>
              </button>
              <button
                type="button"
                disabled={day.itemIds.length === 0}
                onClick={() => {
                  onClearDay(day.id);
                  setMenuOpen(false);
                }}
                className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-medium text-foreground hover:bg-accent disabled:opacity-40"
              >
                <X className="h-3.5 w-3.5" aria-hidden />
                <span>Xóa hết điểm</span>
              </button>
              {canDeleteDay && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteDay(day.id);
                    setMenuOpen(false);
                  }}
                  className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 text-left text-xs font-medium text-red-400 light:text-red-600 hover:bg-destructive/10"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden />
                  <span>Xóa cột ngày</span>
                </button>
              )}
            </Popover.Content>
          </Popover.Portal>
        </Popover.Root>
      </div>

      <div className="relative z-10 flex flex-1 flex-col gap-2">
        {day.itemIds.length === 0 ? (
          <div
            className={cn(
              "flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed px-4 py-10 text-center text-xs text-muted-foreground transition-colors",
              isColumnTargeted ? "border-blue-500/60 bg-blue-500/5 text-blue-300" : "border-border/80"
            )}
          >
            <p className="font-medium">Chưa có địa điểm nào</p>
            <p className="mt-1 opacity-80">Kéo thả vào đây (desktop) hoặc bấm + Thêm ở tab Địa điểm</p>
          </div>
        ) : (
          day.itemIds.map((itemId, index) => {
            const place = placeMap.get(itemId);
            if (!place) return null;
            const showDropBefore = dropTarget?.dayId === day.id && dropTarget.index === index;

            return (
              <div
                key={itemId}
                onDragOver={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  event.dataTransfer.dropEffect = "move";
                  const rect = event.currentTarget.getBoundingClientRect();
                  const insertAfter = event.clientY > rect.top + rect.height / 2;
                  onDragOverSlot(day.id, insertAfter ? index + 1 : index);
                }}
                onDrop={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  const rect = event.currentTarget.getBoundingClientRect();
                  const insertAfter = event.clientY > rect.top + rect.height / 2;
                  onDropOnDay(event, day.id, insertAfter ? index + 1 : index);
                }}
                className="relative"
              >
                {showDropBefore && (
                  <div
                    aria-hidden
                    className="mb-2 h-1 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"
                  />
                )}
                <PlaceCard
                  place={place}
                  variant="day"
                  days={days}
                  currentDayId={day.id}
                  indexInDay={index}
                  totalInDay={day.itemIds.length}
                  isDragging={draggedItemId === itemId}
                  onOpenDetail={onOpenDetail}
                  onMoveToDay={(id, targetDayId) => onMoveToDay(id, targetDayId)}
                  onRemove={onRemoveItem}
                  onReorder={(direction) =>
                    onReorderItem(day.id, index, direction === "up" ? index - 1 : index + 1)
                  }
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                />
              </div>
            );
          })
        )}

        {day.itemIds.length > 0 && dropTarget?.dayId === day.id && dropTarget.index >= day.itemIds.length && (
          <div
            aria-hidden
            className="h-1 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]"
          />
        )}
      </div>
    </section>
  );
}

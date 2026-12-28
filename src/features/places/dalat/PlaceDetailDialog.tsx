"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { ArrowUpRight, MapPin, Plus, Star, Trash2, Wallet, X } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import {
  formatPriceCompact,
  getSocialPlatformLabel,
  splitGeminiNotes,
} from "./planner";
import type { DalatPlace, TripDay } from "./types";

interface PlaceDetailDialogProps {
  place: DalatPlace | null;
  days: TripDay[];
  assignedDayId: string | null;
  onClose: () => void;
  onMoveToDay: (itemId: number, dayId: string) => void;
  onRemove: (itemId: number) => void;
}

function safeHttpUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function PlaceDetailDialog({
  place,
  days,
  assignedDayId,
  onClose,
  onMoveToDay,
  onRemove,
}: PlaceDetailDialogProps) {
  const mapsUrl = place ? safeHttpUrl(place.googleMapsUrl) : null;
  const noteLines = place ? splitGeminiNotes(place.geminiNote) : [];

  return (
    <Dialog.Root open={Boolean(place)} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[88vh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-card p-6 text-card-foreground shadow-2xl focus:outline-none">
          {place && (
            <>
              <div className="mb-4 flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <span className="inline-flex rounded-full border border-blue-500/25 bg-blue-500/10 px-2.5 py-0.5 text-xs font-semibold text-blue-300">
                    {place.category}
                  </span>
                  <Dialog.Title className="mt-2 text-xl font-bold leading-snug text-foreground">
                    {place.name}
                  </Dialog.Title>
                </div>
                <Dialog.Close
                  aria-label="Đóng chi tiết"
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <X className="h-4 w-4" aria-hidden />
                </Dialog.Close>
              </div>

              <Dialog.Description className="sr-only">
                Chi tiết địa điểm {place.name}, chi phí ước tính, khoảng cách, ghi chú và các liên kết tham khảo.
              </Dialog.Description>

              <div className="mb-5 grid grid-cols-1 gap-2 rounded-xl border border-border bg-secondary/40 p-3 text-sm sm:grid-cols-3">
                <div className="flex items-center gap-2 text-foreground">
                  <MapPin className="h-4 w-4 shrink-0 text-blue-400" aria-hidden />
                  <span>{place.distanceKm !== null ? `${place.distanceKm} km từ Home` : "Chưa rõ km"}</span>
                </div>
                <div className="flex items-center gap-2 text-foreground">
                  <Wallet className="h-4 w-4 shrink-0 text-blue-400" aria-hidden />
                  <span>{formatPriceCompact(place.priceVnd)}/người</span>
                </div>
                <div className="flex items-center gap-2 text-foreground">
                  <Star className="h-4 w-4 shrink-0 text-blue-400" aria-hidden />
                  <span>{place.ratingText || "Chưa có rating"}</span>
                </div>
              </div>

              <div className="space-y-5 text-sm">
                {place.userNote && (
                  <section className="space-y-1.5 border-b border-border pb-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      User Note
                    </h3>
                    <p className="leading-relaxed text-foreground">{place.userNote}</p>
                  </section>
                )}

                {noteLines.length > 0 && (
                  <section className="space-y-2 border-b border-border pb-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Ghi chú gợi ý
                    </h3>
                    <ul className="space-y-1.5 text-muted-foreground">
                      {noteLines.map((line, index) => (
                        <li key={index} className="flex gap-2 leading-relaxed">
                          <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-400" />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </section>
                )}

                {place.socialRefs.length > 0 && (
                  <section className="space-y-2 border-b border-border pb-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Social Refs
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {place.socialRefs.map((rawUrl, index) => {
                        const href = safeHttpUrl(rawUrl);
                        if (!href) return null;
                        return (
                          <a
                            key={href}
                            href={href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3 text-xs font-medium text-foreground transition-colors hover:border-blue-500/40 hover:text-blue-400"
                          >
                            <span>
                              {getSocialPlatformLabel(href)} #{index + 1}
                            </span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
                          </a>
                        );
                      })}
                    </div>
                  </section>
                )}

                <section className="space-y-2.5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    {assignedDayId ? "Chuyển sang ngày khác" : "Thêm vào lịch trình"}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {days.map((day) => {
                      const isCurrent = assignedDayId === day.id;
                      return (
                        <button
                          key={day.id}
                          type="button"
                          onClick={() => {
                            if (!isCurrent) onMoveToDay(place.id, day.id);
                          }}
                          disabled={isCurrent}
                          className={cn(
                            "inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            isCurrent
                              ? "border-blue-500/50 bg-blue-500/15 text-blue-300"
                              : "border-border bg-secondary/40 text-foreground hover:border-blue-500/40 hover:bg-blue-500/10"
                          )}
                        >
                          {!isCurrent && <Plus className="h-3.5 w-3.5" aria-hidden />}
                          <span>{isCurrent ? `Đang ở ${day.title}` : day.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                {assignedDayId ? (
                  <button
                    type="button"
                    onClick={() => {
                      onRemove(place.id);
                      onClose();
                    }}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-destructive/30 px-4 text-sm font-medium text-red-400 light:text-red-600 transition-colors hover:bg-destructive/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                    <span>Gỡ khỏi lịch trình</span>
                  </button>
                ) : (
                  <span className="text-xs text-muted-foreground">#{place.id}</span>
                )}

                {mapsUrl && (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center gap-2 rounded-full bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span>Mở Google Maps</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden />
                  </a>
                )}
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

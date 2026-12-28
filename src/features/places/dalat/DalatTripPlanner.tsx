"use client";

import {
  Check,
  Copy,
  Download,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { cn } from "@/shared/lib/utils";
import { DayColumn } from "./DayColumn";
import {
  addDay,
  buildEmptyTrip,
  buildPlaceMap,
  buildStarterTrip,
  clearDay,
  DALAT_STORAGE_KEY,
  filterAndSortPool,
  formatPriceFull,
  formatTripAsText,
  getAssignedDayMap,
  getCategories,
  moveItem,
  parseTripState,
  removeDay,
  removeItem,
  renameDay,
  reorderItem,
  summarizeTripCost,
} from "./planner";
import { PlaceCard } from "./PlaceCard";
import { PlaceDetailDialog } from "./PlaceDetailDialog";
import type { DalatPlace, PoolSortOption, TripState } from "./types";

interface DalatTripPlannerProps {
  places: DalatPlace[];
}

const SORT_LABELS: Record<PoolSortOption, string> = {
  distance: "Gần Home Mái Lá nhất",
  price: "Giá thấp → cao",
  rating: "Rating cao → thấp",
  sheet: "Thứ tự sheet",
};

export function DalatTripPlanner({ places }: DalatTripPlannerProps) {
  const placeMap = useMemo(() => buildPlaceMap(places), [places]);
  const validIds = useMemo(() => new Set(places.map((p) => p.id)), [places]);
  const categories = useMemo(() => getCategories(places), [places]);

  const [trip, setTrip] = useState<TripState>(() => buildStarterTrip(places));
  const [hydrated, setHydrated] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<string>(
    () => categories[0]?.name ?? ""
  );
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<PoolSortOption>("distance");
  const [hideAssigned, setHideAssigned] = useState(false);
  const [mobileTab, setMobileTab] = useState<string>("pool");

  const [detailPlace, setDetailPlace] = useState<DalatPlace | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const [draggedItemId, setDraggedItemId] = useState<number | null>(null);
  const [dropTarget, setDropTarget] = useState<{ dayId: string; index: number } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  function notify(message: string) {
    setStatusMessage(message);
    if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    statusTimerRef.current = window.setTimeout(() => setStatusMessage(""), 2600);
  }

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(DALAT_STORAGE_KEY);
      if (saved) {
        const parsed = parseTripState(JSON.parse(saved), validIds);
        if (parsed) setTrip(parsed);
      }
    } catch {
      // Fall back to starter itinerary if storage is unavailable or corrupted.
    } finally {
      setHydrated(true);
    }

    return () => {
      if (statusTimerRef.current) window.clearTimeout(statusTimerRef.current);
    };
  }, [validIds]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(DALAT_STORAGE_KEY, JSON.stringify(trip));
    } catch {
      // Ignore quota/privacy storage errors.
    }
  }, [trip, hydrated]);

  const assignedDayMap = useMemo(() => getAssignedDayMap(trip), [trip]);
  const assignedIds = useMemo(() => new Set(assignedDayMap.keys()), [assignedDayMap]);

  const filteredPool = useMemo(
    () =>
      filterAndSortPool(places, {
        category: selectedCategory,
        query,
        sortBy,
        assignedIds,
        hideAssigned,
      }),
    [places, selectedCategory, query, sortBy, assignedIds, hideAssigned]
  );

  const totalCost = useMemo(() => summarizeTripCost(trip, placeMap), [trip, placeMap]);
  const totalScheduled = assignedIds.size;

  function handleMoveToDay(itemId: number, toDayId: string, toIndex?: number) {
    setTrip((prev) => moveItem(prev, { itemId, toDayId, toIndex }));
    const target = trip.days.find((day) => day.id === toDayId);
    const place = placeMap.get(itemId);
    if (target && place) {
      notify(`Đã thêm "${place.name}" vào ${target.title}`);
    }
  }

  function handleReorderItem(dayId: string, fromIndex: number, toIndex: number) {
    setTrip((prev) => reorderItem(prev, { dayId, fromIndex, toIndex }));
  }

  function handleRemoveItem(itemId: number) {
    const place = placeMap.get(itemId);
    setTrip((prev) => removeItem(prev, itemId));
    if (place) notify(`Đã gỡ "${place.name}" khỏi lịch trình`);
  }

  function handleAddDay() {
    setTrip((prev) => {
      const next = addDay(prev);
      setMobileTab(next.days[next.days.length - 1].id);
      return next;
    });
    notify("Đã thêm cột ngày mới");
  }

  function handleDeleteDay(dayId: string) {
    setTrip((prev) => {
      const next = removeDay(prev, dayId);
      if (mobileTab === dayId) setMobileTab(next.days[0]?.id ?? "pool");
      return next;
    });
    notify("Đã xóa cột ngày");
  }

  function handleResetStarter() {
    setTrip(buildStarterTrip(places));
    notify("Đã khôi phục lịch trình gợi ý");
  }

  function handleClearAll() {
    setTrip((prev) => buildEmptyTrip(prev.days));
    notify("Đã xóa toàn bộ địa điểm đã xếp");
  }

  async function handleCopyPlan() {
    const text = formatTripAsText(trip, placeMap);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      notify("Đã copy lịch trình (kèm link Google Maps)");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      notify("Không thể copy tự động, hãy dùng Export JSON");
    }
  }

  function handleExportJson() {
    const blob = new Blob([JSON.stringify(trip, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "dalat-trip-plan.json";
    link.click();
    URL.revokeObjectURL(url);
    notify("Đã tải xuống dalat-trip-plan.json");
  }

  function handleImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseTripState(JSON.parse(String(reader.result)), validIds);
        if (!parsed) {
          notify("File JSON không hợp lệ");
          return;
        }
        setTrip(parsed);
        notify("Đã nhập lịch trình từ file JSON");
      } catch {
        notify("Không đọc được file JSON");
      }
    };
    reader.readAsText(file);
  }

  function handleDragStart(event: DragEvent<HTMLElement>, placeId: number) {
    setDraggedItemId(placeId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", String(placeId));
  }

  function handleDragEnd() {
    setDraggedItemId(null);
    setDropTarget(null);
  }

  function handleDragOverSlot(dayId: string, index: number) {
    setDropTarget((prev) =>
      prev && prev.dayId === dayId && prev.index === index ? prev : { dayId, index }
    );
  }

  function handleDropOnDay(event: DragEvent<HTMLElement>, dayId: string, index: number) {
    event.preventDefault();
    const rawId = event.dataTransfer.getData("text/plain");
    const parsedId = Number.parseInt(rawId, 10);
    const itemId = Number.isInteger(parsedId) ? parsedId : draggedItemId;
    setDraggedItemId(null);
    setDropTarget(null);
    if (itemId === null || !validIds.has(itemId)) return;
    handleMoveToDay(itemId, dayId, index);
  }

  function handleDropOnPool(event: DragEvent<HTMLElement>) {
    event.preventDefault();
    const rawId = event.dataTransfer.getData("text/plain");
    const parsedId = Number.parseInt(rawId, 10);
    const itemId = Number.isInteger(parsedId) ? parsedId : draggedItemId;
    setDraggedItemId(null);
    setDropTarget(null);
    if (itemId === null || !assignedIds.has(itemId)) return;
    handleRemoveItem(itemId);
  }

  const poolContent = (
    <div
      onDragOver={(event) => {
        if (draggedItemId !== null && assignedIds.has(draggedItemId)) {
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
        }
      }}
      onDrop={handleDropOnPool}
      className={cn(
        "min-w-0 w-full max-w-full flex-col rounded-2xl border border-border bg-zinc-950/70 p-3.5 light:bg-card light:shadow-[var(--card-shadow)] lg:sticky lg:top-24 lg:flex lg:max-h-[calc(100vh-7rem)]",
        mobileTab === "pool" ? "flex" : "hidden"
      )}
    >
      <div className="mb-3 flex min-w-0 items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="text-base font-bold text-foreground">Kho địa điểm</h2>
          <p className="text-xs text-muted-foreground">
            {filteredPool.length} kết quả trong <span className="text-foreground">{selectedCategory}</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => setHideAssigned((prev) => !prev)}
          aria-pressed={hideAssigned}
          className={cn(
            "min-h-9 shrink-0 rounded-full border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            hideAssigned
              ? "border-blue-500/50 bg-blue-500/15 text-blue-300"
              : "border-border bg-secondary/40 text-muted-foreground hover:text-foreground"
          )}
        >
          {hideAssigned ? "Đang ẩn đã xếp" : "Ẩn đã xếp"}
        </button>
      </div>

      {/* Category pills */}
      <div
        role="tablist"
        aria-label="Chọn category địa điểm"
        className="mb-3 flex w-full min-w-0 gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:flex-wrap lg:overflow-x-visible"
      >
        {categories.map((cat) => {
          const active = selectedCategory === cat.name;
          return (
            <button
              key={cat.name}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedCategory(cat.name)}
              className={cn(
                "inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-medium whitespace-nowrap transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:min-h-8",
                active
                  ? "border-blue-500 bg-blue-600 text-white"
                  : "border-border bg-secondary/50 text-muted-foreground hover:border-blue-500/40 hover:text-foreground light:bg-secondary/90 light:text-foreground/80"
              )}
            >
              <span>{cat.name}</span>
              <span className={cn("text-[11px]", active ? "text-white/80" : "text-muted-foreground/80")}>
                {cat.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search + sort */}
      <div className="mb-3 grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-1">
        <div className="relative min-w-0">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Tìm tên quán, món, ghi chú..."
            aria-label="Tìm kiếm địa điểm trong category"
            className="min-h-11 w-full min-w-0 rounded-xl border border-input bg-background pl-9 pr-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
        </div>
        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value as PoolSortOption)}
          aria-label="Sắp xếp địa điểm"
          className="min-h-11 w-full min-w-0 rounded-xl border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {(Object.keys(SORT_LABELS) as PoolSortOption[]).map((key) => (
            <option key={key} value={key}>
              {SORT_LABELS[key]}
            </option>
          ))}
        </select>
      </div>

      {/* Place list */}
      <div className="flex min-w-0 flex-col gap-2 overflow-y-auto pr-0.5 lg:flex-1">
        {filteredPool.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-xs text-muted-foreground">
            Không tìm thấy địa điểm phù hợp trong category này.
          </div>
        ) : (
          filteredPool.map((place) => (
            <PlaceCard
              key={place.id}
              place={place}
              variant="pool"
              days={trip.days}
              assignedDayTitle={assignedDayMap.get(place.id)?.title ?? null}
              isDragging={draggedItemId === place.id}
              onOpenDetail={setDetailPlace}
              onMoveToDay={(id, dayId) => handleMoveToDay(id, dayId)}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
            />
          ))
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="mx-auto flex max-w-6xl flex-col gap-3 rounded-2xl border border-border bg-zinc-950/70 p-4 light:bg-card lg:max-w-none lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold text-foreground">
            {totalScheduled} địa điểm đã xếp
          </span>
          <span className="text-muted-foreground">
            Ước tính:{" "}
            <strong className="font-semibold text-blue-400">
              ~{formatPriceFull(totalCost.totalVnd)}/người
            </strong>
            {totalCost.unpricedCount > 0 ? ` (+${totalCost.unpricedCount} chưa rõ giá)` : ""}
          </span>
          {statusMessage && (
            <span
              role="status"
              aria-live="polite"
              className="rounded-full border border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-300"
            >
              {statusMessage}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyPlan}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {copied ? <Check className="h-3.5 w-3.5" aria-hidden /> : <Copy className="h-3.5 w-3.5" aria-hidden />}
            <span>{copied ? "Đã copy" : "Copy lịch trình"}</span>
          </button>

          <button
            type="button"
            onClick={handleAddDay}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3.5 text-xs font-medium text-foreground transition-colors hover:border-blue-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden />
            <span>Thêm ngày</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3.5 text-xs font-medium text-foreground transition-colors hover:border-blue-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3.5 text-xs font-medium text-foreground transition-colors hover:border-blue-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          <button
            type="button"
            onClick={handleResetStarter}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3.5 text-xs font-medium text-muted-foreground transition-colors hover:border-blue-500/40 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden />
            <span>Reset gợi ý</span>
          </button>

          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3.5 text-xs font-medium text-muted-foreground transition-colors hover:border-destructive/40 hover:text-red-400 light:hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden />
            <span>Clear all</span>
          </button>
        </div>
      </div>

      {/* Mobile tabbed switcher */}
      <div className="sticky top-[84px] z-30 flex w-full min-w-0 gap-1.5 overflow-x-auto rounded-2xl border border-border bg-zinc-950/95 p-1.5 shadow-lg backdrop-blur-md [scrollbar-width:none] [&::-webkit-scrollbar]:hidden light:bg-card/95 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("pool")}
          className={cn(
            "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            mobileTab === "pool"
              ? "bg-blue-600 text-white"
              : "text-muted-foreground hover:bg-secondary hover:text-foreground"
          )}
        >
          <span>Địa điểm</span>
          <span className="opacity-75">({filteredPool.length})</span>
        </button>

        {trip.days.map((day) => {
          const active = mobileTab === day.id;
          return (
            <button
              key={day.id}
              type="button"
              onClick={() => setMobileTab(day.id)}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                active
                  ? "bg-blue-600 text-white"
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <span>{day.title}</span>
              <span className="opacity-75">({day.itemIds.length})</span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={handleAddDay}
          aria-label="Thêm ngày mới"
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-dashed border-border px-3 text-muted-foreground hover:border-blue-500/40 hover:text-foreground"
        >
          <Plus className="h-4 w-4" aria-hidden />
        </button>
      </div>

      {/* Single-mount responsive workspace */}
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[292px_minmax(0,1fr)] lg:items-start">
        {poolContent}

        <div
          className={cn(
            "min-w-0 gap-3 lg:flex lg:overflow-x-auto lg:pb-4",
            mobileTab === "pool" ? "hidden lg:flex" : "flex flex-col lg:flex-row"
          )}
        >
          {trip.days.map((day) => (
            <DayColumn
              key={day.id}
              day={day}
              days={trip.days}
              placeMap={placeMap}
              canDeleteDay={trip.days.length > 1}
              className={mobileTab === day.id ? "flex" : "hidden lg:flex"}
              draggedItemId={draggedItemId}
              dropTarget={dropTarget}
              onOpenDetail={setDetailPlace}
              onMoveToDay={handleMoveToDay}
              onReorderItem={handleReorderItem}
              onRemoveItem={handleRemoveItem}
              onRenameDay={(dayId, title) => setTrip((prev) => renameDay(prev, dayId, title))}
              onClearDay={(dayId) => setTrip((prev) => clearDay(prev, dayId))}
              onDeleteDay={handleDeleteDay}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onDragOverSlot={handleDragOverSlot}
              onDropOnDay={handleDropOnDay}
            />
          ))}
        </div>
      </div>

      <PlaceDetailDialog
        place={detailPlace}
        days={trip.days}
        assignedDayId={detailPlace ? assignedDayMap.get(detailPlace.id)?.id ?? null : null}
        onClose={() => setDetailPlace(null)}
        onMoveToDay={(id, dayId) => handleMoveToDay(id, dayId)}
        onRemove={handleRemoveItem}
      />
    </div>
  );
}

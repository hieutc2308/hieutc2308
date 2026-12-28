import type { DalatCategory, DalatPlace, PoolSortOption, TripDay, TripState } from "./types";

export const DALAT_STORAGE_KEY = "dalat-trip-planner:v1";

const CATEGORY_PREFERRED_ORDER = [
  "Nướng",
  "Lẩu",
  "Món Local",
  "Cơm nhà / Món chính",
  "Bistro Âu Á",
  "Bánh trái / Ăn vặt",
  "Cafe specialty / local",
  "Cafe chill",
  "Pub / Bar",
  "Săn mây / Trekking",
  "Tham quan",
  "Mua sắm / Quà",
];

const STARTER_DAYS: Array<{ id: string; title: string; itemIds: number[] }> = [
  { id: "day-1", title: "Ngày 1 (T7)", itemIds: [1, 519, 242] },
  { id: "day-2", title: "Ngày 2 (CN)", itemIds: [475, 25] },
  { id: "day-3", title: "Ngày 3 (T2)", itemIds: [198] },
  { id: "reserve", title: "Dự phòng", itemIds: [2, 27] },
];

export function normalizeVietnamese(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export function buildPlaceMap(places: DalatPlace[]): Map<number, DalatPlace> {
  return new Map(places.map((place) => [place.id, place]));
}

export function getCategories(places: DalatPlace[]): DalatCategory[] {
  const counts = new Map<string, number>();
  for (const place of places) {
    counts.set(place.category, (counts.get(place.category) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => {
      const ia = CATEGORY_PREFERRED_ORDER.indexOf(a.name);
      const ib = CATEGORY_PREFERRED_ORDER.indexOf(b.name);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.name.localeCompare(b.name, "vi");
    });
}

export function buildStarterTrip(places: DalatPlace[]): TripState {
  const validIds = new Set(places.map((place) => place.id));
  return {
    version: 1,
    days: STARTER_DAYS.map((day) => ({
      id: day.id,
      title: day.title,
      itemIds: day.itemIds.filter((id) => validIds.has(id)),
    })),
  };
}

export function buildEmptyTrip(placesOrDays?: TripDay[]): TripState {
  const source = placesOrDays && placesOrDays.length > 0 ? placesOrDays : STARTER_DAYS;
  return {
    version: 1,
    days: source.map((day) => ({
      id: day.id,
      title: day.title,
      itemIds: [],
    })),
  };
}

export function getAssignedDayMap(state: TripState): Map<number, TripDay> {
  const map = new Map<number, TripDay>();
  for (const day of state.days) {
    for (const id of day.itemIds) {
      map.set(id, day);
    }
  }
  return map;
}

export function filterAndSortPool(
  places: DalatPlace[],
  options: {
    category: string;
    query: string;
    sortBy: PoolSortOption;
    assignedIds?: Set<number>;
    hideAssigned?: boolean;
  }
): DalatPlace[] {
  const { category, query, sortBy, assignedIds, hideAssigned = false } = options;
  const normalizedQuery = normalizeVietnamese(query);

  const filtered = places.filter((place) => {
    if (place.category !== category) return false;
    if (hideAssigned && assignedIds?.has(place.id)) return false;
    if (!normalizedQuery) return true;
    const haystack = normalizeVietnamese(`${place.name} ${place.userNote} ${place.geminiNote}`);
    return haystack.includes(normalizedQuery);
  });

  return filtered.sort((a, b) => {
    if (sortBy === "distance") {
      if (a.distanceKm === null && b.distanceKm === null) return a.id - b.id;
      if (a.distanceKm === null) return 1;
      if (b.distanceKm === null) return -1;
      return a.distanceKm - b.distanceKm || a.id - b.id;
    }
    if (sortBy === "price") {
      if (a.priceVnd === null && b.priceVnd === null) return a.id - b.id;
      if (a.priceVnd === null) return 1;
      if (b.priceVnd === null) return -1;
      return a.priceVnd - b.priceVnd || a.id - b.id;
    }
    if (sortBy === "rating") {
      if (a.ratingScore === null && b.ratingScore === null) return a.id - b.id;
      if (a.ratingScore === null) return 1;
      if (b.ratingScore === null) return -1;
      return b.ratingScore - a.ratingScore || a.id - b.id;
    }
    return a.id - b.id;
  });
}

export function moveItem(
  state: TripState,
  input: { itemId: number; toDayId: string; toIndex?: number }
): TripState {
  const { itemId, toDayId, toIndex } = input;
  const targetExists = state.days.some((day) => day.id === toDayId);
  if (!targetExists) return state;

  let adjustedIndex = toIndex;
  const sourceDay = state.days.find((day) => day.itemIds.includes(itemId));
  if (sourceDay && sourceDay.id === toDayId && adjustedIndex !== undefined) {
    const prevIndex = sourceDay.itemIds.indexOf(itemId);
    if (prevIndex !== -1 && prevIndex < adjustedIndex) {
      adjustedIndex -= 1;
    }
  }

  return {
    ...state,
    days: state.days.map((day) => {
      const without = day.itemIds.filter((id) => id !== itemId);
      if (day.id !== toDayId) {
        return { ...day, itemIds: without };
      }
      const next = [...without];
      const clampedIndex =
        adjustedIndex === undefined
          ? next.length
          : Math.max(0, Math.min(adjustedIndex, next.length));
      next.splice(clampedIndex, 0, itemId);
      return { ...day, itemIds: next };
    }),
  };
}

export function reorderItem(
  state: TripState,
  input: { dayId: string; fromIndex: number; toIndex: number }
): TripState {
  const { dayId, fromIndex, toIndex } = input;
  return {
    ...state,
    days: state.days.map((day) => {
      if (day.id !== dayId) return day;
      if (
        fromIndex < 0 ||
        toIndex < 0 ||
        fromIndex >= day.itemIds.length ||
        toIndex >= day.itemIds.length ||
        fromIndex === toIndex
      ) {
        return day;
      }
      const next = [...day.itemIds];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { ...day, itemIds: next };
    }),
  };
}

export function removeItem(state: TripState, itemId: number): TripState {
  return {
    ...state,
    days: state.days.map((day) => ({
      ...day,
      itemIds: day.itemIds.filter((id) => id !== itemId),
    })),
  };
}

export function addDay(state: TripState, title?: string): TripState {
  const nextNumber = state.days.length + 1;
  const id = `day-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const cleanTitle = title?.trim() || `Ngày ${nextNumber}`;
  return {
    ...state,
    days: [...state.days, { id, title: cleanTitle, itemIds: [] }],
  };
}

export function renameDay(state: TripState, dayId: string, title: string): TripState {
  const cleanTitle = title.trim();
  if (!cleanTitle) return state;
  return {
    ...state,
    days: state.days.map((day) => (day.id === dayId ? { ...day, title: cleanTitle } : day)),
  };
}

export function removeDay(state: TripState, dayId: string): TripState {
  if (state.days.length <= 1) return state;
  return {
    ...state,
    days: state.days.filter((day) => day.id !== dayId),
  };
}

export function clearDay(state: TripState, dayId: string): TripState {
  return {
    ...state,
    days: state.days.map((day) => (day.id === dayId ? { ...day, itemIds: [] } : day)),
  };
}

export interface CostSummary {
  totalVnd: number;
  pricedCount: number;
  unpricedCount: number;
}

export function summarizeCost(itemIds: number[], placeMap: Map<number, DalatPlace>): CostSummary {
  let totalVnd = 0;
  let pricedCount = 0;
  let unpricedCount = 0;

  for (const id of itemIds) {
    const place = placeMap.get(id);
    if (!place) continue;
    if (typeof place.priceVnd === "number") {
      totalVnd += place.priceVnd;
      pricedCount += 1;
    } else {
      unpricedCount += 1;
    }
  }

  return { totalVnd, pricedCount, unpricedCount };
}

export function summarizeTripCost(state: TripState, placeMap: Map<number, DalatPlace>): CostSummary {
  const allIds = state.days.flatMap((day) => day.itemIds);
  return summarizeCost(allIds, placeMap);
}

export function formatPriceCompact(priceVnd: number | null): string {
  if (priceVnd === null) return "Chưa rõ giá";
  if (priceVnd === 0) return "Miễn phí";
  if (priceVnd >= 1_000_000) {
    const millions = Math.round((priceVnd / 1_000_000) * 10) / 10;
    return `${millions}tr`;
  }
  return `${Math.round(priceVnd / 1000)}k`;
}

export function formatPriceFull(priceVnd: number): string {
  if (priceVnd === 0) return "0₫";
  return `${priceVnd.toLocaleString("vi-VN")}₫`;
}

export function parseTripState(raw: unknown, validIds: Set<number>): TripState | null {
  if (!raw || typeof raw !== "object") return null;
  const record = raw as { version?: unknown; days?: unknown };
  if (record.version !== 1 || !Array.isArray(record.days) || record.days.length === 0) {
    return null;
  }

  const seenDayIds = new Set<string>();
  const seenItemIds = new Set<number>();
  const days: TripDay[] = [];

  for (const entry of record.days) {
    if (!entry || typeof entry !== "object") continue;
    const candidate = entry as { id?: unknown; title?: unknown; itemIds?: unknown };
    if (typeof candidate.id !== "string" || !candidate.id.trim()) continue;
    if (typeof candidate.title !== "string" || !candidate.title.trim()) continue;
    if (seenDayIds.has(candidate.id)) continue;
    seenDayIds.add(candidate.id);

    const itemIds: number[] = [];
    if (Array.isArray(candidate.itemIds)) {
      for (const rawItemId of candidate.itemIds) {
        if (typeof rawItemId !== "number" || !Number.isInteger(rawItemId)) continue;
        if (!validIds.has(rawItemId) || seenItemIds.has(rawItemId)) continue;
        seenItemIds.add(rawItemId);
        itemIds.push(rawItemId);
      }
    }

    days.push({
      id: candidate.id.trim(),
      title: candidate.title.trim().slice(0, 60),
      itemIds,
    });
  }

  return days.length > 0 ? { version: 1, days } : null;
}

export function formatTripAsText(state: TripState, placeMap: Map<number, DalatPlace>): string {
  const lines: string[] = ["# Lịch trình Đà Lạt"];
  const grandTotal = summarizeTripCost(state, placeMap);
  const totalPlaces = state.days.reduce((sum, day) => sum + day.itemIds.length, 0);

  lines.push(
    `Tổng cộng: ${totalPlaces} địa điểm · Ước tính ~${formatPriceFull(grandTotal.totalVnd)}/người`,
    ""
  );

  for (const day of state.days) {
    const cost = summarizeCost(day.itemIds, placeMap);
    lines.push(
      `## ${day.title} (${day.itemIds.length} điểm · ~${formatPriceFull(cost.totalVnd)}/người)`
    );

    if (day.itemIds.length === 0) {
      lines.push("- (Chưa có địa điểm)", "");
      continue;
    }

    day.itemIds.forEach((id, index) => {
      const place = placeMap.get(id);
      if (!place) return;
      const meta: string[] = [place.category];
      if (place.distanceKm !== null) meta.push(`${place.distanceKm} km`);
      if (place.priceVnd !== null) meta.push(formatPriceCompact(place.priceVnd));
      if (place.ratingScore !== null) meta.push(`${place.ratingScore}/5`);
      const mapSuffix = place.googleMapsUrl ? ` — ${place.googleMapsUrl}` : "";
      lines.push(`${index + 1}. ${place.name} (${meta.join(" · ")})${mapSuffix}`);
    });
    lines.push("");
  }

  return lines.join("\n").trim();
}

export function getSocialPlatformLabel(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (host.includes("tiktok")) return "TikTok";
    if (host.includes("threads")) return "Threads";
    if (host.includes("instagram")) return "Instagram";
    if (host.includes("youtu")) return "YouTube";
    return host;
  } catch {
    return "Link";
  }
}

export function splitGeminiNotes(note: string): string[] {
  return note
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^[•\-*]\s*/, "").trim())
    .filter(Boolean);
}

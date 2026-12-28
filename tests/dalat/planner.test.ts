import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  addDay,
  buildPlaceMap,
  buildStarterTrip,
  clearDay,
  filterAndSortPool,
  formatTripAsText,
  getCategories,
  moveItem,
  parseTripState,
  removeDay,
  removeItem,
  renameDay,
  reorderItem,
  splitGeminiNotes,
  summarizeCost,
  summarizeTripCost,
} from "../../src/features/places/dalat/planner";
import type { DalatPlace } from "../../src/features/places/dalat/types";

const samplePlaces: DalatPlace[] = [
  {
    id: 1,
    name: "Tiệm nướng lẩu THỜI BÌNH",
    category: "Nướng",
    googleMapsUrl: "https://www.google.com/maps/place/1",
    ratingText: "4.9/5 (1.1K)",
    ratingScore: 4.9,
    priceVnd: 280000,
    socialRefs: [],
    userNote: "Hội nhóm ngồi đây",
    geminiNote: "• 46 Lê Thánh Tôn\n• Ưu tiên số 1",
    distanceKm: 8.4,
  },
  {
    id: 2,
    name: "Quán Bò Tơ Ông Minh",
    category: "Nướng",
    googleMapsUrl: "https://www.google.com/maps/place/2",
    ratingText: "",
    ratingScore: null,
    priceVnd: 250000,
    socialRefs: [],
    userNote: "",
    geminiNote: "• 49 Lê Hồng Phong",
    distanceKm: 3.9,
  },
  {
    id: 25,
    name: "Bòng - Lẩu Sườn Bò",
    category: "Lẩu",
    googleMapsUrl: "https://www.google.com/maps/place/25",
    ratingText: "4.6/5 (141)",
    ratingScore: 4.6,
    priceVnd: 180000,
    socialRefs: [],
    userNote: "",
    geminiNote: "• 66 Thi Sách",
    distanceKm: 7.8,
  },
  {
    id: 242,
    name: "Sữa đậu nành cô Nguyệt",
    category: "Bánh trái / Ăn vặt",
    googleMapsUrl: "https://www.google.com/maps/place/242",
    ratingText: "4.9/5 (200)",
    ratingScore: 4.9,
    priceVnd: null,
    socialRefs: [],
    userNote: "",
    geminiNote: "• 180 Nguyễn Văn Trỗi",
    distanceKm: 7.2,
  },
];

test("filterAndSortPool strictly filters by category and supports Vietnamese diacritic-insensitive search", () => {
  const grillOnly = filterAndSortPool(samplePlaces, {
    category: "Nướng",
    query: "",
    sortBy: "distance",
  });
  assert.deepEqual(
    grillOnly.map((place) => place.id),
    [2, 1]
  );

  const byQuery = filterAndSortPool(samplePlaces, {
    category: "Lẩu",
    query: "suon bo",
    sortBy: "sheet",
  });
  assert.deepEqual(
    byQuery.map((place) => place.id),
    [25]
  );

  const hiddenAssigned = filterAndSortPool(samplePlaces, {
    category: "Nướng",
    query: "",
    sortBy: "price",
    assignedIds: new Set([2]),
    hideAssigned: true,
  });
  assert.deepEqual(
    hiddenAssigned.map((place) => place.id),
    [1]
  );

  const byRatingNullsLast = filterAndSortPool(samplePlaces, {
    category: "Nướng",
    query: "",
    sortBy: "rating",
  });
  assert.deepEqual(
    byRatingNullsLast.map((place) => place.id),
    [1, 2]
  );
});

test("moveItem, reorderItem, removeItem keep items unique across days", () => {
  const starter = buildStarterTrip(samplePlaces);
  assert.deepEqual(starter.days[0].itemIds, [1, 242]);
  assert.deepEqual(starter.days[1].itemIds, [25]);
  assert.deepEqual(starter.days[3].itemIds, [2]);

  const moved = moveItem(starter, { itemId: 2, toDayId: "day-1", toIndex: 1 });
  assert.deepEqual(moved.days[0].itemIds, [1, 2, 242]);
  assert.deepEqual(moved.days[3].itemIds, []);

  const reordered = reorderItem(moved, { dayId: "day-1", fromIndex: 0, toIndex: 2 });
  assert.deepEqual(reordered.days[0].itemIds, [2, 242, 1]);

  const sameDayMoved = moveItem(reordered, { itemId: 2, toDayId: "day-1", toIndex: 3 });
  assert.deepEqual(sameDayMoved.days[0].itemIds, [242, 1, 2]);

  const removed = removeItem(sameDayMoved, 242);
  assert.deepEqual(removed.days[0].itemIds, [1, 2]);
});

test("day management operations work safely", () => {
  const starter = buildStarterTrip(samplePlaces);
  const added = addDay(starter, "Ngày 4");
  assert.equal(added.days.length, 5);
  assert.equal(added.days[4].title, "Ngày 4");

  const renamed = renameDay(added, added.days[4].id, "Ngày 4 (Bonus)");
  assert.equal(renamed.days[4].title, "Ngày 4 (Bonus)");

  const cleared = clearDay(renamed, "day-1");
  assert.deepEqual(cleared.days[0].itemIds, []);

  const withoutLast = removeDay(cleared, cleared.days[4].id);
  assert.equal(withoutLast.days.length, 4);

  const singleDay = { version: 1 as const, days: [withoutLast.days[0]] };
  assert.equal(removeDay(singleDay, singleDay.days[0].id).days.length, 1);
});

test("summarizeCost and formatTripAsText handle priced and unpriced places", () => {
  const placeMap = buildPlaceMap(samplePlaces);
  const summary = summarizeCost([1, 242, 25], placeMap);
  assert.deepEqual(summary, { totalVnd: 460000, pricedCount: 2, unpricedCount: 1 });

  const starter = buildStarterTrip(samplePlaces);
  const total = summarizeTripCost(starter, placeMap);
  assert.equal(total.totalVnd, 710000);

  const text = formatTripAsText(starter, placeMap);
  assert.match(text, /Tiệm nướng lẩu THỜI BÌNH/);
  assert.match(text, /https:\/\/www\.google\.com\/maps\/place\/1/);
  assert.match(text, /710\.000₫/);
});

test("parseTripState sanitizes corrupt data and unknown IDs", () => {
  const validIds = new Set([1, 2, 25]);
  assert.equal(parseTripState(null, validIds), null);
  assert.equal(parseTripState({ version: 2, days: [] }, validIds), null);

  const parsed = parseTripState(
    {
      version: 1,
      days: [
        { id: "day-1", title: "Ngày 1", itemIds: [1, 999, 1, "bad", 2] },
        { id: "day-1", title: "Duplicate", itemIds: [25] },
        { id: "day-2", title: "Ngày 2", itemIds: [2, 25] },
      ],
    },
    validIds
  );

  assert.deepEqual(parsed, {
    version: 1,
    days: [
      { id: "day-1", title: "Ngày 1", itemIds: [1, 2] },
      { id: "day-2", title: "Ngày 2", itemIds: [25] },
    ],
  });
});

test("splitGeminiNotes cleans bullet lines", () => {
  assert.deepEqual(splitGeminiNotes("• Line 1\n- Line 2\n\n  * Line 3  "), [
    "Line 1",
    "Line 2",
    "Line 3",
  ]);
});

test("dalat-places.json snapshot is complete and valid", () => {
  const snapshotPath = path.join(process.cwd(), "src/content/dalat-places.json");
  const places = JSON.parse(readFileSync(snapshotPath, "utf8")) as DalatPlace[];
  assert.equal(places.length, 637);

  const categories = getCategories(places);
  assert.equal(categories.length, 12);

  const ids = new Set<number>();
  for (const place of places) {
    assert.ok(Number.isInteger(place.id) && place.id > 0);
    assert.ok(!ids.has(place.id), `Duplicate id ${place.id}`);
    ids.add(place.id);
    assert.ok(place.name.length > 0);
    assert.ok(place.category.length > 0);
    if (place.googleMapsUrl) {
      assert.match(place.googleMapsUrl, /^https?:\/\//);
    }
    if (place.distanceKm !== null) {
      assert.ok(Number.isFinite(place.distanceKm) && place.distanceKm >= 0);
    }
    if (place.priceVnd !== null) {
      assert.ok(Number.isFinite(place.priceVnd) && place.priceVnd >= 0);
    }
  }

  const starter = buildStarterTrip(places);
  assert.deepEqual(starter.days[0].itemIds, [1, 519, 242]);
  assert.deepEqual(starter.days[1].itemIds, [475, 25]);
  assert.deepEqual(starter.days[2].itemIds, [198]);
  assert.deepEqual(starter.days[3].itemIds, [2, 27]);
});

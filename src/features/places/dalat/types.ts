export interface DalatPlace {
  id: number;
  name: string;
  category: string;
  googleMapsUrl: string;
  ratingText: string;
  ratingScore: number | null;
  priceVnd: number | null;
  socialRefs: string[];
  userNote: string;
  geminiNote: string;
  distanceKm: number | null;
}

export interface DalatCategory {
  name: string;
  count: number;
}

export interface TripDay {
  id: string;
  title: string;
  itemIds: number[];
}

export interface TripState {
  version: 1;
  days: TripDay[];
}

export type PoolSortOption = "distance" | "price" | "rating" | "sheet";

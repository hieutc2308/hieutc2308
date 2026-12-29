export type PriceUnit = "per_person" | "per_group" | "per_item" | "unknown";

export interface PlaceSuggestion {
  id?: string;
  name: string;
  list_name: string;
  note: string;
  google_maps_url: string;
  city?: string;
  district?: string;
  address?: string;
  category?: string;
  summary?: string;
  price_min_vnd?: number;
  price_max_vnd?: number;
  price_unit?: PriceUnit;
  hours_text?: string;
  rating?: number;
  rating_scale?: number;
  rating_source?: string;
  business_status?: string;
  sources?: string[];
}

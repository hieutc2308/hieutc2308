import { createServerClient } from "./supabase";
import type { PlaceSuggestion } from "../types";
import type { intent } from "../search";

export async function searchPlaces(filters: ReturnType<typeof intent>): Promise<PlaceSuggestion[]> {
  const token = process.env.PLACES_RUNTIME_KEY;
  if (!token) throw new Error("Saved Places runtime access is not configured");
  const { data, error } = await createServerClient().rpc("places_search", {
    p_token: token, filters,
  });
  if (error) throw new Error("Saved Places search failed");
  return data ?? [];
}

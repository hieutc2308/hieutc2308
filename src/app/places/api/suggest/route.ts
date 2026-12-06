import { PLACES_COOKIE, placesUnlocked } from "@/features/places/server";
import { privateJson, requestCookie, requestOrigin } from "@/shared/lib/pin-server";

export const dynamic = "force-dynamic";
import { searchPlacesByEmbedding, normalizePlaces, detectLocationPattern } from "@/features/places/services/places";
import { embedQuery, getSuggestions } from "@/features/places/services/claude";

export async function POST(request: Request) {
  if (!placesUnlocked(requestCookie(request, PLACES_COOKIE))) {
    return privateJson({ error: "Unlock Saved Places first" }, 401);
  }
  if (request.headers.get("origin") !== requestOrigin(request)) {
    return privateJson({ error: "Request origin is not allowed" }, 403);
  }
  try {
    const { query } = await request.json();

    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return privateJson({ error: "Query is required" }, 400);
    }

    const embedding = await embedQuery(query.trim());
    const rawPlaces = await searchPlacesByEmbedding(embedding, 80);

    if (rawPlaces.length === 0) {
      return privateJson(
        { error: "No places data found. Please import your Google Maps places first." },
        404
      );
    }

    const allPlaces = normalizePlaces(rawPlaces);
    const locationPattern = detectLocationPattern(query.trim());
    let places = allPlaces;
    if (locationPattern) {
      const filtered = allPlaces.filter((p) =>
        p.list_name.toLowerCase().includes(locationPattern)
      );
      if (filtered.length >= 3) places = filtered;
    }

    const suggestions = await getSuggestions(query.trim(), places);

    return privateJson({ suggestions });
  } catch {
    return privateJson({ error: "Unable to suggest places right now" }, 503);
  }
}

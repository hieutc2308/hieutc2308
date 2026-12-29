import { PLACES_COOKIE, placesUnlocked } from "@/features/places/server";
import { privateJson, requestCookie, requestOrigin } from "@/shared/lib/pin-server";

export const dynamic = "force-dynamic";
import { searchPlaces } from "@/features/places/services/places";
import { parseIntent } from "@/features/places/services/claude";

export async function POST(request: Request) {
  if (!placesUnlocked(requestCookie(request, PLACES_COOKIE))) {
    return privateJson({ error: "Unlock Saved Places first" }, 401);
  }
  if (request.headers.get("origin") !== requestOrigin(request)) {
    return privateJson({ error: "Request origin is not allowed" }, 403);
  }
  try {
    const { query } = await request.json().catch(() => null) ?? {};

    if (!query || typeof query !== "string" || query.trim().length === 0) {
      return privateJson({ error: "Query is required" }, 400);
    }

    if (query.length > 1000) return privateJson({ error: "Query is too long" }, 400);
    const suggestions = await searchPlaces(await parseIntent(query.trim()));
    return privateJson({ suggestions });
  } catch {
    return privateJson({ error: "Unable to suggest places right now" }, 503);
  }
}

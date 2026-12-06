import { PLACES_COOKIE, placesPinSettings } from "@/features/places/server";
import { checkPin, pinCookie, privateJson, requestOrigin } from "@/shared/lib/pin-server";
import { fourDigits, PIN_SESSION_SECONDS } from "@/shared/lib/pin-session";

export async function POST(request: Request) {
  const origin = requestOrigin(request);
  if (request.headers.get("origin") !== origin) return privateJson({ error: "Request origin is not allowed" }, 403);
  const input = await request.json().catch(() => null);
  if (typeof input?.pin !== "string" || !fourDigits.test(input.pin)) {
    return privateJson({ error: "Enter a four-digit PIN" }, 400);
  }

  const result = await checkPin(request, "places", input.pin, placesPinSettings());
  if (result.status === 200) {
    const response = privateJson({ success: true });
    response.cookies.set(PLACES_COOKIE, result.token, pinCookie("/places", PIN_SESSION_SECONDS, origin));
    return response;
  }
  if (result.status === 429) return privateJson({ error: "Too many attempts. Try again later." }, 429);
  if (result.status === 401) return privateJson({ error: "Incorrect PIN" }, 401);
  return privateJson({ error: "Saved Places access is temporarily unavailable" }, 503);
}

export function DELETE(request: Request) {
  const origin = requestOrigin(request);
  if (request.headers.get("origin") !== origin) return privateJson({ error: "Request origin is not allowed" }, 403);
  const response = privateJson({ success: true });
  response.cookies.set(PLACES_COOKIE, "", pinCookie("/places", 0, origin));
  return response;
}

import "server-only";

import { pinSettings } from "@/shared/lib/pin-server";
import { verifyPinSession } from "@/shared/lib/pin-session";

export const PLACES_COOKIE = "places_pin";

export function placesPinSettings() {
  return pinSettings(process.env.PLACES_ACCESS_PIN, process.env.PLACES_SESSION_SECRET);
}

export function placesUnlocked(token: string) {
  const settings = placesPinSettings();
  return Boolean(settings && verifyPinSession("places", token, settings.pin, settings.secret));
}

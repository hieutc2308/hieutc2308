import { createHmac, timingSafeEqual } from "node:crypto";

export const PIN_SESSION_SECONDS = 4 * 60 * 60;
export type PinArea = "toolbox" | "places";
export const fourDigits = /^\d{4}$/;

function equal(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function signature(area: PinArea, body: string, pin: string, secret: string): string {
  return createHmac("sha256", secret).update(`${area}-pin:${pin}:${body}`).digest("base64url");
}

export function pinMatches(input: string, pin: string): boolean {
  return fourDigits.test(input) && equal(input, pin);
}

export function mintPinSession(area: PinArea, pin: string, secret: string, now = Math.floor(Date.now() / 1000)): string {
  const body = `v2.${now + PIN_SESSION_SECONDS}`;
  return `${body}.${signature(area, body, pin, secret)}`;
}

export function verifyPinSession(area: PinArea, token: string, pin: string, secret: string, now = Math.floor(Date.now() / 1000)): boolean {
  const parts = token.match(/^(v2\.(\d{10,12}))\.([\w-]{43})$/);
  if (!parts) return false;
  const [, body, expiry, digest] = parts;
  const seconds = Number(expiry) - now;
  return seconds > 0 && seconds <= PIN_SESSION_SECONDS && equal(digest, signature(area, body, pin, secret));
}

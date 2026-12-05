import { createHmac, timingSafeEqual } from "node:crypto";

export const PIN_SESSION_SECONDS = 4 * 60 * 60;

function equal(left: string, right: string): boolean {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function signature(body: string, pin: string, secret: string): string {
  return createHmac("sha256", secret).update(`toolbox-pin:${pin}:${body}`).digest("base64url");
}

export function pinMatches(input: string, pin: string): boolean {
  return /^\d{4}$/.test(input) && equal(input, pin);
}

export function mintPinSession(pin: string, secret: string, now = Math.floor(Date.now() / 1000)): string {
  const body = `v1.${now + PIN_SESSION_SECONDS}`;
  return `${body}.${signature(body, pin, secret)}`;
}

export function verifyPinSession(
  token: string,
  pin: string,
  secret: string,
  now = Math.floor(Date.now() / 1000),
): boolean {
  const parts = token.match(/^(v1\.(\d{10,12}))\.([\w-]{43})$/);
  if (!parts) return false;
  const [, body, expiry, digest] = parts;
  const seconds = Number(expiry) - now;
  return seconds > 0 && seconds <= PIN_SESSION_SECONDS && equal(digest, signature(body, pin, secret));
}

export function isToolboxClaim(
  claims: Record<string, unknown>,
  issuer: string,
  resourceAudience?: string,
  now = Math.floor(Date.now() / 1000),
): claims is Record<string, unknown> & { sub: string; session_id: string; email: string; exp: number } {
  if (
    claims.iss !== issuer || claims.role !== "authenticated" ||
    typeof claims.exp !== "number" || !Number.isFinite(claims.exp) || claims.exp <= now ||
    typeof claims.sub !== "string" || !claims.sub || typeof claims.email !== "string" || !claims.email ||
    typeof claims.session_id !== "string" || !claims.session_id
  ) return false;

  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (resourceAudience) {
    return audiences.includes(resourceAudience) && typeof claims.client_id === "string" &&
      Boolean(claims.client_id) && claims.toolbox_scope === "catalog:read";
  }
  return audiences.includes("authenticated") && !claims.client_id;
}

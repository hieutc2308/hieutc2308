import "server-only";

import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { fourDigits, mintPinSession, pinMatches, type PinArea } from "./pin-session";

export const privateHeaders = { "Cache-Control": "private, no-store" };
export const statelessAuth = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

export function cleanUrl(value: string | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return undefined;
    if (url.protocol === "https:" || (["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) && url.protocol === "http:")) {
      return url.origin;
    }
  } catch {
    return undefined;
  }
}

export function appOrigin() {
  const branch = process.env.VERCEL_ENV === "preview" ? process.env.VERCEL_BRANCH_URL : undefined;
  return cleanUrl(process.env.TOOLBOX_ORIGIN ?? (branch ? `https://${branch}` : undefined));
}

export function requestOrigin(request: Request) {
  return appOrigin() ?? new URL(request.url).origin;
}

export function requestCookie(request: Request, name: string): string {
  const cookie = request.headers.get("cookie")?.split(";")
    .map((pair) => pair.trim()).find((pair) => pair.startsWith(`${name}=`));
  return cookie?.slice(name.length + 1) ?? "";
}

export function pinCookie(path: string, maxAge: number, origin?: string) {
  return { path, maxAge, httpOnly: true, sameSite: "lax" as const,
    secure: origin?.startsWith("https:") ?? process.env.NODE_ENV === "production" };
}

export function privateJson(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: privateHeaders });
}

export function pinSettings(pin: string | undefined, secret: string | undefined) {
  return pin && fourDigits.test(pin) && secret && Buffer.byteLength(secret) >= 32 ? { pin, secret } : undefined;
}

export async function checkPin(request: Request, area: PinArea, attempt: string, settings: ReturnType<typeof pinSettings>) {
  const url = process.env.TOOLBOX_SUPABASE_URL;
  const apiKey = process.env.TOOLBOX_SUPABASE_PUBLISHABLE_KEY;
  const rateKey = process.env.PIN_RATE_LIMIT_KEY;
  if (!settings || !url || !apiKey || !rateKey) return { status: 503 as const };

  // Only configure a header that the ingress overwrites with the actual client IP.
  const header = process.env.TOOLBOX_TRUSTED_IP_HEADER;
  const ip = (header ? request.headers.get(header)?.split(",", 1)[0].trim().slice(0, 128) : "") || "shared";
  const identity = createHmac("sha256", settings.secret).update(`${area}-rate:${ip}`).digest("hex");
  try {
    const { data, error } = await createClient(url, apiKey, statelessAuth).rpc("consume_runtime_pin_attempt", {
      p_token: rateKey, p_area: area, p_identity: identity,
    });
    if (error) return { status: 503 as const };
    if (data !== true) return { status: 429 as const };
    if (!pinMatches(attempt, settings.pin)) return { status: 401 as const };
    return { status: 200 as const, token: mintPinSession(area, settings.pin, settings.secret) };
  } catch {
    return { status: 503 as const };
  }
}

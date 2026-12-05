import "server-only";

import { createHmac } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { parseToolboxSnapshot, type ToolboxSnapshot } from "./catalog";
import { isToolboxClaim, mintPinSession, pinMatches, verifyPinSession } from "./session";

export type ToolboxScope = "public" | "shareable";
export type ToolboxMember = { id: string; email: string };

export const PIN_COOKIE = "toolbox_pin";
export const MEMBER_COOKIE = "toolbox_member";

const unpublished: ToolboxSnapshot = { version: "unpublished", items: [] };
const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } };

function cleanUrl(value: string | undefined): string | undefined {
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

export function toolboxOrigin() {
  return cleanUrl(process.env.TOOLBOX_ORIGIN);
}

export function toolboxOAuthIssuer() {
  const url = cleanUrl(process.env.TOOLBOX_SUPABASE_URL);
  return url ? `${url}/auth/v1` : undefined;
}

export function toolboxMcpAudience() {
  const origin = toolboxOrigin();
  return origin ? `${origin}/api/toolbox/mcp` : undefined;
}

function database() {
  const url = cleanUrl(process.env.TOOLBOX_SUPABASE_URL);
  const key = process.env.TOOLBOX_SUPABASE_SERVICE_ROLE_KEY;
  return url && key ? createClient(url, key, options) : undefined;
}

export function toolboxPublicAuth() {
  const url = cleanUrl(process.env.TOOLBOX_SUPABASE_URL);
  const key = process.env.TOOLBOX_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? createClient(url, key, options) : undefined;
}

export async function loadToolboxSnapshot(scope: ToolboxScope): Promise<ToolboxSnapshot> {
  const store = database();
  if (!store) {
    if (scope === "public") return unpublished;
    throw new Error("Toolbox shareable store unavailable");
  }
  const column = scope === "public" ? "public_snapshot" : "shareable_snapshot";
  const { data, error } = await store.from("toolbox_snapshots").select(`snapshot:${column}`).eq("id", 1).maybeSingle();
  if (error) throw new Error("Toolbox snapshot unavailable");
  if (!data) {
    if (scope === "public") return unpublished;
    throw new Error("Toolbox snapshot not published");
  }
  return parseToolboxSnapshot(data.snapshot);
}

function pinSettings() {
  const pin = process.env.TOOLBOX_PIN;
  const secret = process.env.TOOLBOX_SESSION_SECRET;
  return pin && /^\d{4}$/.test(pin) && secret && Buffer.byteLength(secret) >= 32 ? { pin, secret } : undefined;
}

export function requestCookie(request: Request, name: string): string {
  const cookie = request.headers.get("cookie")?.split(";")
    .map((pair) => pair.trim()).find((pair) => pair.startsWith(`${name}=`));
  return cookie?.slice(name.length + 1) ?? "";
}

export function toolboxCookie(maxAge: number) {
  return { path: "/", httpOnly: true, sameSite: "lax" as const,
    secure: toolboxOrigin()?.startsWith("https:") ?? process.env.NODE_ENV === "production", maxAge };
}

export function toolboxResponse(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });
}

export function toolboxSameOrigin(request: Request) {
  const origin = toolboxOrigin() ?? new URL(request.url).origin;
  return request.headers.get("origin") === origin;
}

export function toolboxWebScope(request: Request): ToolboxScope {
  const credentials = pinSettings();
  return credentials && verifyPinSession(requestCookie(request, PIN_COOKIE), credentials.pin, credentials.secret)
    ? "shareable" : "public";
}

export async function unlockToolbox(request: Request, pin: string) {
  const credentials = pinSettings();
  const store = database();
  if (!credentials || !store) return { status: 503 as const };

  // An ingress header is trusted only if the deployment explicitly overwrites it.
  const header = process.env.TOOLBOX_TRUSTED_IP_HEADER;
  const identity = (header ? request.headers.get(header)?.split(",", 1)[0].trim().slice(0, 128) : "") || "shared";
  const key = createHmac("sha256", credentials.secret).update(`toolbox-rate:${identity}`).digest("hex");
  const { data, error } = await store.rpc("toolbox_consume_pin_attempt", { p_key: key });
  if (error) return { status: 503 as const };
  if (data !== true) return { status: 429 as const };
  if (!pinMatches(pin, credentials.pin)) return { status: 401 as const };
  return { status: 200 as const, token: mintPinSession(credentials.pin, credentials.secret) };
}

export async function hasToolboxInvitation(email: string) {
  const store = database();
  if (!store) return false;
  const { data, error } = await store.from("toolbox_ai_members").select("active")
    .eq("email", email.toLowerCase().trim()).eq("active", true).maybeSingle();
  return !error && data?.active === true;
}

async function verifyToolboxToken(token: string, audience?: string): Promise<(ToolboxMember & { expires: number }) | null> {
  const auth = toolboxPublicAuth();
  const store = database();
  const issuer = toolboxOAuthIssuer();
  if (!auth || !store || !issuer || !token || token.length > 12_000 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) return null;
  try {
    const { data, error } = await auth.auth.getClaims(token);
    const claims = data?.claims;
    if (error || !claims || !isToolboxClaim(claims, issuer, audience)) return null;
    const access = await store.rpc("toolbox_has_active_member_session", {
      p_session_id: claims.session_id,
      p_user_id: claims.sub,
      p_email: claims.email.toLowerCase().trim(),
      p_client_id: audience ? claims.client_id : null,
    });
    if (access.error || access.data !== true) return null;
    return { id: claims.sub, email: claims.email, expires: claims.exp };
  } catch {
    return null;
  }
}

export async function verifyToolboxBearer(request: Request): Promise<ToolboxMember | null> {
  const audience = toolboxMcpAudience();
  const token = request.headers.get("authorization")?.match(/^Bearer ([\w.-]+)$/i)?.[1];
  if (!audience || !token) return null;
  return verifyToolboxToken(token, audience);
}

export function verifyToolboxWebToken(token: string) {
  return verifyToolboxToken(token);
}

export type ToolboxConsent = { client: string; callback: string } | { redirect: string };

export async function toolboxConsent(token: string, id: string, action?: "approve" | "deny"): Promise<ToolboxConsent> {
  const issuer = toolboxOAuthIssuer();
  const key = process.env.TOOLBOX_SUPABASE_PUBLISHABLE_KEY;
  if (!issuer || !key || !/^[\w-]{1,160}$/.test(id) || !await verifyToolboxWebToken(token)) {
    throw new Error("Toolbox authorization unavailable");
  }
  const endpoint = `${issuer}/oauth/authorizations/${encodeURIComponent(id)}`;
  const response = await fetch(action ? `${endpoint}/consent` : endpoint, {
    method: action ? "POST" : "GET", cache: "no-store",
    headers: { apikey: key, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: action ? JSON.stringify({ action }) : undefined,
  });
  if (!response.ok) throw new Error("Toolbox authorization unavailable");
  const data = await response.json();
  if (typeof data.redirect_url === "string") {
    const url = new URL(data.redirect_url);
    const loopback = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (!url.username && !url.password && (url.protocol === "https:" || (loopback && url.protocol === "http:"))) {
      return { redirect: url.href };
    }
  }
  if (!action && typeof data.client?.name === "string" && data.client.name.trim() && typeof data.redirect_uri === "string") {
    return { client: data.client.name.slice(0, 100), callback: new URL(data.redirect_uri).origin };
  }
  throw new Error("Toolbox authorization unavailable");
}

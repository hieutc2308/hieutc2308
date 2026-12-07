import "server-only";

import { createClient, type SupabaseClientOptions } from "@supabase/supabase-js";
import { parseToolboxSnapshot, type ToolboxSnapshot } from "./catalog";
import { isToolboxClaim } from "./session";
import { verifyPinSession } from "@/shared/lib/pin-session";
import { appOrigin as toolboxOrigin, checkPin, cleanUrl, pinCookie, pinSettings, requestCookie, statelessAuth } from "@/shared/lib/pin-server";

export { appOrigin as toolboxOrigin, requestCookie, privateJson as toolboxResponse } from "@/shared/lib/pin-server";

export type ToolboxScope = "public" | "shareable";
export type ToolboxMember = { id: string; email: string };

export const PIN_COOKIE = "toolbox_pin";
export const MEMBER_COOKIE = "toolbox_member";

const unpublished: ToolboxSnapshot = { version: "unpublished", items: [] };

export function toolboxOAuthIssuer() {
  const url = cleanUrl(process.env.TOOLBOX_SUPABASE_URL);
  return url ? `${url}/auth/v1` : undefined;
}

export function toolboxMcpAudience() {
  const origin = toolboxOrigin();
  return origin ? `${origin}/api/toolbox/mcp` : undefined;
}

export function toolboxPublicAuth(options?: SupabaseClientOptions<"public">["auth"]) {
  const url = cleanUrl(process.env.TOOLBOX_SUPABASE_URL);
  const key = process.env.TOOLBOX_SUPABASE_PUBLISHABLE_KEY;
  return url && key ? createClient(url, key, { auth: { ...statelessAuth.auth, ...options } }) : undefined;
}

export async function loadToolboxSnapshot(scope: ToolboxScope): Promise<ToolboxSnapshot> {
  const store = toolboxPublicAuth();
  const key = scope === "shareable" ? process.env.TOOLBOX_RUNTIME_KEY : null;
  if (!store || (scope === "shareable" && !key)) {
    if (scope === "public") return unpublished;
    throw new Error("Toolbox shareable store unavailable");
  }
  const { data, error } = await store.rpc("toolbox_read_snapshot", { p_scope: scope, p_token: key });
  if (error) throw new Error("Toolbox snapshot unavailable");
  if (!data) {
    if (scope === "public") return unpublished;
    throw new Error("Toolbox snapshot not published");
  }
  return parseToolboxSnapshot(data);
}

function toolboxPinSettings() {
  return pinSettings(process.env.TOOLBOX_PIN, process.env.TOOLBOX_SESSION_SECRET);
}

export function toolboxCookie(maxAge: number, path = "/") {
  return pinCookie(path, maxAge, toolboxOrigin());
}

export function toolboxSameOrigin(request: Request) {
  const origin = toolboxOrigin() ?? new URL(request.url).origin;
  return request.headers.get("origin") === origin;
}

export function toolboxWebScope(request: Request): ToolboxScope {
  const credentials = toolboxPinSettings();
  return credentials && verifyPinSession("toolbox", requestCookie(request, PIN_COOKIE), credentials.pin, credentials.secret)
    ? "shareable" : "public";
}

export function unlockToolbox(request: Request, pin: string) {
  return checkPin(request, "toolbox", pin, toolboxPinSettings());
}

export async function hasToolboxInvitation(email: string) {
  const store = toolboxPublicAuth();
  const key = process.env.TOOLBOX_RUNTIME_KEY;
  if (!store || !key) return false;
  const { data, error } = await store.rpc("toolbox_check_invitation", { p_email: email, p_token: key });
  return !error && data === true;
}

async function verifyToolboxToken(token: string, audience?: string): Promise<(ToolboxMember & { expires: number }) | null> {
  const auth = toolboxPublicAuth();
  const key = process.env.TOOLBOX_RUNTIME_KEY;
  const issuer = toolboxOAuthIssuer();
  if (!auth || !key || !issuer || !token || token.length > 12_000 || !/^[\w-]+\.[\w-]+\.[\w-]+$/.test(token)) return null;
  try {
    const { data, error } = await auth.auth.getClaims(token);
    const claims = data?.claims;
    if (error || !claims || !isToolboxClaim(claims, issuer, audience)) return null;
    const access = await auth.rpc("toolbox_check_member_session", {
      p_token: key,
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

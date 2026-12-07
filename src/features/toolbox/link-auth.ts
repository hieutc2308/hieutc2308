import "server-only";

import { randomBytes } from "node:crypto";
import { toolboxPublicAuth } from "./server";

export const LINK_COOKIE = "toolbox_link";
export const LINK_CALLBACK = "/api/toolbox/auth/callback";

const storageKey = "toolbox-link";
const verifierKey = `${storageKey}-code-verifier`;

export function authorizationId(value: unknown) {
  return typeof value === "string" && /^[\w-]{1,160}$/.test(value) ? value : undefined;
}

export function toolboxLinkAuth(initialVerifier: string | null = null) {
  let verifier = initialVerifier;
  const client = toolboxPublicAuth({
    flowType: "pkce",
    persistSession: true,
    storageKey,
    storage: {
      getItem: (key) => key === verifierKey ? verifier : null,
      setItem: (key, value) => { if (key === verifierKey) verifier = value; },
      removeItem: (key) => { if (key === verifierKey) verifier = null; },
    },
  });
  return { client, getVerifier: () => verifier };
}

export function encodeLinkState(verifier: string | null, id?: string) {
  const state = { verifier: verifier ?? JSON.stringify(randomBytes(56).toString("hex")), id };
  return Buffer.from(JSON.stringify(state)).toString("base64url");
}

export function decodeLinkState(value: string) {
  if (!value || value.length > 1024) return null;
  try {
    const { verifier, id } = JSON.parse(Buffer.from(value, "base64url").toString());
    if (typeof verifier !== "string" || !/^"[A-Za-z0-9._~-]{43,128}"$/.test(verifier)) return null;
    return { verifier, id: authorizationId(id) };
  } catch {
    return null;
  }
}

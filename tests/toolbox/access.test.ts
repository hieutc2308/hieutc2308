import assert from "node:assert/strict";
import test from "node:test";
import { isToolboxClaim } from "../../src/features/toolbox/session";
import { mintPinSession, verifyPinSession } from "../../src/shared/lib/pin-session";

const pin = "0123";
const key = "server-only-session-secret-at-least-32-chars";
const issuer = "https://dedicated.supabase.co/auth/v1";
const audience = "https://portfolio.example/api/toolbox/mcp";
const now = 1_800_000_000;

test("a PIN session fails for a rotated PIN, bad signature, or expired timestamp", () => {
  const token = mintPinSession("toolbox", pin, key, now);
  assert.equal(verifyPinSession("toolbox", token, pin, key, now + 10), true);
  assert.equal(verifyPinSession("places", token, pin, key, now + 10), false);
  assert.equal(verifyPinSession("toolbox", token, "3210", key, now + 10), false);
  assert.equal(verifyPinSession("toolbox", `${token}a`, pin, key, now + 10), false);
  assert.equal(verifyPinSession("toolbox", token, pin, key, now + 4 * 60 * 60), false);
});

test("an OAuth resource token must have the exact audience and only the read grant", () => {
  const claims = {
    sub: "test-user",
    session_id: "90000000-0000-4000-8000-000000000001",
    email: "invitee@example.test",
    exp: now + 60,
    iss: issuer,
    role: "authenticated",
    aud: audience,
    client_id: "approved-oauth-client",
    toolbox_scope: "catalog:read",
  };
  assert.equal(isToolboxClaim(claims, issuer, audience, now), true);
  assert.equal(isToolboxClaim({ ...claims, aud: "authenticated" }, issuer, audience, now), false);
  assert.equal(isToolboxClaim({ ...claims, client_id: undefined }, issuer, audience, now), false);
  assert.equal(isToolboxClaim({ ...claims, session_id: undefined }, issuer, audience, now), false);
  assert.equal(isToolboxClaim({ ...claims, toolbox_scope: "catalog:write" }, issuer, audience, now), false);
  assert.equal(isToolboxClaim({ ...claims, exp: now }, issuer, audience, now), false);
  assert.equal(isToolboxClaim({ ...claims, iss: "https://unrelated.example/auth/v1" }, issuer, audience, now), false);
});

test("a website token cannot substitute for an MCP grant, and vice versa", () => {
  const claims = {
    sub: "test-user",
    session_id: "90000000-0000-4000-8000-000000000001",
    email: "invitee@example.test",
    exp: now + 60,
    iss: issuer,
    role: "authenticated",
    aud: "authenticated",
  };
  assert.equal(isToolboxClaim(claims, issuer, undefined, now), true);
  assert.equal(isToolboxClaim(claims, issuer, audience, now), false);
  assert.equal(isToolboxClaim({ ...claims, client_id: "oauth-client" }, issuer, undefined, now), false);
});

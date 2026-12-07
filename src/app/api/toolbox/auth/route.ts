import { authorizationId, encodeLinkState, LINK_CALLBACK, LINK_COOKIE, toolboxLinkAuth } from "@/features/toolbox/link-auth";
import { requestOrigin } from "@/shared/lib/pin-server";
import {
  hasToolboxInvitation, MEMBER_COOKIE, requestCookie, toolboxConsent, toolboxCookie, toolboxPublicAuth,
  toolboxResponse, toolboxSameOrigin, verifyToolboxWebToken,
} from "@/features/toolbox/server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!toolboxSameOrigin(request)) return toolboxResponse({ error: "Request origin is not allowed" }, 403);
  const input = await request.json().catch(() => null);
  const action = input?.action;

  if (action === "sign-out") {
    const response = toolboxResponse({ ok: true });
    response.cookies.set(MEMBER_COOKIE, "", toolboxCookie(0));
    return response;
  }

  if ((action === "approve" || action === "deny") && typeof input.id === "string") {
    const result = await toolboxConsent(requestCookie(request, MEMBER_COOKIE), input.id, action).catch(() => null);
    return result && "redirect" in result
      ? toolboxResponse({ redirect: result.redirect })
      : toolboxResponse({ error: "This authorization could not be completed. Reconnect from your AI client." }, 403);
  }

  const email = typeof input?.email === "string" ? input.email.trim().toLowerCase() : "";
  if (email.length > 254 || !/^\S+@[^@\s]+\.\S+$/.test(email) || (action !== "send-link" && action !== "send-code" && action !== "verify-code")) {
    return toolboxResponse({ error: "Enter a valid email address" }, 400);
  }
  if (action === "send-link") {
    const { client, getVerifier } = toolboxLinkAuth();
    if (!client) return toolboxResponse({ error: "Toolbox invitations are not configured" }, 503);

    let verifier = null;
    try {
      if (await hasToolboxInvitation(email)) {
        const { error } = await client.auth.signInWithOtp({
          email,
          options: { shouldCreateUser: false, emailRedirectTo: new URL(LINK_CALLBACK, requestOrigin(request)).href },
        });
        if (!error) verifier = getVerifier();
      }
    } catch {
      // Keep the same response for both invited and uninvited addresses.
    }
    const response = toolboxResponse({ ok: true });
    response.cookies.set(LINK_COOKIE, encodeLinkState(verifier, authorizationId(input.id)), toolboxCookie(900, LINK_CALLBACK));
    return response;
  }

  const auth = toolboxPublicAuth();
  if (!auth) return toolboxResponse({ error: "Toolbox invitations are not configured" }, 503);

  try {
    if (action === "send-code") {
      if (await hasToolboxInvitation(email)) {
        await auth.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      }
      return toolboxResponse({ ok: true });
    }

    const code = typeof input?.code === "string" ? input.code.trim() : "";
    if (!/^\d{6,8}$/.test(code) || !await hasToolboxInvitation(email)) {
      return toolboxResponse({ error: "Invalid or expired code" }, 401);
    }
    const { data, error } = await auth.auth.verifyOtp({ email, token: code, type: "email" });
    const token = data.session?.access_token;
    const member = !error && token ? await verifyToolboxWebToken(token) : null;
    if (!token || !member) return toolboxResponse({ error: "Invalid or expired code" }, 401);

    const response = toolboxResponse({ ok: true });
    response.cookies.set(MEMBER_COOKIE, token, toolboxCookie(Math.min(member.expires - Math.floor(Date.now() / 1000), 3600)));
    return response;
  } catch {
    return toolboxResponse({ error: "Toolbox sign-in is temporarily unavailable" }, 503);
  }
}

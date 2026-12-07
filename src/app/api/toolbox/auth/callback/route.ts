import { NextResponse } from "next/server";
import { decodeLinkState, LINK_CALLBACK, LINK_COOKIE, toolboxLinkAuth } from "@/features/toolbox/link-auth";
import { MEMBER_COOKIE, requestCookie, toolboxCookie, verifyToolboxWebToken } from "@/features/toolbox/server";
import { privateHeaders, requestOrigin } from "@/shared/lib/pin-server";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const state = decodeLinkState(requestCookie(request, LINK_COOKIE));
  const code = new URL(request.url).searchParams.get("code");
  const destination = new URL("/toolbox/connect", requestOrigin(request));
  if (state?.id) destination.searchParams.set("authorization_id", state.id);

  let session: { token: string; expires: number } | undefined;
  if (state && code && /^[\w-]{1,256}$/.test(code)) {
    try {
      const { client } = toolboxLinkAuth(state.verifier);
      const result = await client?.auth.exchangeCodeForSession(code);
      const token = result?.data.session?.access_token;
      const member = !result?.error && token ? await verifyToolboxWebToken(token) : null;
      if (member && token) session = { token, expires: member.expires };
    } catch {
      // A failed exchange follows the expired-link flow.
    }
  }
  if (!session) destination.searchParams.set("sign_in_error", "1");

  const response = NextResponse.redirect(destination, {
    status: 303,
    headers: { ...privateHeaders, "Referrer-Policy": "no-referrer" },
  });
  if (session) {
    const maxAge = Math.min(session.expires - Math.floor(Date.now() / 1000), 3600);
    response.cookies.set(MEMBER_COOKIE, session.token, toolboxCookie(maxAge));
  }
  response.cookies.set(LINK_COOKIE, "", toolboxCookie(0, LINK_CALLBACK));
  return response;
}

import { PIN_COOKIE, toolboxCookie, toolboxResponse, toolboxSameOrigin, unlockToolbox } from "@/features/toolbox/server";
import { PIN_SESSION_SECONDS } from "@/shared/lib/pin-session";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!toolboxSameOrigin(request)) return toolboxResponse({ error: "Request origin is not allowed" }, 403);
  const input = await request.json().catch(() => null);
  if (typeof input?.pin !== "string" || !/^\d{4}$/.test(input.pin)) {
    return toolboxResponse({ error: "Enter a four-digit PIN" }, 400);
  }

  const result = await unlockToolbox(request, input.pin).catch(() => ({ status: 503 as const }));
  if (result.status === 200) {
    const response = toolboxResponse({ access: "shareable" });
    response.cookies.set(PIN_COOKIE, result.token, toolboxCookie(PIN_SESSION_SECONDS, "/api/toolbox"));
    return response;
  }
  if (result.status === 429) return toolboxResponse({ error: "Too many attempts. Try again in a few minutes." }, 429);
  if (result.status === 401) return toolboxResponse({ error: "Incorrect PIN" }, 401);
  return toolboxResponse({ error: "Shared Toolbox access is temporarily unavailable" }, 503);
}

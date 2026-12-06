import { PIN_COOKIE, toolboxCookie, toolboxResponse, toolboxSameOrigin } from "@/features/toolbox/server";

export async function POST(request: Request) {
  if (!toolboxSameOrigin(request)) return toolboxResponse({ error: "Request origin is not allowed" }, 403);
  const response = toolboxResponse({ access: "public" });
  response.cookies.set(PIN_COOKIE, "", toolboxCookie(0, "/api/toolbox"));
  return response;
}

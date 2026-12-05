import { createToolboxMcpHandler } from "@/features/toolbox/mcp";
import { loadToolboxSnapshot, toolboxOAuthIssuer, toolboxOrigin, verifyToolboxBearer } from "@/features/toolbox/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const origin = toolboxOrigin();
  const issuer = toolboxOAuthIssuer();
  if (!origin || !issuer) return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });

  return createToolboxMcpHandler({
    endpoint: new URL("/api/toolbox/mcp", origin),
    authenticate: async (request) => Boolean(await verifyToolboxBearer(request)),
    loadSnapshot: () => loadToolboxSnapshot("shareable"),
  })(request);
}

export function GET() {
  return new Response(null, { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } });
}

export const DELETE = GET;

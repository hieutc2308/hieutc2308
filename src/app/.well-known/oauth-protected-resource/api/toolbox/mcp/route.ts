import { toolboxResourceMetadata } from "@/features/toolbox/mcp";
import { toolboxOAuthIssuer, toolboxOrigin } from "@/features/toolbox/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export function GET() {
  const origin = toolboxOrigin();
  const issuer = toolboxOAuthIssuer();
  const headers = { "Cache-Control": "no-store" };
  if (!origin || !issuer) return new Response(null, { status: 503, headers });
  return Response.json(toolboxResourceMetadata(new URL("/api/toolbox/mcp", origin), issuer), { headers });
}

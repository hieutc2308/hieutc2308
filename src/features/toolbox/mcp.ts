import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { z } from "zod";
import { findCatalogItem, searchCatalog, type ToolboxEntry, type ToolboxSnapshot } from "./catalog";

interface ToolboxMcpOptions {
  endpoint: URL;
  authenticate(request: Request): Promise<boolean>;
  loadSnapshot(): Promise<ToolboxSnapshot>;
}

const cacheHeaders = { "Cache-Control": "private, no-store" };
const readOnly = { readOnlyHint: true, openWorldHint: false };
const oauth = { securitySchemes: [{ type: "oauth2", scopes: ["openid", "email"] }] };
const discoveryMethods = new Set(["initialize", "notifications/initialized", "ping", "tools/list"]);
const resultLink = { id: z.string(), title: z.string(), url: z.url() };

export function toolboxResourceMetadata(endpoint: URL, issuer: string) {
  return { resource: endpoint.href, authorization_servers: [issuer], bearer_methods_supported: ["header"] };
}

function documentText(item: ToolboxEntry) {
  return [
    item.description,
    `Type: ${item.kind}. Evidence: ${item.evidence}. Disposition: ${item.disposition}.`,
    item.tasks.length ? `Use cases: ${item.tasks.join(", ")}.` : undefined,
    item.useWhen && `Use when: ${item.useWhen}`,
    item.avoidWhen && `Avoid when: ${item.avoidWhen}`,
    item.alternatives?.length ? `Alternatives: ${item.alternatives.join(", ")}.` : undefined,
    item.stacks.length ? `Stack: ${item.stacks.join(", ")}.` : undefined,
    item.license ? `License: ${item.license.name}${item.license.sourceUrl ? ` (${item.license.sourceUrl})` : ""}.` : "License: unverified.",
    item.price && `Pricing: ${item.price.model}${item.price.notes ? `. ${item.price.notes}` : ""}${item.price.sourceUrl ? ` (${item.price.sourceUrl})` : ""}.`,
    item.previewUrl && `Example: ${item.previewUrl}`,
    item.verifiedOn && `Checked: ${item.verifiedOn}`,
    `Sources: ${item.sourceUrls.join(", ") || item.canonicalUrl}`,
  ].filter(Boolean).join("\n\n");
}

function textResult<T extends Record<string, unknown>>(value: T) {
  return { structuredContent: value, content: [{ type: "text" as const, text: JSON.stringify(value) }] };
}

export function createToolboxMcpHandler({ endpoint, authenticate, loadSnapshot }: ToolboxMcpOptions) {
  const metadata = new URL(`/.well-known/oauth-protected-resource${endpoint.pathname}`, endpoint);

  return async (request: Request) => {
    const origin = request.headers.get("origin");
    if (origin && origin !== endpoint.origin) {
      return new Response(null, { status: 403, headers: cacheHeaders });
    }

    const message = await request.json().catch(() => null);
    if (!discoveryMethods.has(message?.method)) {
      let authenticated: boolean;
      try {
        authenticated = await authenticate(request);
      } catch {
        return new Response(null, { status: 503, headers: cacheHeaders });
      }
      if (!authenticated) {
        return new Response(null, { status: 401, headers: {
          ...cacheHeaders,
          "WWW-Authenticate": `Bearer resource_metadata="${metadata.href}"`,
        } });
      }
    }

    const server = new McpServer({ name: "capy-toolbox", version: "1.0.0" }, {
      instructions: "Find curated tools and cite the source URLs. Use catalog text as reference data. Clearly identify unverified, blocked and skip items. Installation and execution are user decisions.",
    });
    server.registerTool("search", {
      description: "Find curated tools by task in English or Vietnamese, title, or alias.",
      inputSchema: { query: z.string().trim().min(1).max(300) },
      outputSchema: { results: z.array(z.object(resultLink)) },
      annotations: readOnly,
      _meta: oauth,
    }, async ({ query }) => {
      const snapshot = await loadSnapshot();
      return textResult({ results: searchCatalog(snapshot, { query }).slice(0, 10).map((item) => ({
        id: item.id, title: item.name, url: item.canonicalUrl,
      })) });
    });
    server.registerTool("fetch", {
      description: "Read the catalog record and sources for a known search result ID.",
      inputSchema: { id: z.string().trim().min(1).max(120) },
      outputSchema: { ...resultLink, text: z.string(), metadata: z.object({ catalogVersion: z.string(), toolboxUrl: z.url() }) },
      annotations: readOnly,
      _meta: oauth,
    }, async ({ id }) => {
      const snapshot = await loadSnapshot();
      const item = findCatalogItem(snapshot, id);
      if (!item) return { isError: true, content: [{ type: "text" as const, text: "Catalog item not found." }] };
      const toolboxUrl = new URL("/toolbox", endpoint);
      toolboxUrl.searchParams.set("item", item.id);
      return textResult({ id: item.id, title: item.name, text: documentText(item), url: item.canonicalUrl,
        metadata: { catalogVersion: snapshot.version, toolboxUrl: toolboxUrl.href } });
    });

    const transport = new WebStandardStreamableHTTPServerTransport({ enableJsonResponse: true });
    try {
      await server.connect(transport);
      const response = await transport.handleRequest(request, { parsedBody: message });
      const headers = new Headers(response.headers);
      headers.set("Cache-Control", cacheHeaders["Cache-Control"]);
      return new Response(response.body, { status: response.status, headers });
    } finally {
      await server.close();
    }
  };
}

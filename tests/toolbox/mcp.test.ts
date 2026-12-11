import assert from "node:assert/strict";
import test from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import type { ToolboxSnapshot } from "../../src/features/toolbox/catalog";
import { createToolboxMcpHandler, toolboxResourceMetadata } from "../../src/features/toolbox/mcp";

const endpoint = new URL("https://portfolio.example/api/toolbox/mcp");
const issuer = "https://toolbox.example/auth/v1";
const snapshot: ToolboxSnapshot = {
  version: "catalog-test",
  items: [{
    id: "demo-dialog",
    name: "Demo Dialog",
    description: "Bàn phím và quản lý focus cho dialog.",
    kind: "reference",
    section: "frontend",
    aliases: ["Keyboard overlay"],
    tasks: ["hộp thoại"],
    stacks: ["React"],
    canonicalUrl: "https://example.org/dialog",
    sourceUrls: ["https://example.org/dialog"],
    evidence: "source",
    disposition: "reference",
  }],
};

test("MCP authenticates before loading the shareable catalog", async () => {
  let reads = 0;
  const handler = createToolboxMcpHandler({ endpoint, authenticate: async () => false,
    loadSnapshot: async () => { reads += 1; return snapshot; } });

  const client = new Client({ name: "toolbox-guest-test", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(endpoint, {
    fetch: async (input, init) => handler(new Request(input, init)),
  });
  await client.connect(transport);
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((tool) => tool.name), ["search", "fetch"]);
  for (const tool of tools) {
    assert.deepEqual(tool._meta?.securitySchemes, [{ type: "oauth2", scopes: ["openid", "email"] }]);
  }
  for (const [name, args] of [["search", { query: "dialog" }], ["fetch", { id: "demo-dialog" }]] as const) {
    await assert.rejects(client.callTool({ name, arguments: args }), { code: 401 });
  }
  await client.close();

  const response = await handler(new Request(endpoint, { method: "POST" }));
  assert.equal(response.status, 401);
  assert.equal(response.headers.get("www-authenticate"),
    'Bearer resource_metadata="https://portfolio.example/.well-known/oauth-protected-resource/api/toolbox/mcp"');
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  assert.equal(reads, 0);
  assert.deepEqual(toolboxResourceMetadata(endpoint, issuer), {
    resource: endpoint.href,
    authorization_servers: [issuer],
    bearer_methods_supported: ["header"],
  });
});

test("an MCP client can search and fetch sources through the published tool schemas", async (t) => {
  let active = true;
  const handler = createToolboxMcpHandler({ endpoint, authenticate: async (request) =>
    active && request.headers.get("authorization") === "Bearer local-member", loadSnapshot: async () => snapshot });
  const client = new Client({ name: "toolbox-test", version: "1.0.0" });
  const transport = new StreamableHTTPClientTransport(endpoint, {
    fetch: async (input, init) => handler(new Request(input, init)),
    requestInit: { headers: { authorization: "Bearer local-member" } },
  });
  t.after(() => client.close());
  await client.connect(transport);

  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((tool) => tool.name), ["search", "fetch"]);
  assert.ok(tools.every((tool) => tool.annotations?.readOnlyHint));

  const result = await client.callTool({ name: "search", arguments: { query: "keyboard overlay" } });
  assert.deepEqual(result.structuredContent, {
    results: [{ id: "demo-dialog", title: "Demo Dialog", url: "https://example.org/dialog" }],
  });
  const detail = await client.callTool({ name: "fetch", arguments: { id: "demo-dialog" } });
  const content = detail.structuredContent;
  assert.ok(typeof content === "object" && content !== null);
  assert.ok("url" in content && "text" in content && "metadata" in content);
  assert.equal(content.url, "https://example.org/dialog");
  assert.match(String(content.text), /quản lý focus/);
  assert.deepEqual(content.metadata, {
    catalogVersion: "catalog-test", toolboxUrl: "https://portfolio.example/toolbox?item=demo-dialog",
  });

  active = false;
  await assert.rejects(client.callTool({ name: "fetch", arguments: { id: "demo-dialog" } }), { code: 401 });
});

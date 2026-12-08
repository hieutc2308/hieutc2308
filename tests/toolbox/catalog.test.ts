import assert from "node:assert/strict";
import { test } from "node:test";
import {
  findCatalogItem,
  parseToolboxSnapshot,
  searchCatalog,
} from "../../src/features/toolbox/catalog";
import { readToolboxInventory, readNotionEntries, publishSnapshots, writeSnapshots } from "../../scripts/toolbox-data";

const palette = {
  id: "A01",
  name: "Nudge BI",
  kind: "reference",
  section: "other",
  description: "Chọn màu cho biểu đồ và dashboard",
  evidence: "source",
  disposition: "reference",
  canonicalUrl: "https://example.org/palette",
  sourceUrls: ["https://example.org/palette"],
  aliases: ["B01"],
  tasks: ["Dashboard palette", "Biểu đồ"],
  stacks: ["Power BI"],
};

const blocked = {
  ...palette,
  id: "A02",
  aliases: ["B02"],
  name: "Private Palette",
  canonicalUrl: "https://example.org/blocked",
  sourceUrls: ["https://example.org/blocked"],
  disposition: "blocked",
};

test("search supports Vietnamese without accents, English tasks and canonical alias lookup", () => {
  const snapshot = parseToolboxSnapshot({ version: "abc", items: [palette, blocked] });
  assert.deepEqual(searchCatalog(snapshot, { query: "bieu do", stack: "power bi" }).map((item) => item.id), ["A01"]);
  assert.deepEqual(searchCatalog(snapshot, { query: "Tìm màu cho biểu đồ" }).map((item) => item.id), ["A01"]);
  assert.deepEqual(searchCatalog(snapshot, { query: "palette for a dashboard" }).map((item) => item.id), ["A01"]);
  assert.deepEqual(searchCatalog(snapshot, { query: "dashboard palette" }).map((item) => item.id), ["A01"]);
  assert.deepEqual(searchCatalog(snapshot, { query: "B02" }).map((item) => item.id), ["A02"]);
  assert.equal(findCatalogItem(snapshot, "b01")?.id, "A01");
  assert.equal(findCatalogItem(snapshot, "https://example.org/blocked")?.id, "A02");
});

test("a brief containing several tasks can find complementary sources", () => {
  const motion = { ...palette, id: "A10", aliases: [], name: "Motion Samples", kind: "motion",
    canonicalUrl: "https://example.org/motion", sourceUrls: ["https://example.org/motion"],
    description: "Motion for mobile", tasks: ["Hero motion", "Reduced motion", "Mobile"], stacks: ["Next.js"] };
  const typography = { ...palette, id: "D01", aliases: [], name: "Typography Guide",
    canonicalUrl: "https://example.org/type", sourceUrls: ["https://example.org/type"],
    description: "Typography and layout", tasks: ["Typography", "Hero"], stacks: ["Next.js"] };
  const snapshot = parseToolboxSnapshot({ version: "abc", items: [typography, motion, blocked] });

  assert.deepEqual(searchCatalog(snapshot, { query: "Làm hero Next.js có motion nhẹ, typography rõ, ưu tiên mobile" })
    .map(({ id }) => id), ["A10", "D01"]);
});

test("snapshot validation strips private fields and rejects conflicting aliases or unsafe URLs", () => {
  const snapshot = parseToolboxSnapshot({
    version: "abc",
    adminNotes: "private snapshot",
    items: [{
      ...palette,
      adminNotes: "private item",
      price: {
        model: "free",
        sourceUrl: "https://example.org/pricing",
        verifiedOn: "2026-12-05",
        adminNotes: "private price",
      },
    }],
  });
  assert.doesNotMatch(JSON.stringify(snapshot), /private/);
  assert.throws(() => parseToolboxSnapshot({
    version: "abc",
    items: [palette, { ...blocked, aliases: ["b01"] }],
  }), /B01/i);
  assert.throws(() => parseToolboxSnapshot({
    version: "abc",
    items: [{ ...palette, previewUrl: "javascript:alert(1)" }],
  }), /https?:|URL/i);
});

test("known prices, licenses and repository figures require their own source and check date", () => {
  for (const [field, value] of [
    ["price", { model: "free" }],
    ["license", { name: "MIT" }],
    ["repoStats", { stars: 3 }],
  ] as const) {
    assert.throws(() => parseToolboxSnapshot({
      version: "abc",
      items: [{ ...palette, [field]: value }],
    }), /source and check date/i);
  }
});

test("the seed retains canonical source and receipt URLs for aliases in the plan", () => {
  const markdown = `### Data/BI, research và đời sống
| [B05 Agent](https://github.com/Test/agent) | Tìm nguồn | Blocked. [Canonical](https://github.com/Test/Agent) |

### Ánh xạ 6 lượt trùng
| [C04 Agent](https://github.com/Test/Agent) | B05 | Khác chữ hoa thường |
`;
  const seed = readToolboxInventory(markdown, { items: 1, aliases: 1 });
  assert.deepEqual(seed.items[0].aliases, ["C04"]);
  assert.deepEqual(seed.items[0].sourceUrls, ["https://github.com/Test/agent", "https://github.com/Test/Agent"]);
  assert.equal(seed.items[0].canonicalUrl, "https://github.com/Test/Agent");
  assert.equal(seed.sources[1].canonicalId, "B05");
});

test("only explicit separate approvals produce an atomic public and shareable snapshot", () => {
  const draft = {
    ...palette,
    privateNotes: "private note",
    approvedShareable: true,
    approvedPublic: false,
  };
  assert.throws(() => publishSnapshots([{ ...draft, approvedPublic: true, approvedShareable: false }]), /approval/i);
  const published = publishSnapshots([draft]);
  assert.equal(published.publicSnapshot.items.length, 0);
  assert.equal(published.shareableSnapshot.items.length, 1);
  const editedDraft = { ...draft, description: "Changed only in the shared catalog" };
  const edited = publishSnapshots([editedDraft]);
  assert.equal(published.publicSnapshot.version, edited.publicSnapshot.version);
  assert.notEqual(published.shareableSnapshot.version, edited.shareableSnapshot.version);
  assert.doesNotMatch(JSON.stringify(published), /private note|approvedShareable/);
});

test("Notion pagination fails closed and both projections are written in one request", async () => {
  const observed: string[] = [];
  const notionFetch: typeof fetch = async (_url, init) => {
    const body = JSON.parse(String(init?.body)) as { start_cursor?: string };
    observed.push(body.start_cursor ?? "first");
    return body.start_cursor
      ? Response.json({ results: ["owner-only page"], has_more: false, next_cursor: null })
      : Response.json({ results: ["a shareable page"], has_more: true, next_cursor: "second" });
  };
  assert.deepEqual(await readNotionEntries("notion-key", "database", notionFetch), ["a shareable page", "owner-only page"]);
  assert.deepEqual(observed, ["first", "second"]);
  await assert.rejects(readNotionEntries("notion-key", "database", async () => Response.json({ results: [], has_more: true })), /pagination/i);

  const snapshots = publishSnapshots([{ ...palette, approvedShareable: true, approvedPublic: true }]);
  const expected = "9e361d03-5352-4c9e-8d0d-0424d154261a";
  let writes = 0;
  const supabaseFetch: typeof fetch = async (_url, init) => {
    writes++;
    assert.deepEqual(JSON.parse(String(init?.body)), {
      p_expected_publish_id: expected,
      p_public_snapshot: snapshots.publicSnapshot,
      p_shareable_snapshot: snapshots.shareableSnapshot,
    });
    return Response.json(true);
  };
  await writeSnapshots("https://test.supabase.co", "test-key", snapshots, expected, supabaseFetch);
  assert.equal(writes, 1);
  await assert.rejects(writeSnapshots("https://test.supabase.co", "test-key", snapshots, expected,
    async () => Response.json(false)), /published while this run/i);
  await assert.rejects(writeSnapshots("https://test.supabase.co", "test-key", snapshots, expected,
    async () => new Response("database unavailable", { status: 503 })), /503/);
});

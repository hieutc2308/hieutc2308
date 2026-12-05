import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { parseToolboxSnapshot, type ToolboxEntry, type ToolboxSnapshot } from "../src/features/toolbox/catalog";

export { readToolboxInventory } from "./toolbox-inventory";

export type ToolboxDraft = ToolboxEntry & {
  approvedShareable: boolean;
  approvedPublic: boolean;
};

export type ToolboxPublication = {
  publicSnapshot: ToolboxSnapshot;
  shareableSnapshot: ToolboxSnapshot;
};

const notionFields = [
  "Name", "Toolbox ID", "Kind", "Section", "Description", "Evidence", "Disposition",
  "Canonical URL", "Source URLs", "Aliases", "Tasks", "Stacks", "Use when", "Avoid when",
  "Alternatives", "Preview URL", "Price model", "Price notes", "Price source", "Price checked",
  "License", "License source", "License checked", "Checked on", "Repo stats",
  "Approved shareable", "Approved public",
] as const;

export async function readNotionEntries(token: string, sourceId: string, fetcher = fetch) {
  const endpoint = new URL(`https://api.notion.com/v1/data_sources/${encodeURIComponent(sourceId)}/query`);
  for (const field of notionFields) endpoint.searchParams.append("filter_properties", field);

  const entries: unknown[] = [];
  const visited = new Set<string>();
  let cursor: string | undefined;
  do {
    const response = await fetcher(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Notion-Version": "2026-12-01",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ page_size: 100, start_cursor: cursor, result_type: "page" }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) throw new Error(`Notion query failed (HTTP ${response.status})`);
    const page = await response.json();
    if (!page || !Array.isArray(page.results) || typeof page.has_more !== "boolean") {
      throw new Error("Invalid Notion query response");
    }
    entries.push(...page.results);
    cursor = undefined;

    if (page.has_more) {
      const next: unknown = page.next_cursor;
      if (typeof next !== "string" || !next || visited.has(next)) {
        throw new Error("Invalid Notion cursor pagination");
      }
      cursor = next;
      visited.add(next);
    }
  } while (cursor);

  return entries;
}

type NotionProperty = {
  title?: Array<{ plain_text?: string; text?: { content?: string } }>;
  rich_text?: Array<{ plain_text?: string; text?: { content?: string } }>;
  select?: { name?: string } | null;
  status?: { name?: string } | null;
  multi_select?: Array<{ name: string }>;
  url?: string | null;
  date?: { start?: string } | null;
  checkbox?: boolean;
};

function propertyText(property?: NotionProperty) {
  const fragments = property?.title ?? property?.rich_text;
  return fragments?.map(({ plain_text, text }) => plain_text ?? text?.content ?? "").join("").trim()
    || property?.select?.name || property?.status?.name || property?.url || property?.date?.start || undefined;
}

export function decodeNotionEntry(page: unknown) {
  if (!page || typeof page !== "object" || !("properties" in page) || !page.properties ||
    typeof page.properties !== "object") {
    throw new Error("Notion query returned an invalid page");
  }

  const properties = page.properties as Record<string, NotionProperty | undefined>;
  const text = (name: string) => propertyText(properties[name]);
  const list = (name: string) =>
    properties[name]?.multi_select?.map(({ name }) => name) ??
    (text(name)?.split(/\r?\n/).map((value) => value.trim()).filter(Boolean) ?? []);
  const checked = (name: string) => {
    const value = properties[name]?.checkbox;
    if (typeof value !== "boolean") throw new Error(`Notion property ${name} must be a checkbox`);
    return value;
  };
  const priceModel = text("Price model");
  const license = text("License");
  const repoStats = text("Repo stats");

  return {
    id: text("Toolbox ID"),
    name: text("Name"),
    kind: text("Kind"),
    section: text("Section"),
    description: text("Description"),
    evidence: text("Evidence"),
    disposition: text("Disposition"),
    canonicalUrl: text("Canonical URL"),
    sourceUrls: list("Source URLs"),
    aliases: list("Aliases"),
    tasks: list("Tasks"),
    stacks: list("Stacks"),
    useWhen: text("Use when"),
    avoidWhen: text("Avoid when"),
    previewUrl: text("Preview URL"),
    alternatives: list("Alternatives"),
    price: priceModel ? {
      model: priceModel,
      notes: text("Price notes"),
      sourceUrl: text("Price source"),
      verifiedOn: text("Price checked"),
    } : undefined,
    license: license ? {
      name: license,
      sourceUrl: text("License source"),
      verifiedOn: text("License checked"),
    } : undefined,
    verifiedOn: text("Checked on"),
    repoStats: repoStats ? JSON.parse(repoStats) as unknown : undefined,
    approvedShareable: checked("Approved shareable"),
    approvedPublic: checked("Approved public"),
  };
}

export function publishSnapshots(rows: ReadonlyArray<{ approvedShareable: boolean; approvedPublic: boolean }>): ToolboxPublication {
  if (!rows.length) throw new Error("The Notion data source is empty. The current catalog was preserved.");
  const { items } = parseToolboxSnapshot({ version: "draft", items: rows });
  const publicItems: ToolboxEntry[] = [];
  const shareableItems: ToolboxEntry[] = [];

  rows.forEach((row, index) => {
    const entry = items[index];
    if (row.approvedPublic && (!row.approvedShareable || entry.disposition === "blocked" || entry.disposition === "skip")) {
      throw new Error(`Invalid public approval for ${entry.id}`);
    }
    if (row.approvedShareable) shareableItems.push(entry);
    if (row.approvedPublic) publicItems.push(entry);
  });

  publicItems.sort((a, b) => a.id.localeCompare(b.id));
  shareableItems.sort((a, b) => a.id.localeCompare(b.id));
  const version = (items: ToolboxEntry[]) => createHash("sha256").update(JSON.stringify(items)).digest("hex");
  return {
    publicSnapshot: { version: version(publicItems), items: publicItems },
    shareableSnapshot: { version: version(shareableItems), items: shareableItems },
  };
}

function publicationClient(url: string, secret: string, fetcher: typeof fetch) {
  return createClient(url, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: fetcher },
  });
}

export async function readPublishId(url: string, secret: string, fetcher = fetch): Promise<string | null> {
  const { data, error, status } = await publicationClient(url, secret, fetcher)
    .from("toolbox_snapshots").select("publish_id").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Could not read catalog publication (HTTP ${status}).`);
  return data?.publish_id ?? null;
}

export async function writeSnapshots(url: string, secret: string, snapshots: ToolboxPublication, expectedId: string | null, fetcher = fetch) {
  const { data, error, status } = await publicationClient(url, secret, fetcher).rpc("toolbox_publish_snapshots", {
    p_expected_publish_id: expectedId,
    p_public_snapshot: snapshots.publicSnapshot,
    p_shareable_snapshot: snapshots.shareableSnapshot,
  });
  if (error) throw new Error(`Catalog snapshot write failed (HTTP ${status}). The catalog can be published again safely.`);
  if (data !== true) throw new Error("Another catalog was published while this run was reading Notion. Start a new publish.");
}

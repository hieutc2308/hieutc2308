import { z } from "zod";

const text = z.string().trim().min(1);
const url = z.url().refine((value) => {
  if (!URL.canParse(value)) return false;
  const parsed = new URL(value);
  return ["http:", "https:"].includes(parsed.protocol) && !parsed.username && !parsed.password;
}, "Expected an HTTP(S) URL without user credentials");
const date = z.iso.date();

export const toolboxKinds = ["tool", "repo", "skill", "reference", "motion"] as const;
export const toolboxSections = ["ai-daily", "frontend", "other"] as const;
export const toolboxEvidence = ["source", "documented", "tested", "limited", "unknown"] as const;
export const toolboxPrices = ["free", "freemium", "paid", "oss-self-host", "unknown"] as const;

const entrySchema = z.object({
  id: text.regex(/^[a-z0-9][a-z0-9_-]{0,63}$/i),
  name: text,
  kind: z.enum(toolboxKinds),
  section: z.enum(toolboxSections),
  description: text,
  evidence: z.enum(toolboxEvidence),
  disposition: z.enum(["try", "reference", "skip", "blocked"]),
  canonicalUrl: url,
  sourceUrls: z.array(url).min(1),
  aliases: z.array(text),
  tasks: z.array(text),
  stacks: z.array(text),
  useWhen: text.optional(),
  avoidWhen: text.optional(),
  previewUrl: url.optional(),
  alternatives: z.array(text).optional(),
  price: z.object({
    model: z.enum(toolboxPrices),
    notes: text.optional(),
    sourceUrl: url.optional(),
    verifiedOn: date.optional(),
  }).refine((value) => value.model === "unknown" || Boolean(value.sourceUrl && value.verifiedOn),
    "Known prices require a source and check date").optional(),
  license: z.object({
    name: text,
    sourceUrl: url.optional(),
    verifiedOn: date.optional(),
  }).refine((value) => Boolean(value.sourceUrl && value.verifiedOn),
    "Licenses require a source and check date").optional(),
  verifiedOn: date.optional(),
  repoStats: z.object({
    stars: z.number().int().nonnegative().optional(),
    forks: z.number().int().nonnegative().optional(),
    createdOn: date.optional(),
    lastPushOn: date.optional(),
    language: text.optional(),
    topics: z.array(text).optional(),
    sourceUrl: url.optional(),
    verifiedOn: date.optional(),
  }).refine((value) => Boolean(value.sourceUrl && value.verifiedOn),
    "Repository metadata requires a source and check date").optional(),
});

const snapshotSchema = z.object({ version: text, items: z.array(entrySchema) });
const searchStopWords = new Set([
  "a", "an", "and", "for", "from", "in", "of", "the", "to", "with",
  "cac", "can", "cho", "co", "cua", "de", "duoc", "dung", "mot", "nao", "nhu", "tim", "tu", "va", "voi",
]);

export type ToolboxEntry = z.infer<typeof entrySchema>;
export type ToolboxSnapshot = z.infer<typeof snapshotSchema>;

export type ToolboxSearch = {
  query?: string;
  section?: ToolboxEntry["section"];
  stack?: string;
  kind?: ToolboxEntry["kind"];
  price?: NonNullable<ToolboxEntry["price"]>["model"];
  evidence?: ToolboxEntry["evidence"];
};

function normalize(textValue: string) {
  return textValue.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d").replace(/[^a-z0-9]+/g, " ").trim();
}

function urlKey(rawUrl: string) {
  const parsed = new URL(rawUrl);
  const pathname = parsed.pathname.replace(/\/+$/, "");
  return parsed.hostname === "github.com"
    ? `github.com${pathname.toLowerCase()}${parsed.search}${parsed.hash}`
    : `${parsed.host}${pathname}${parsed.search}${parsed.hash}`;
}

export function parseToolboxSnapshot(input: unknown): ToolboxSnapshot {
  const snapshot = snapshotSchema.parse(input);
  const identifiers = new Set<string>();
  const sourceOwners = new Map<string, string>();

  for (const entry of snapshot.items) {
    for (const identifier of [entry.id, ...entry.aliases]) {
      const key = normalize(identifier);
      if (!key || identifiers.has(key)) throw new Error(`Duplicate or invalid toolbox ID/alias: ${identifier}`);
      identifiers.add(key);
    }

    for (const source of [entry.canonicalUrl, ...entry.sourceUrls]) {
      const key = urlKey(source);
      const assigned = sourceOwners.get(key);
      if (assigned && assigned !== entry.id) {
        throw new Error(`Toolbox source is assigned to both ${assigned} and ${entry.id}`);
      }
      sourceOwners.set(key, entry.id);
    }
  }

  return snapshot;
}

function matchesIdentity(item: ToolboxEntry, rawQuery: string) {
  const query = normalize(rawQuery);
  if (!query) return false;
  return [item.id, item.name, ...item.aliases, item.canonicalUrl, ...item.sourceUrls]
    .some((value) => normalize(value) === query);
}

export function findCatalogItem(snapshot: ToolboxSnapshot, identifier: string) {
  const match = normalize(identifier);
  return snapshot.items.find((item) => normalize(item.id) === match)
    ?? snapshot.items.find((item) => matchesIdentity(item, identifier));
}

export function searchCatalog(snapshot: ToolboxSnapshot, filters: ToolboxSearch = {}) {
  const rawQuery = filters.query?.trim();
  const query = normalize(rawQuery ?? "");
  if (rawQuery && !query) return [];
  const tokens = [...new Set(query.split(" ").filter((token) => token && !searchStopWords.has(token)))];
  const stack = normalize(filters.stack ?? "");
  const candidates = snapshot.items.filter((item) =>
    (!filters.section || item.section === filters.section) &&
    (!filters.kind || item.kind === filters.kind) &&
    (!filters.evidence || item.evidence === filters.evidence) &&
    (!filters.price || (item.price?.model ?? "unknown") === filters.price) &&
    (!stack || item.stacks.some((value) => normalize(value) === stack))
  );
  if (!query) return candidates;

  return candidates.flatMap((item) => {
    if (matchesIdentity(item, query)) return [{ item, score: Number.POSITIVE_INFINITY }];
    if (!tokens.length || item.disposition === "blocked" || item.disposition === "skip") return [];
    const heading = normalize([item.name, ...item.aliases].join(" ")).split(" ");
    const tasks = normalize([...item.tasks, ...item.stacks].join(" ")).split(" ");
    const context = normalize([item.description, item.useWhen ?? "", item.canonicalUrl].join(" ")).split(" ");

    const strengths = tokens.map((token) => {
      const matches = (words: string[]) => words.some((word) => word === token ||
        (token.length >= 3 && word.startsWith(token)));
      if (matches(heading)) return 5;
      if (matches(tasks)) return 3;
      if (matches(context)) return 1;
      return 0;
    });
    const matches = strengths.filter((weight) => weight > 0).length;
    if (!matches) return [];

    const evidenceWeight = toolboxEvidence.indexOf(item.evidence);
    const score = strengths.reduce<number>((total, weight) => total + weight, 0) + matches * 2 +
      (evidenceWeight < 3 ? evidenceWeight * 0.1 : -0.1);
    return [{ item, score }];
  }).sort((first, second) => second.score - first.score || first.item.name.localeCompare(second.item.name))
    .map(({ item }) => item);
}

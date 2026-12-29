import { z } from "zod";
import { cityKey, fold } from "../src/features/places/search";

const text = z.string().trim().min(1);
const time = z.iso.datetime({ offset: true });
const maps = z.url({ protocol: /^https$/, hostname: /^(?:www\.|maps\.)?google\.com$|^maps\.app\.goo\.gl$/ })
  .refine(s => new URL(s).hostname !== "www.google.com" || new URL(s).pathname.startsWith("/maps"));
const blank = (x: unknown) => x === "" || x === null ? undefined : x;
const numeric = (schema: z.ZodNumber) => z.preprocess(x =>
  typeof x === "string" && x.trim() ? Number(x) : blank(x), schema.optional());
const json = (x: unknown) => typeof x === "string" && x ? JSON.parse(x) : blank(x);
const strings = z.preprocess(json, z.array(text).default([]));
const price = numeric(z.number().int().nonnegative());
const hours = z.record(z.string().regex(/^[1-7]$/), z.array(z.string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d-(([01]\d|2[0-3]):[0-5]\d|24:00)$/)));
const identity = { place_key: text, batch_id: text, name: text, maps_url: maps };
const saved = z.object({ ...identity, list_name: text, note: z.string().default(""), observed_at: time });
const optional = z.preprocess(blank, text.optional());
const attributes = z.object({
  city: optional, district: optional, address: optional, category: optional,
  latitude: numeric(z.number().min(-90).max(90)), longitude: numeric(z.number().min(-180).max(180)),
  subcategories: strings, specialties: strings, tags: strings,
  price_min_vnd: price, price_max_vnd: price,
  price_unit: z.preprocess(blank, z.enum(["per_person","per_group","per_item","unknown"]).default("unknown")),
  hours_text: optional, opening_hours_json: z.preprocess(json, hours.optional()),
  business_status: z.preprocess(blank, z.enum(["operational","temporarily_closed","permanently_closed","unknown"]).default("unknown")),
  rating: numeric(z.number().nonnegative()), rating_scale: numeric(z.number().positive()),
  review_count: price, rating_source: optional, summary: optional, recommended_time: optional, duration_minutes: price,
});
const place = z.object({ ...identity, ...attributes.shape, checked_at: z.preprocess(blank, time.optional()),
  next_check_at: z.preprocess(blank, time.optional()), enrichment_status: z.enum(["pending","partial","verified","review"]) });
const source = z.object({ batch_id: text, place_key: text, fields: strings, source_name: text,
  source_url: z.url({protocol:/^https$/}).refine(url => !/(^|\.)(instagram|facebook|tiktok|threads|x|twitter)\.(net|com)$/i.test(new URL(url).hostname)),
  evidence: text, checked_at: time });
const override = z.object({ place_key: text, field: attributes.keyof(), value: z.unknown(),
  locked: z.preprocess(v => v === "TRUE" ? true : v === "FALSE" ? false : v, z.boolean()), updated_at: time });
const sheet = z.object({
  metadata: z.object({ batch_id: text, status: z.literal("complete"), started_at: time, completed_at: time,
    entry_count: z.coerce.number().int().positive(), list_count: z.coerce.number().int().positive(),
    list_counts_json: z.preprocess(json, z.record(text, z.number().int().nonnegative())),
    errors_json: z.preprocess(json, z.array(z.unknown()).length(0)) }),
  Saved: z.array(saved), Places: z.array(place), Sources: z.array(source), Overrides: z.array(override),
});

export const headers = {
  Saved: "batch_id,list_name,place_key,name,maps_url,note,observed_at",
  Places: "place_key,name,maps_url,city,district,address,latitude,longitude,category,subcategories,specialties,tags,price_min_vnd,price_max_vnd,price_unit,hours_text,opening_hours_json,business_status,rating,rating_scale,review_count,rating_source,summary,recommended_time,duration_minutes,batch_id,checked_at,next_check_at,enrichment_status",
  Sources: "batch_id,place_key,fields,source_url,source_name,evidence,checked_at",
  Overrides: "place_key,field,value,locked,updated_at",
};

// Input is either the JSON contract or the five ranges from Sheets values.batchGet.
export function fromRanges(ranges: {values?: unknown[][]}[]) {
  if (ranges.length !== 5) throw new Error("Missing worksheet ranges");
  const tabs = Object.entries(headers).map(([name, header], i) => {
    const [columns, ...rows] = ranges[i].values ?? [];
    if (columns?.join(",") !== header) throw new Error("Unexpected columns in " + name);
    return [name, rows.filter(row => row.length).map(row =>
      Object.fromEntries(columns.map((key, j) => [String(key), row[j] ?? ""])))];
  });
  return { ...Object.fromEntries(tabs), metadata: Object.fromEntries(ranges[4].values ?? []) };
}

export function normalize(input: unknown) {
  const { metadata: meta, Saved, Places, Sources, Overrides } = sheet.parse(input);
  const counts = new Map<string,number>();
  const links = new Map<string,string>();
  const keys = new Map<string,string>();
  if (Date.parse(meta.started_at) > Date.parse(meta.completed_at)) throw new Error("Invalid snapshot time");
  for (const row of Saved) {
    counts.set(row.list_name, (counts.get(row.list_name) ?? 0) + 1);
    const url = new URL(row.maps_url);
    for (const key of ["utm_source","utm_medium","utm_campaign","g_st"]) url.searchParams.delete(key);
    if ((links.has(url.href) && links.get(url.href) !== row.place_key) ||
        (keys.has(row.place_key) && keys.get(row.place_key) !== url.href)) throw new Error("Ambiguous identity");
    links.set(url.href, row.place_key);
    keys.set(row.place_key, url.href);
  }
  const expected = Object.entries(meta.list_counts_json);
  if (expected.length !== meta.list_count || meta.entry_count !== Saved.length ||
      expected.some(([name, count]) => (counts.get(name) ?? 0) !== count) ||
      [...counts.keys()].some(name => !Object.hasOwn(meta.list_counts_json, name)) ||
      Saved.some(row => row.batch_id !== meta.batch_id)) throw new Error("Incomplete snapshot");

  // A stale enrichment row cannot create a place. Only current Saved memberships can.
  const items = new Map(Places.map(p => [p.place_key, p]));
  if (items.size !== Places.length) throw new Error("Duplicate place key");
  const rows = [...keys.keys()].map(id => {
    const entries = Saved.filter(s => s.place_key === id);
    const first = entries[0];
    const item = items.get(id);
    if (!item || !entries.some(e => e.maps_url === item.maps_url) || item.batch_id !== meta.batch_id)
      throw new Error("Missing or stale place");
    const sources = Sources.filter(s => s.place_key === id && s.batch_id === meta.batch_id);
    const allowed = new Set(item.enrichment_status === "review" || item.enrichment_status === "pending" ?
      [] : sources.flatMap(s => s.fields));
    const values: Record<string, unknown> = Object.fromEntries(Object.entries(item).filter(([field]) => allowed.has(field)));
    const overrides = Overrides.filter(o => o.place_key === id);
    for (const o of overrides.filter(o => o.locked).sort((a,b) => Date.parse(a.updated_at)-Date.parse(b.updated_at)))
      values[o.field] = o.value;
    const data = attributes.parse(values);
    if ((data.price_min_vnd ?? 0) > (data.price_max_vnd ?? Infinity)) throw new Error("Invalid price range");
    if (data.rating != null && (!data.rating_scale || data.rating > data.rating_scale || !data.rating_source))
      throw new Error("Invalid rating");
    const lists = [...new Set(entries.map(s => s.list_name))];
    const notes = [...new Set(entries.map(s => s.note).filter(Boolean))];
    const list = fold(lists.join(" "));
    const snacks = lists.some(name => fold(name) === "dalat bai tranh");
    const city = data.city ?? (snacks ? "Đà Lạt" : undefined);
    const doc = { ...data, id, city, name: first.name, google_maps_url: first.maps_url,
      list_name: lists.join(" · "), note: notes.join("\n"), sources: [...new Set(sources.map(s => s.source_url))] };
    const search = fold([doc.name, list, data.category, data.summary, ...data.subcategories, ...data.tags,
      ...data.specialties, doc.note.replace(/https?:\/\/\S+/gi, ""), snacks ? "bánh trái ăn vặt mua quà mang về" : ""].join(" "));
    return { id, doc, search, city: cityKey(city ?? ""), district: fold(data.district ?? ""), list,
      category: fold(data.category ?? ""), blocked: lists.some(name => fold(name) === "not suggest"),
      entries, sources, overrides, enrichment: item };
  });
  return { meta, rows };
}

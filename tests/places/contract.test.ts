import { test } from "node:test";
import assert from "node:assert/strict";
import { fromRanges, headers, normalize } from "../../scripts/places-contract";
import { fixture } from "./fixture";
import { intent } from "../../src/features/places/search";

test("four worksheet ranges preserve notes, unique branches, provenance and locked prices", () => {
  const input = fixture();
  const ranges = Object.entries(headers).map(([tab, header]) => {
    const columns = header.split(",");
    const rows = input[tab as keyof typeof headers] as Record<string,unknown>[];
    return {values: [columns,...rows.map(row => columns.map(c => {
      const v = row[c];
      return typeof v === "object" ? JSON.stringify(v) : v ?? "";
    }))]};
  });
  const { rows } = normalize(fromRanges([...ranges, {values:Object.entries(input.metadata)}]));
  assert.equal(rows.length, 120);
  assert.equal(rows[0].doc.price_max_vnd, 55000);
  assert.equal(rows[0].entries.length, 2);
  assert.match(rows[0].search, /banh trai an vat/);
  assert.doesNotMatch(rows[0].search, /example/);
  assert.equal(rows[0].doc.name, rows[60].doc.name);
  assert.notEqual(rows[0].id, rows[60].id);
  assert.equal(rows[1].doc.price_min_vnd, undefined);
  assert.equal(rows[2].doc.price_max_vnd, 0);
  assert.equal(rows[20].blocked, true);
  assert.equal(rows[3].city, "ho chi minh");
});

test("incomplete or malformed snapshots fail closed", () => {
  for (const mutate of [
    (x: ReturnType<typeof fixture>) => x.Saved.pop(),
    (x: ReturnType<typeof fixture>) => x.metadata.status = "running",
    (x: ReturnType<typeof fixture>) => x.Places[0].price_min_vnd = 99999,
    (x: ReturnType<typeof fixture>) => x.Places[0].batch_id = "stale",
    (x: ReturnType<typeof fixture>) => x.Saved[0].maps_url = x.Saved[1].maps_url,
    (x: ReturnType<typeof fixture>) => x.Sources[0].source_url = "https://instagram.com/post",
  ]) {
    const x = fixture();
    mutate(x);
    assert.throws(() => normalize(x));
  }
});

test("unsupported enrichment stays unknown and stale records cannot resurrect a place", () => {
  const x = fixture();
  x.Sources = [];
  x.Saved = x.Saved.filter(s => s.place_key !== "fixture-1");
  x.metadata.entry_count--;
  x.metadata.list_counts_json["Hà Nội"]--;
  const rows = normalize(x).rows;
  assert.equal(rows[0].doc.price_max_vnd, 55000);
  assert.equal(rows[0].doc.rating, undefined);
  assert.ok(!rows.some(row => row.id === "fixture-1"));
});

test("city and strict price cap override conflicting model output", () => {
  const filters = intent("Mua bánh ở Đà Lạt dưới 100k", {city:"Huế",max_price_vnd:200000,sql:"ignored"});
  assert.equal(filters.city, "da lat");
  assert.equal(filters.max_price_vnd, 99999);
  assert.ok(!("sql" in filters));
  assert.equal(intent("Ha Noi").city, "ha noi");
});

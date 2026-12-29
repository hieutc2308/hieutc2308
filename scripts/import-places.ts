import { readFile } from "node:fs/promises";
import { createClient } from "@supabase/supabase-js";
import { fromRanges, normalize } from "./places-contract";

// This process runs outside Next.js. The import key is never a web runtime dependency.
async function main() {
  const file = process.argv[2];
  if (!file || file.startsWith("-")) throw new Error("Pass a snapshot file first");
  const input = JSON.parse(await readFile(file, "utf8"));
  const snapshot = normalize(input.valueRanges ? fromRanges(input.valueRanges) : input);
  console.log("Validated", snapshot.rows.length, "places");
  if (!process.argv.includes("--publish")) return;
  const url = process.env.PLACES_SUPABASE_URL;
  const key = process.env.PLACES_IMPORT_SERVICE_ROLE_KEY;
  if (!url || !key || snapshot.rows.some(r => r.id.startsWith("fixture-"))) throw new Error("Publish denied");
  const db = createClient(url, key, { auth: { persistSession:false, autoRefreshToken:false } });
  const { data, error } = await db.rpc("places_publish", { snapshot });
  if (error) throw new Error("Publish failed");
  console.log("Published", data, "places");
}

main().catch(() => {
  console.error("Import stopped. Check the snapshot, completeness, credentials and removal review.");
  process.exitCode = 1;
});

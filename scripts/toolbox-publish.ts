import * as dotenv from "dotenv";
import { decodeNotionEntry, publishSnapshots, readNotionEntries, readPublishId, writeSnapshots } from "./toolbox-data";

dotenv.config({ path: [".env.local", ".env"], quiet: true });

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required`);
  return value;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length && (args.length !== 1 || args[0] !== "--apply")) {
    throw new Error("Usage: node --import tsx scripts/toolbox-publish.ts [--apply]");
  }
  const store = args[0] === "--apply" ? {
    url: required("TOOLBOX_SUPABASE_URL"), key: required("TOOLBOX_SUPABASE_SERVICE_ROLE_KEY"),
  } : undefined;
  const expectedId = store ? await readPublishId(store.url, store.key) : null;
  const pages = await readNotionEntries(required("TOOLBOX_NOTION_TOKEN"), required("TOOLBOX_NOTION_DATA_SOURCE_ID"));
  const snapshots = publishSnapshots(pages.map(decodeNotionEntry));
  const summary = `${snapshots.publicSnapshot.items.length} public (${snapshots.publicSnapshot.version.slice(0, 12)}), ` +
    `${snapshots.shareableSnapshot.items.length} shareable (${snapshots.shareableSnapshot.version.slice(0, 12)})`;
  if (store) {
    await writeSnapshots(store.url, store.key, snapshots, expectedId);
    console.log(`Published: ${summary}`);
  } else {
    console.log(`Preview: ${summary}`);
  }
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Toolbox publication failed.");
  process.exitCode = 1;
});

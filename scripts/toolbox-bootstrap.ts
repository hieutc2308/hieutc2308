import { readFile, mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve, sep } from "node:path";
import { notionSeedPage, readToolboxInventory } from "./toolbox-inventory";

async function main() {
  const [, , source, destination = ".tmp/toolbox-inventory.json", notionPages = ".tmp/toolbox-notion-pages.json"] = process.argv;
  if (!source) throw new Error("Usage: node --import tsx scripts/toolbox-bootstrap.ts <private-plan.md>");

  const inventory = readToolboxInventory(await readFile(source, "utf8"));
  const files = [
    [destination, {
      items: inventory.items.map((item) => ({ ...item, approvedShareable: false, approvedPublic: false })),
      sources: inventory.sources,
    }],
    [notionPages, inventory.items.map(notionSeedPage)],
  ] as const;
  const outputRoot = resolve(".tmp");
  for (const [filename] of files) {
    if (!resolve(filename).startsWith(outputRoot + sep)) throw new Error("Toolbox seed output must stay in .tmp");
  }
  for (const [filename, data] of files) {
    await mkdir(dirname(filename), { recursive: true });
    await writeFile(filename, JSON.stringify(data, null, 2) + "\n", { mode: 0o600 });
  }
  console.log(`Prepared ${inventory.items.length} private drafts and ${inventory.sources.length} source receipts in .tmp. Confirm approvals in Notion before publishing.`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Toolbox seed generation failed.");
  process.exitCode = 1;
});

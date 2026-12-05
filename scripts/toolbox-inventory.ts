import { parseToolboxSnapshot, type ToolboxEntry } from "../src/features/toolbox/catalog";

type Receipt = { id: string; canonicalId: string; url: string };
type Inventory = {
  items: ToolboxEntry[];
  sources: Receipt[];
};

const searchableTasks: Record<string, string[]> = {
  A01: ["Framer layouts", "Website templates"],
  A06: ["CSS loading motion", "SVG animation", "Spinner"],
  A08: ["Power BI", "Dashboard palette", "Chart colors", "Màu KPI", "Biểu đồ"],
  A10: ["Next.js", "React", "Hero motion", "Mobile animation"],
  B02: ["Review code", "Small component change", "Sửa component nhỏ", "AI coding workflow"],
  B03: ["Review UI", "Frontend cleanup", "Thiết kế giao diện"],
  B12: ["Microinteractions", "Reduced motion", "Spring animation", "CSS", "React"],
  B15: ["React dialog", "Keyboard accessibility", "UI design patterns", "Bàn phím"],
  B20: ["React dialog", "Keyboard accessibility", "Accessible UI", "Bàn phím"],
  B21: ["AI design", "UI review", "Design critique"],
  B26: ["404 page design", "Error pages"],
  B28: ["React dialog", "Keyboard accessibility", "Tailwind", "Design system"],
  B40: ["Slide designs", "Presentation layout", "Reports"],
  C09: ["Browser testing", "UI testing", "Kiểm tra giao diện"],
  C12: ["Repository research", "Knowledge graph", "Đọc codebase"],
  C14: ["Trend research", "Online research", "Tìm nguồn"],
  C21: ["AI coding workflow", "Implementation plan", "Lập kế hoạch"],
  C07: ["HTML video", "Render video", "MP4", "Tạo video từ HTML"],
  C22: ["React video", "Remotion", "Video workflow"],
  D01: ["AI design", "Design system", "Palette", "Typography"],
  D03: ["Hero motion", "Animation review", "Reduced motion", "Mobile animation"],
  D04: ["HTML design", "Prototype", "Landing page"],
};

function inventorySection(heading: string, id: string): ToolboxEntry["section"] {
  if (heading === "AI Daily, phát triển và automation" || id === "D05") return "ai-daily";
  if (
    heading === "Frontend, design systems và visual references" || heading.startsWith("Batch Threads")
    || ["A06", "A10", "B12", "B13", "B16", "B31", "B41"].includes(id)
  ) return "frontend";
  return "other";
}

function inventoryKind(id: string, title: string, link: string, status: string): ToolboxEntry["kind"] {
  if (["A06", "A10", "B12", "B13", "B14", "B16", "B31", "B41", "D03"].includes(id)) return "motion";
  if (["B02", "B03", "B21", "C05", "C10", "C11", "D01", "D04", "D05"].includes(id) ||
    /skills?|superpowers/i.test(title)) return "skill";
  if (status.startsWith("Tham khảo")) return "reference";
  if (link.startsWith("https://github.com/")) return "repo";
  return "tool";
}

function dispositionFor(status: string): ToolboxEntry["disposition"] {
  if (status.startsWith("Thử")) return "try";
  if (status.startsWith("Tham khảo")) return "reference";
  if (status.startsWith("Skip")) return "skip";
  if (status.startsWith("Blocked")) return "blocked";
  throw new Error("Unexpected inventory disposition");
}

export function readToolboxInventory(markdown: string, expected = { items: 85, aliases: 6 }): Inventory {
  const items: ToolboxEntry[] = [];
  const sources: Receipt[] = [];
  const linkedAliases: Receipt[] = [];
  const inputIds = new Set<string>();
  let heading = "";

  for (const line of markdown.split(/\r?\n/)) {
    if (line.startsWith("### ")) heading = line.slice(4);
    const cells = line.split("|").slice(1, -1).map((cell) => cell.trim());
    const link = cells.at(0)?.match(/^\[([A-Z]\d\d) (.+)\]\((https?:\/\/[^)]+)\)$/);
    if (!link) continue;

    const [, id, name, rawUrl] = link;
    if (inputIds.has(id)) throw new Error(`Duplicate inventory receipt ID: ${id}`);
    inputIds.add(id);
    if (heading.startsWith("Ánh xạ ")) {
      const receipt = { id, canonicalId: cells[1], url: rawUrl };
      linkedAliases.push(receipt);
      sources.push(receipt);
      continue;
    }

    const description = cells.at(-2)!;
    const status = cells.at(-1)!;
    const disposition = dispositionFor(status);
    const canonicalUrl = status.match(/\[Canonical[^\]]*\]\((https?:\/\/[^)]+)\)/)?.[1] ?? rawUrl;
    const sourceUrls = [...new Set([rawUrl, ...Array.from(status.matchAll(/\]\((https?:\/\/[^)]+)\)/g), (match) => match[1])])];
    const stacks = ["Power BI", "React", "Tailwind", "Framer", "Remotion", "CSS", "HTML", "Next.js"]
      .filter((stack) => [...(searchableTasks[id] ?? []), description].some((term) =>
        term.toLowerCase().split(/[^a-z.0-9 ]+/).some((word) => word.trim() === stack.toLowerCase())));

    items.push({
      id, name, canonicalUrl, sourceUrls, aliases: [], stacks, description,
      kind: inventoryKind(id, name, rawUrl, status),
      section: inventorySection(heading, id),
      evidence: status.includes("chưa mở được") ? "unknown" :
        status.includes("evidence hạn chế") || status.includes("ít nội dung") ? "limited" : "source",
      disposition,
      avoidWhen: disposition === "blocked" || disposition === "skip"
        ? status.replace(/^(?:Blocked|Skip)[,.]?\s*/i, "").replace(/\[[^\]]*\]\([^)]*\)/g, "").trim() || undefined
        : undefined,
      tasks: searchableTasks[id] ?? [],
    });
    sources.push({ id, canonicalId: id, url: rawUrl });
  }

  for (const alias of linkedAliases) {
    const entry = items.find(({ id }) => id === alias.canonicalId);
    if (!entry) throw new Error(`Unknown canonical ID ${alias.canonicalId} for ${alias.id}`);
    entry.aliases.push(alias.id);
    if (!entry.sourceUrls.includes(alias.url)) entry.sourceUrls.push(alias.url);
  }

  if (items.length !== expected.items || linkedAliases.length !== expected.aliases) {
    throw new Error(`Inventory coverage changed: expected ${expected.items} entries and ${expected.aliases} aliases`);
  }

  return { items: parseToolboxSnapshot({ version: "seed", items }).items, sources };
}

export function notionSeedPage(item: ToolboxEntry) {
  const fields = {
    Name: item.name,
    "Toolbox ID": item.id,
    Kind: item.kind,
    Section: item.section,
    Description: item.description,
    Evidence: item.evidence,
    Disposition: item.disposition,
    "Canonical URL": item.canonicalUrl,
    "Source URLs": item.sourceUrls.join("\n"),
    Aliases: item.aliases.length ? item.aliases.join("\n") : undefined,
    "Avoid when": item.avoidWhen,
    Tasks: item.tasks.length ? item.tasks : undefined,
    Stacks: item.stacks.length ? item.stacks : undefined,
  };
  return { properties: Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)) };
}

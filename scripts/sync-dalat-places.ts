import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { DalatPlace } from "../src/features/places/dalat/types";

const SPREADSHEET_ID = "1XmeFMRH9rpMcT7w-z_NJHzT8qvGgcJhdPJCys2CeDl4";
const RANGE = "Master_Places!A1:M638";
const OUTPUT_PATH = path.join(process.cwd(), "src/content/dalat-places.json");

function cell(row: string[], index: number): string {
  return typeof row[index] === "string" ? row[index].trim() : "";
}

function extractUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";
  const markdownMatch = /^\[[^\]]*\]\((https?:\/\/[^\s)]+)\)$/.exec(trimmed);
  const candidate = markdownMatch ? markdownMatch[1] : trimmed;
  try {
    const parsed = new URL(candidate);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : "";
  } catch {
    return "";
  }
}

function parsePrice(raw: string): number | null {
  const cleaned = raw.replaceAll(",", "").trim();
  if (!cleaned) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) && value >= 0 ? Math.round(value) : null;
}

function parseRatingScore(raw: string): number | null {
  const match = /^(\d+(?:\.\d+)?)\s*\/\s*5/.exec(raw.trim());
  if (!match) return null;
  const score = Number(match[1]);
  return Number.isFinite(score) && score >= 0 && score <= 5 ? score : null;
}

function parseDistance(raw: string): number | null {
  const cleaned = raw.replaceAll(",", ".").trim();
  if (!cleaned) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) && value >= 0 ? Math.round(value * 10) / 10 : null;
}

function normalizeRows(rows: string[][]): DalatPlace[] {
  const seenIds = new Set<number>();
  const places: DalatPlace[] = [];

  for (const row of rows.slice(1)) {
    const rawId = cell(row, 0);
    const name = cell(row, 1);
    const category = cell(row, 2);
    if (!rawId || !name || !category) continue;

    const id = Number.parseInt(rawId, 10);
    if (!Number.isInteger(id) || id <= 0 || seenIds.has(id)) {
      throw new Error(`Invalid or duplicate STT id: ${rawId}`);
    }
    seenIds.add(id);

    const ratingText = cell(row, 5);
    const socialRefs = [cell(row, 7), cell(row, 8), cell(row, 9)]
      .map(extractUrl)
      .filter((url): url is string => Boolean(url));

    places.push({
      id,
      name,
      category,
      googleMapsUrl: extractUrl(cell(row, 4)),
      ratingText,
      ratingScore: parseRatingScore(ratingText),
      priceVnd: parsePrice(cell(row, 6)),
      socialRefs,
      userNote: cell(row, 10),
      geminiNote: cell(row, 11),
      distanceKm: parseDistance(cell(row, 12)),
    });
  }

  places.sort((a, b) => a.id - b.id);
  return places;
}

function readSheetRows(): string[][] {
  const inputFlagIndex = process.argv.indexOf("--input");
  if (inputFlagIndex !== -1) {
    const inputPath = process.argv[inputFlagIndex + 1];
    if (!inputPath) throw new Error("Missing path after --input");
    return JSON.parse(readFileSync(inputPath, "utf8")) as string[][];
  }

  const raw = execFileSync(
    "gsheets",
    ["readonly", "read-links", SPREADSHEET_ID, RANGE, "--json"],
    { encoding: "utf8", maxBuffer: 20 * 1024 * 1024 }
  );
  return JSON.parse(raw) as string[][];
}

const rows = readSheetRows();
const places = normalizeRows(rows);
writeFileSync(OUTPUT_PATH, `${JSON.stringify(places, null, 2)}\n`, "utf8");
console.log(`Synced ${places.length} Dalat places to ${OUTPUT_PATH}`);

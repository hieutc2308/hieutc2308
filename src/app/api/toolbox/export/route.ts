import type { ToolboxSnapshot } from "@/features/toolbox/catalog";
import {
  loadToolboxSnapshot, MEMBER_COOKIE, requestCookie, toolboxResponse, verifyToolboxWebToken,
} from "@/features/toolbox/server";

export const dynamic = "force-dynamic";

function line(text: string) {
  return text.replace(/[\r\n]+/g, " ").replace(/[<>]/g, (char) => char === "<" ? "&lt;" : "&gt;");
}

function markdown(snapshot: ToolboxSnapshot) {
  const items = snapshot.items.map((item) => [
    `## ${line(item.name)} (${item.id})`,
    "",
    line(item.description),
    "",
    `- Kind: ${item.kind} | Section: ${item.section} | Evidence: ${item.evidence} | Disposition: ${item.disposition}`,
    `- Canonical source: ${line(item.canonicalUrl)}`,
    ...item.sourceUrls.map((url) => `- Source: ${line(url)}`),
    item.aliases.length && `- Aliases: ${line(item.aliases.join(", "))}`,
    item.tasks.length && `- Tasks: ${line(item.tasks.join(", "))}`,
    item.stacks.length && `- Stacks: ${line(item.stacks.join(", "))}`,
    item.useWhen && `- Use when: ${line(item.useWhen)}`,
    item.avoidWhen && `- Avoid when: ${line(item.avoidWhen)}`,
    item.previewUrl && `- Preview: ${line(item.previewUrl)}`,
    item.alternatives?.length && `- Alternatives: ${line(item.alternatives.join(", "))}`,
    item.price && `- Price: ${line([item.price.model, item.price.notes, item.price.sourceUrl, item.price.verifiedOn].filter(Boolean).join(" | "))}`,
    item.license && `- License: ${line([item.license.name, item.license.sourceUrl, item.license.verifiedOn].filter(Boolean).join(" | "))}`,
    item.verifiedOn && `- Checked: ${item.verifiedOn}`,
    item.repoStats && `- Repository activity: ${line(Object.entries(item.repoStats).map(([key, value]) => `${key}: ${value}`).join(" | "))}`,
  ].filter((row) => typeof row === "string").join("\n"));

  return ["# Capy Toolbox", "", `Version: ${line(snapshot.version)}`, "", ...items].join("\n\n") + "\n";
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const format = params.get("format") ?? "markdown";
  const scope = params.get("scope") ?? "public";
  if ((format !== "markdown" && format !== "json") || (scope !== "public" && scope !== "shareable")) {
    return toolboxResponse({ error: "Invalid export format or scope" }, 400);
  }

  try {
    if (scope === "shareable") {
      const member = await verifyToolboxWebToken(requestCookie(request, MEMBER_COOKIE));
      if (!member) return toolboxResponse({ error: "An active Toolbox invitation is required" }, 401);
    }
    const snapshot = await loadToolboxSnapshot(scope);
    const isJson = format === "json";
    return new Response(isJson ? JSON.stringify(snapshot, null, 2) : markdown(snapshot), {
      headers: {
        "Content-Type": isJson ? "application/json; charset=utf-8" : "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="capy-toolbox-${scope}.${isJson ? "json" : "md"}"`,
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return toolboxResponse({ error: "Toolbox export is temporarily unavailable" }, 503);
  }
}

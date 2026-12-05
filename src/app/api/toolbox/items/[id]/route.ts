import { findCatalogItem } from "@/features/toolbox/catalog";
import { loadToolboxSnapshot, toolboxResponse, toolboxWebScope } from "@/features/toolbox/server";

export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (id.length > 250) return toolboxResponse({ error: "Invalid Toolbox ID" }, 400);

  try {
    const snapshot = await loadToolboxSnapshot(toolboxWebScope(request));
    const item = findCatalogItem(snapshot, id);
    return item ? toolboxResponse({ version: snapshot.version, item }) : toolboxResponse({ error: "Item not found" }, 404);
  } catch {
    return toolboxResponse({ error: "Toolbox catalog is temporarily unavailable" }, 503);
  }
}

import { searchCatalog, toolboxEvidence, toolboxKinds, toolboxPrices, toolboxSections } from "@/features/toolbox/catalog";
import { loadToolboxSnapshot, toolboxResponse, toolboxWebScope } from "@/features/toolbox/server";

export const dynamic = "force-dynamic";

function filter<const Values extends readonly string[]>(value: string | null, values: Values): Values[number] | undefined {
  return value && values.includes(value) ? value : undefined;
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = params.get("query")?.trim();
  const stack = params.get("stack")?.trim();
  const section = filter(params.get("section"), toolboxSections);
  const kind = filter(params.get("kind"), toolboxKinds);
  const price = filter(params.get("price"), toolboxPrices);
  const evidence = filter(params.get("evidence"), toolboxEvidence);
  if ((query?.length ?? 0) > 250 || (stack?.length ?? 0) > 100 ||
    Object.entries({ section, kind, price, evidence }).some(([key, value]) => params.get(key) && !value)) {
    return toolboxResponse({ error: "Invalid Toolbox filters" }, 400);
  }

  try {
    const access = toolboxWebScope(request);
    const snapshot = await loadToolboxSnapshot(access);
    const items = searchCatalog(snapshot, { query, section, stack, kind, price, evidence });
    return toolboxResponse({ version: snapshot.version, items, access });
  } catch {
    return toolboxResponse({ error: "Toolbox catalog is temporarily unavailable" }, 503);
  }
}

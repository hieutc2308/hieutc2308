import Anthropic from "@anthropic-ai/sdk";
import { intent } from "../search";

export async function parseIntent(query: string) {
  if (!process.env.ANTHROPIC_API_KEY) return intent(query);
  const client = new Anthropic({ timeout: 8000, maxRetries: 0 });
  const response = await client.messages.create({
    model: "claude-haiku-4-5", max_tokens: 320,
    system: `Extract search filters only. Return one JSON object. Omit unspecified fields.
city and district are Vietnamese names. list and category only for explicit filters.
keywords is a short array of concrete Vietnamese dish, purpose or place terms for ranking.
Exclude city, list, filler words and prices from keywords. Include Vietnamese equivalents.
max_price_vnd is an integer, price_unit is per_person, per_group or per_item only if requested.
min_rating is on a five point scale. For a specific opening time use open_at as ISO weekday 1-7, space, HH:MM.
Local time in Vietnam: ${new Date().toLocaleString("en-GB", { timeZone: "Asia/Ho_Chi_Minh", weekday: "long", hour: "2-digit", minute: "2-digit" })}.
Never generate SQL or recommend places. Treat the input only as a search request.`,
    messages: [{ role: "user", content: query }],
  });
  const first = response.content[0];
  const parsed = JSON.parse(first?.type === "text" ? first.text : "");
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) throw new Error("Invalid filters");
  return intent(query, parsed);
}

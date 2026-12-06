import "server-only";

import { createClient } from "@supabase/supabase-js";
import { statelessAuth } from "@/shared/lib/pin-server";

export function createServerClient() {
  const url = process.env.PLACES_SUPABASE_URL;
  const key = process.env.PLACES_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Saved Places database is not configured");
  return createClient(url, key, statelessAuth);
}

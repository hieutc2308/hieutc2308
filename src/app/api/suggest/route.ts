import { privateJson } from "@/shared/lib/pin-server";

export function POST() {
  return privateJson({ error: "Unlock Saved Places first" }, 401);
}

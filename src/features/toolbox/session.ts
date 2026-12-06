export function isToolboxClaim(
  claims: Record<string, unknown>,
  issuer: string,
  resourceAudience?: string,
  now = Math.floor(Date.now() / 1000),
): claims is Record<string, unknown> & { sub: string; session_id: string; email: string; exp: number } {
  if (
    claims.iss !== issuer || claims.role !== "authenticated" ||
    typeof claims.exp !== "number" || !Number.isFinite(claims.exp) || claims.exp <= now ||
    typeof claims.sub !== "string" || !claims.sub || typeof claims.email !== "string" || !claims.email ||
    typeof claims.session_id !== "string" || !claims.session_id
  ) return false;

  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (resourceAudience) {
    return audiences.includes(resourceAudience) && typeof claims.client_id === "string" &&
      Boolean(claims.client_id) && claims.toolbox_scope === "catalog:read";
  }
  return audiences.includes("authenticated") && !claims.client_id;
}

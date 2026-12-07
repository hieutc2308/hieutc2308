# Capy Toolbox operations

## Catalog

Edit entries in the private Notion data source. Capture incoming links in Capy Inbox or Capy Para Capture, then assign or look up the stable Toolbox ID. Keep original URLs and merge aliases into the canonical entry. Put personal notes and test logs in the private fields. The web and AI projections use a field allowlist.

Use **Approved shareable** to include an entry behind the PIN and in invited AI results. Enable **Approved public** as well to add an eligible entry to the public shortlist. Leave both unchecked while an entry awaits review. Entries marked `skip` or `blocked` are discoverable by name, alias, or ID in the shareable catalog. Review links monthly, starting with public and frequently used entries. Keep the original ID and URL when a source moves or stops working.

The private inventory contains 85 canonical records and 6 alias receipts. To reconstruct an import from the review document, run `node --import tsx scripts/toolbox-bootstrap.ts <private-plan-path>`. The script writes ignored files under `.tmp`, including the normalized inventory and Notion page payloads. The source inventory, review document, and generated drafts belong in private storage.

## Setup and publishing

Use a Supabase project dedicated to Toolbox. Apply `supabase/toolbox/001_toolbox.sql` and then `002_runtime_access.sql` there. Keep its credentials separate from the Places project. Set the following environment variables for the Next.js server. Set the publish credential and Notion variables only where you run the publishing command.

| Variable | Purpose |
| --- | --- |
| `TOOLBOX_ORIGIN` | Exact HTTPS origin without a path. If unset on Vercel Preview, the branch URL is used. |
| `TOOLBOX_SUPABASE_URL` | Dedicated Toolbox project's URL. |
| `TOOLBOX_SUPABASE_PUBLISHABLE_KEY` | Dedicated project's publishable or legacy anon key. |
| `TOOLBOX_RUNTIME_KEY` | Server-only scoped credential for the shareable projection and invitation/session checks. |
| `PIN_RATE_LIMIT_KEY` | Server-only scoped credential that updates the PIN counters for Toolbox and Places. |
| `TOOLBOX_PUBLISH_SERVICE_ROLE_KEY` | Dedicated project's publication credential. Set only in the environment running the publish script. |
| `TOOLBOX_PIN` | The four digits shared with web readers. |
| `TOOLBOX_SESSION_SECRET` | At least 32 random bytes of server-only signing material. Rotate it with the PIN and update all instances before reopening shareable access. |
| `TOOLBOX_TRUSTED_IP_HEADER` | Optional header that the deployment overwrites with the real client address. The default uses one client bucket per feature, plus a separate global limit per feature. |
| `TOOLBOX_NOTION_TOKEN` | Internal Notion connection scoped to reading the private Toolbox data source. |
| `TOOLBOX_NOTION_DATA_SOURCE_ID` | The data source UUID, available from the database's API settings. |

Provision an independent random 32-byte credential (64 lowercase hex characters) for each purpose and environment. Register the SHA-256 digests in `toolbox_private.runtime_keys` with purpose `catalog` or `pin_rate`, and set the raw credentials as Vercel Secrets. A publishable key alone can read the public projection. Register the new digest before rotating a credential and remove the old digest after deploy.

Run `npm run toolbox:publish` to validate and preview both counts. Run `npm run toolbox:publish -- --apply` to replace the active projections in one database write. A validation failure leaves the previous snapshot active. If another publish finishes while this run reads Notion, rerun from the current revision. Publish and verify against preview before publishing to production.

## Invited AI access

1. In the dedicated Supabase project, enable the OAuth 2.1 server. Use `/toolbox/connect` as the OAuth consent path and set the site URL to the Production origin. Allowlist the exact `/api/toolbox/auth/callback` URL for each environment that sends sign-in links. Keep `{{ .ConfirmationURL }}` in the magic-link template. Register each approved client's exact OAuth redirect URI and use an asymmetric JWT signing key. The invited user opens the email link in the browser that requested it.
2. Set `public.toolbox_oauth_settings` row `id = 1` with `resource_audience` equal to `TOOLBOX_ORIGIN` followed by `/api/toolbox/mcp`. Enable `public.toolbox_custom_access_token_hook` as the Custom Access Token hook. It scopes OAuth client tokens to the Toolbox MCP resource.
3. Create or invite the user in Supabase Auth, then add their normalized email to `public.toolbox_ai_members` with `active = true`. Set `active = false` to revoke all of the member's access on the next read. Revoking a single Supabase OAuth grant ends the sessions for that client. A member can sign in at `/toolbox/connect` to download the approved Markdown or JSON snapshot using that web session.
4. Connect Antigravity IDE, Codex, and ChatGPT to `https://<your-origin>/api/toolbox/mcp` using OAuth. Run the same query in each client and read one result by ID. Check the source links and repeat with a revoked invitation. When a surface limits live connections, use the signed-in export from the same snapshot.

Source documentation: [Supabase MCP authentication](https://supabase.com/docs/guides/auth/oauth-server/mcp-authentication), [Google Antigravity IDE](https://antigravity.google/docs/mcp/?tab=ide), [Codex MCP](https://developers.openai.com/codex/mcp), [ChatGPT custom MCP](https://developers.openai.com/api/docs/guides/custom-mcp-server).

## Checks

Run `npm run test:toolbox` for catalog projections, PIN sessions, and the MCP protocol. Run `npm run lint`, `npm run build`, `npm test`, and `npm run test:visual` before release. Verify the origin, host project and its deploy trigger before merging or deploying.

# Architecture Notes

## Modules

The app is organized around Next.js App Router routes under `src/app` and domain code under `src/features`.

- Portfolio home uses `src/features/portfolio/components` and `src/content/portfolio-content.json`.
- Project detail pages use `src/content/portfolio-content.json` plus `src/content/portfolio-projects.ts`.
- Places uses `src/features/places/components`, `src/features/places/services`, Supabase, Voyage embeddings, and Anthropic.
- Toolbox uses `src/features/toolbox`, a private Notion data source, and a separate Supabase project. [Toolbox setup and publishing](toolbox.md).

## Routes

- `/` renders the portfolio sections in order: Hero, About, Experience, TechMarquee, Skills, Projects, Testimonials, Certifications, Contact, Footer.
- `/places` renders a PIN-gated place finder.
- `/places/dalat` renders a PIN-gated, mobile-first Dalat Trip Planner sharing the `/places` cookie and navigation switcher.
- `/toolbox` browses the public shortlist or PIN-gated catalog. `/toolbox/connect` handles invited access, OAuth consent, and private exports.
- `/api/toolbox` serves catalog reads and MCP search/fetch through the same catalog logic.
- `/projects/[slug]` renders an executive case-study view for slugs listed in `src/content/portfolio-content.json`.
- `/places/api/access` unlocks or locks Saved Places using a signed HTTP-only cookie scoped to `/places`.
- `/places/api/suggest` requires that cookie before embedding a query or contacting Supabase and Anthropic. Guest and authenticated responses use `private, no-store`. The old `/api/suggest` rejects requests.

## Content

- `src/content/portfolio-content.json` is the main portfolio content source.
- `src/content/portfolio-projects.ts` contains project detail metadata and rendered folder paths.
- `src/content/dalat-places.json` is a server-only snapshot of the `Dalat Saved List` → `Master_Places` Google Sheet (637 places, 12 categories, `Dalat bái tránh` merged into its assigned category), refreshed via `npm run sync-dalat` (`scripts/sync-dalat-places.ts` using `gsheets readonly read-links` to keep rich Google Maps URLs).
- `content/projects/` stores editable project source material, notes, documents, screenshots, and repo references.
- `.tmp/saved-places/` is the default ignored local Google Takeout input folder used by `npm run import-places`.
- Set `LOCAL_SAVED_PLACES_DIR` to read place CSVs from another local folder.

## Saved Places environment

Set these server-only variables for each deployment environment.

| Variable | Purpose |
| --- | --- |
| `PLACES_ACCESS_PIN` | User-selected four-digit PIN. Configure directly as a Vercel Secret. |
| `PLACES_SESSION_SECRET` | Independently generated signing key of at least 32 bytes. |
| `PLACES_SUPABASE_URL` | Saved Places Supabase project URL. |
| `PLACES_SUPABASE_PUBLISHABLE_KEY` | Saved Places project's publishable key. |
| `PLACES_RUNTIME_KEY` | Server-only scoped credential for the Places search RPC. |
| `ANTHROPIC_API_KEY` and `VOYAGE_API_KEY` | Server-only recommendation and embedding credentials. |

Apply `supabase/places/001_runtime_access.sql` to the existing Places database after confirming the `match_places` function and inspecting access through the Data API, including any views. Provision a per-environment 32-byte random credential encoded as 64 lowercase hex characters. Store its SHA-256 digest in `places_private.runtime_keys.key_hash` and the raw credential in the Vercel Secret `PLACES_RUNTIME_KEY`. Rotate by registering the new digest before switching and removing the old digest after deploy.

The Places rate limiter uses the dedicated Toolbox database through `PIN_RATE_LIMIT_KEY` and an independent Places bucket. Toolbox and Places use separate cookie names and signing keys. Configure import and embedding maintenance with `PLACES_IMPORT_SERVICE_ROLE_KEY` only where the scripts run.

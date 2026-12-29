# Saved Places 29

The owner selected **29 · H-A + F · Đà Lạt từng ngày** in [Capy on Stitch](https://stitch.withgoogle.com/projects/1563864280842320225). Use node `node_12132739126288419520` and file `html/h-a-f-integrated-29.html`. The inner title still mentions screen 22. Match the node and file. The React version replaces the demo label with a return action and simulates failure in tests only.

Unlock `/places`, search and choose **Plan itinerary**. The first four distinct results seed two days. Remaining results enter reserve. Draft edits and undo live in the current React session. Per-person prices scale by party size. Group prices apply once. Estimates use the upper bound and leave item prices uncounted until the user provides a per-person estimate. The route illustration is schematic.

## Cloud verification

Use Node 24, `npm ci` and `npx playwright install --with-deps chromium firefox webkit`. Allow the package, browser and Next font downloads needed by the build. Run the following in a clean checkout with no real environment files.

```sh
npm run lint
npm run test:places
npm run test:toolbox
npm run build
CI=true PLACES_E2E=1 npm test
CI=true npm run test:visual
```

Places tests use an isolated localhost server, synthetic PIN settings, mocked search responses and local browser contexts. Never use PLACES_E2E for a deployment. See ignored `.tmp/places-*.png` for desktop, tablet and mobile captures. Portfolio screenshot baselines are macOS-specific. Run that comparison on macOS CI. Do not accept new baselines to hide platform differences.

For the SQL test use a disposable local PostgreSQL cluster with a private Unix socket on port 55963. Create roles anon, authenticated and service_role, schema places_private, table places_private.runtime_keys(key_hash bytea primary key) and public.places(google_maps_url text, name text, list_name text, note text). Apply 002_planner.sql once. Set PLACES_TEST_SOCKET to the socket directory and run `npm run test:places`. The test rolls back the synthetic import. Never use the project database for this test.

## Data and activation

Apply `supabase/places/002_planner.sql` after 001 on the Places project only. The existing signed PIN gate and server-only runtime credential protect `POST /places/api/suggest`. The body is `{query: string}`. Claude extracts allowlisted filters. Postgres returns at most 12 real results to the API as `{suggestions: PlaceSuggestion[]}`. An empty result has no substituted city. The existing inventory remains the sole source until the first published snapshot. The old table is preserved for rollback and excluded after activation.

The private Sheet is configured separately by the owner. Use the [Gemini setup prompt](gemini-places.md). The import contract in `scripts/places-contract.ts` accepts an object with metadata and four tab arrays or a Sheets values.batchGet response. Request Saved!A:G, Places!A:AC, Sources!A:G, Overrides!A:E and Saved!J1:K8 in that order. Use unformatted values and keep timestamps as ISO strings. Use a single private file and verify ID and access before enabling a scheduler.

1. Save a private response under ignored `.tmp/`. Run `npm run places:import -- .tmp/snapshot.json` to validate without writing. Never commit a snapshot.
2. Compare membership counts, places, missing lists and evidence with Maps. Test replay and intentionally incomplete snapshots on staging.
3. Only after verification, use the separate ingestion environment with PLACES_SUPABASE_URL and PLACES_IMPORT_SERVICE_ROLE_KEY. Append `--publish` to the validation command. Never expose the import key to the web client.
4. The CLI intentionally passes no removal authorization. A changed set that drops a place stops publication. Only the trusted integration after independent verification can pass the exact removed keys to places_publish. Omitted lists must first be verified and explicitly represented by zero counts. Purge matching Sheets rows and verify both stores before marking removal complete. The live connector and scheduler belong to the later activation step.
5. Confirm counts in places_private.import_runs, review failed imports and check both search and trip costs. Monitor two daily runs. On errors suspend ingestion and keep the last good snapshot. Roll back web code via Vercel and Git. Keep the new tables intact. Avoid restoring removed records from legacy data.

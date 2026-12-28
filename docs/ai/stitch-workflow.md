# Stitch-first workflow

Use Google Stitch for every UI, visible copy, feature, interaction, animation or flow change, including sandbox experiments. Technical work is exempt only while the user experience stays unchanged. Keep the former Figma draft as historical reference.

Start with the [BL-01 v1 review record](../design/reviews/BL-01-v1.md). The current project uses `https://stitch.googleapis.com/mcp/v2`.

## From brief to canvas

1. For multi-step changes use Superpowers brainstorming and a dated spec under `docs/superpowers/specs/`. Record the need, limits, behavior, acceptance tests and fixtures. For small changes record the scope in the review entry.
2. Read [DESIGN.md](../../DESIGN.md). Lint with `npx @google/design.md lint DESIGN.md`, investigate findings and copy the root file into ignored `.stitch/DESIGN.md` when needed. Only edit the root source. Use [implementation mappings](design-system.md) to check CSS and React.
3. Use the [official Google skills](https://github.com/google-labs-code/stitch-skills) and Stitch MCP. Keep STITCH_API_KEY in the Codex environment, separate from Gemini. Verify the intended account and project list before writing. Reuse the verified Capy — Product Design project or create it once. Record its ID. Inspect available tools and prefer V2 on a compatible project.
4. For existing UI, follow code-to-design with extract-static-html and extract-design-md. Use synthetic private states. Strip scripts, credentials, private data and personal identifiers before upload. Preserve semantic HTML and embedded assets. Keep original QA images local. For new work use generate-design after the preceding review gates.
5. Use manage-design-system and upload-to-stitch. On V2 save the design file and screens with file_save, then use canvas_add once per new visible artifact. Use the official large-file uploader when needed. Verify each item via canvas_list and file_get or equivalent. Record quota before and after batches if exposed. On interruption resume missing items by ID and content digest. Never overwrite a reviewed revision.
6. Link prototype entry points and show error, recovery, empty and loading states. Where an interaction cannot be simulated, pair before and after screens with testable behavior. Run the [review checklist](design-review-checklist.md).

## Project groups and gates

Use sections when available, otherwise prefix screen names with the group, review ID, revision, state, theme and viewport.

| Groups | What belongs here |
| --- | --- |
| 00 · Overview & Review Queue | Scope, current revision, links and decisions |
| 01 · Foundations / 02 · Components / 03 · Patterns / 04 · User Flows | DS-01, based on the approved baseline |
| 10 · Portfolio / 11 · Project Case Studies / 12 · Capy Toolbox / 13 · Saved Places | Baseline and current feature designs |
| 90 · Approved Designs / 99 · Archive | Approved references and superseded revisions |

BL-01 and DS-01 are approved references. Review each new design and its exact revision before implementation.

## Snapshot and decision

- Store sanitized HTML, required assets, fixture previews, QA and the matching DESIGN.md on local `hieutc/design-archive`. Keep this branch separate from production and the lab. Use immutable commits. Verify restoration in an empty directory and compare file digests.
- Under `docs/design/reviews/` record ID, revision, scope, source commit, archive commit, project and screen IDs, Stitch links, prototype entry points, QA evidence, blockers and status. Mark incomplete uploads Draft. Once verified, send the exact Stitch link and revision in chat for review.
- The owner reviews on Stitch, then confirms once in chat, for example **Duyệt SP-001-B v2**. Record the decision reference and date. Immediately before implementation planning and coding compare the reviewed scope, content and prototype with the archived revision. Require an unambiguous match. Missing approval, unverified uploads, changed content or unavailable verification blocks implementation. Any design change requires a new revision and fresh approval. On quota exhaustion preserve progress and resume on Stitch.
- After approval, use a dated implementation plan for multi-step work. Branch from the correct base. Compare Playwright results with the approved revision. Fix implementation mismatches and reopen design changes for review. Return verified work to the original base only. Keep experiments off main.

# Agent Guidance

## Purpose

Tran Chi Hieu's web app has three modules.

- `/` and `/projects/[slug]` - BI/Data portfolio and project case studies.
- `/toolbox` and `/toolbox/connect` - Capy Toolbox catalog and access flows.
- `/places` - private AI place finder using saved Google Maps places.

## Before implementing a product change

- Follow the [Stitch workflow](docs/ai/stitch-workflow.md) for UI, visible copy, features, interactions, motion and user flows, including sandbox experiments.
- Read [DESIGN.md](DESIGN.md). Before implementation planning or coding, verify the owner reviewed on Stitch and approved the exact scope and Stitch revision in chat. Pause on missing, stale or unverifiable evidence. Reopen any changed design.
- Technical maintenance is exempt only when the user experience stays unchanged. Use the [review checklist](docs/ai/design-review-checklist.md) for handoff and QA.
- Keep approved designs on Stitch. Record review links and test evidence in Git. Do not commit private data or local design archives.

## Working Rules

- For new update work, create a short-lived branch before editing, using the `hieutc/` prefix unless the user asks for a different branch name.
- Once the update is complete and verified, merge the branch back into the original base branch.
- Preserve behavior during structural refactors unless the user explicitly asks for product changes.
- Keep changes surgical: do not redesign UI, alter copy, or remove features while doing architecture cleanup.
- Update docs in the same change when structure, paths, env vars, or workflows change.
- Treat `src/content/portfolio-content.json` as the source of truth for portfolio content and homepage copy.
- Treat `content/projects/` as the source workspace for project case-study material.

## Current Structure

- `src/app/` - Next.js App Router routes, layouts, API routes, and `globals.css`.
- `src/features/portfolio/` - portfolio-specific components.
- `src/features/toolbox/` - catalog, access and integration logic.
- `src/features/places/` - places-specific UI, services, and types.
- `src/shared/ui/` - reusable UI primitives and shared visual components.
- `src/shared/lib/` - generic utilities.
- `src/content/` - runtime content imported by app code.
- `docs/ai/` - architecture, design-system, and implementation notes for agents.
- `docs/design/` - current design references and comparison briefs. Check approval status before using any brief.

## Development Checks

Run the narrowest useful checks while iterating, then before completion run:

```bash
npm run lint
npm run build
PLACES_E2E=1 npm test
npm run test:toolbox
npm run test:places
```

Run `npm run test:visual` when UI, layout, animation, or screenshot baselines may be affected.

For every UI, layout, or animation update, use Playwright to verify the actual rendered page and intended interactions before completion.

## Key References

- `docs/ai/architecture.md` - routes, data flow, env vars, and module boundaries.
- `docs/ai/design-system.md` - visual tokens and UI conventions.
- `docs/ai/implementation-notes.md` - Next.js, Tailwind, Framer Motion, and testing gotchas.

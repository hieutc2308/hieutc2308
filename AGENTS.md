# Agent Guidance

## Purpose

This is a personal web app for Tran Chi Hieu. It has two user-facing modules:

- `/` - BI/Data portfolio homepage with animated sections and project case-study links.
- `/places` - private AI place finder using saved Google Maps places.

## Working Rules

- For new update work, create a short-lived branch before editing, using the `hieutc/` prefix unless the user asks for a different branch name.
- Once the update is complete and verified, merge the branch back into the original base branch.
- Preserve behavior during structural refactors unless the user explicitly asks for product changes.
- Keep changes surgical: do not redesign UI, alter copy, or remove features while doing architecture cleanup.
- Update docs in the same change when structure, paths, env vars, or workflows change.
- Treat `src/content/portfolio-content.json` as the source of truth for portfolio content and homepage copy.
- Treat `content/projects/` as the source workspace for project case-study material.
- Do not use em dashes (` - `) in any user-facing content, including portfolio copy, project case studies, metadata, and documentation. Rewrite with commas, colons, parentheses, or separate sentences instead.

## Current Structure

- `src/app/` - Next.js App Router routes, layouts, API routes, and `globals.css`.
- `src/features/portfolio/` - portfolio-specific components.
- `src/features/places/` - places-specific UI, services, and types.
- `src/shared/ui/` - reusable UI primitives and shared visual components.
- `src/shared/lib/` - generic utilities.
- `src/content/` - runtime content imported by app code.
- `docs/ai/` - architecture, design-system, and implementation notes for agents.

## Development Checks

Run the narrowest useful checks while iterating, then before completion run:

```bash
npm run lint
npm run build
npm test
```

Run `npm run test:visual` when UI, layout, animation, or screenshot baselines may be affected.

For every UI, layout, or animation update, use Playwright to verify the actual rendered page and intended interactions before completion.

## Key References

- `docs/ai/architecture.md` - routes, data flow, env vars, and module boundaries.
- `docs/ai/design-system.md` - visual tokens and UI conventions.
- `docs/ai/implementation-notes.md` - Next.js, Tailwind, Framer Motion, and testing gotchas.

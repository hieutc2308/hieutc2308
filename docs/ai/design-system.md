# Design System

## Theme

Dark is the default. The portfolio, case studies, Toolbox, and Saved Places share the Light/Dark control in the navigation. The browser saves the choice and applies it before painting, including on the Places PIN screen.

Dark uses a near-black canvas, zinc surfaces and a blue accent. Light uses a cool gray canvas, white cards, dark blue-gray text and a deeper blue accent. The light About section uses a bento arrangement with the same biography and headline metrics as dark.

The portfolio should present Hieu as a decision-grade analytics operator, not as a generic developer portfolio. Prioritize proof: business area, executive question, governed architecture, measured outcome, delivery role, and source-backed project evidence.

## Tokens

| Role | Dark | Light |
| --- | --- | --- |
| Background | `#09090b` | `#f6f7f9` |
| Card | `#18181b` | `#ffffff` |
| Elevated surface | `#27272a` | `#e9edf4` |
| Border | `rgba(255,255,255,0.08)` | `#dde3ed` |
| Primary text | `#fafafa` | `#172033` |
| Secondary text | `#a1a1aa` | `#526174` |
| Muted text | `#71717a` | `#526174` |
| Accent | `#3B82F6` | `#245acb` |
| Accent soft | `#60A5FA` | `#1d4ed8` |
| Strong border | `rgba(255,255,255,0.14)` | `#c3cbd8` |
| Font | Inter via `next/font/google` | Inter via `next/font/google` |

Use semantic CSS aliases in `src/app/globals.css` when a value becomes repeated across components. Keep aliases aligned with the canonical values above instead of introducing new colors.

## Component Conventions

- Use `text-zinc-300` for long-form body copy.
- Use blue only for section labels, primary CTAs, project numbers, selected/active chips, and focused interactive accents.
- Keep cards on neutral surfaces with restrained blue highlights. Projects and Toolbox share the same card border, highlight, corner radius, and hover treatment.
- Keep cards outcome-led: a card should carry evidence, state, or a clear action, not generic decoration.
- Project cards should show number, business area, title, description, outcome, stack, and case-study affordance.
- Project detail pages should keep the executive case-study structure: thesis, evidence cards, stack, executive question, architecture, measured outcome, role/delivery, and document/meta sidebar.
- Keep section spacing at `py-24 md:py-32` unless a specific layout requires otherwise.
- Use shared icons from `src/shared/ui/icons.tsx` for GitHub, LinkedIn, Gmail, Next.js, Tailwind, and Vercel.
- Use `rounded-2xl` for major cards and `rounded-full` for pills/icon buttons.
- Keep section content near `max-w-6xl`; use narrower measures only for long text.
- Hide section navigation below `md` so mobile hero/content is not crowded.
- Keep tech tags as small neutral zinc pills with subtle borders.
- Do not add `bg-background` to page-level `<main>` elements; it blocks the fixed global grid.
- For `/places`, preserve the full interaction surface: PIN gate, prompt input, history chips, loading state, error state, empty state, and carousel active/inactive states.
- Do not use emoji as feature or state icons; use lucide icons or existing shared brand icons.

## Motion

- Framer Motion section entrances should be purposeful and one-time.
- Use `src/shared/ui/motion.ts` for section reveal timing: a visible 16px upward reveal, 550ms duration, and the shared `MOTION_EASE` curve. Apply it to every portfolio section except the Hero.
- Use spring motion only for direct state changes such as expanding the top navigation.
- Keep ambient motion to one meaningful effect per viewport. Grid, section labels, skills nodes, and testimonial cards should remain still until the user interacts.
- Avoid hiding SSR content behind client-only animation state.
- Keep hover transitions short, usually `duration-200`.
- Shadows are earned by interaction. Use deep shadows for project hover/elevated overlays, not as default decoration.
- Respect `prefers-reduced-motion`; disable shine, large transitions, and repeated decorative motion where possible.
- Preserve accessibility labels for navigation controls and icon links.

## Anti-Patterns

- Do not flood the canvas with blue gradients or add purple/warm multi-hue effects.
- Do not replace the executive BI posture with generic code/editor motifs.
- Do not invent metrics. Use source-backed values or honest placeholders.
- Do not collapse mobile into a shrunken desktop view; simplify into readable matrices or stacked controls.

# Design System

## Theme

The product is always dark mode. The visual language is a restrained executive cockpit portfolio: near-black canvas, zinc surfaces, a single blue accent, high readability, dense evidence modules, and controlled motion.

The portfolio should present Hieu as a decision-grade analytics operator, not as a generic developer portfolio. Prioritize proof: business area, executive question, governed architecture, measured outcome, delivery role, and source-backed project evidence.

## Tokens

| Role | Value |
| --- | --- |
| Background | `#09090b` |
| Card | `#18181b` |
| Elevated surface | `#27272a` |
| Border | `rgba(255,255,255,0.08)` |
| Primary text | `#fafafa` |
| Secondary text | `#a1a1aa` |
| Muted text | `#71717a` |
| Accent | `#3B82F6` |
| Accent soft | `#60A5FA` |
| Strong border | `rgba(255,255,255,0.14)` |
| Font | Inter via `next/font/google` |

Use semantic CSS aliases in `src/app/globals.css` when a value becomes repeated across components. Keep aliases aligned with the canonical values above instead of introducing new colors.

## Component Conventions

- Use `text-zinc-300` for long-form body copy.
- Use blue only for section labels, primary CTAs, project numbers, selected/active chips, and focused interactive accents.
- Keep cards on neutral zinc surfaces; avoid multi-hue gradients.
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

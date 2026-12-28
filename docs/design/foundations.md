# Foundations for the baseline

The following mapping describes the current site. Stitch names are proposed for the library review. Use [DESIGN.md](../../DESIGN.md) and [globals.css](../../src/app/globals.css) to populate Dark and Light modes. Bind semantic variables to primitives so a theme change updates all instances.

| Stitch role | CSS bindings in order |
| --- | --- |
| Surface / Canvas, Card, Elevated, Hover | `--surface-canvas`, `--surface-card`, `--surface-elevated`, `--surface-hover` |
| Text / Primary, Secondary, Muted | `--text-primary`, `--text-secondary`, `--text-muted` |
| Action / Blue, Blue soft, Focus | `--accent-blue`, `--accent-blue-soft`, `--ring` |
| Border / Subtle, Strong, Input | `--border-subtle`, `--border-strong`, `--input` |
| Grid / Line | `--grid-stroke` |
| Radius / Control, Card | `--radius-lg` and `--radius-2xl` at 10 and 18 px with a 16 px root |

- Dark is the default. The saved `portfolio-theme` preference applies before paint. Match the light overrides on the same frame. Blue actions use `--primary`. Check the theme-specific `--accent` surface separately.
- Use Inter for body and headings. Capture computed size, weight, line height and tracking for each rendered style. The tracking aliases are −5% for headings and −2% for body. Preserve local overrides.
- Keep [Global Grid](../../src/shared/ui/global-grid.tsx) behind the content, fixed with a 40 px tile. Use a centered `max-w-6xl` section where applicable, with `py-24 md:py-32`. Preserve transparent page backgrounds.
- Match [section reveals](../../src/shared/ui/motion.ts) at 16 px up, 550 ms, cubic-bezier(0.22, 1, 0.36, 1), opacity 1 throughout. Keep the separate CSS `--ease-smooth` curve for its existing uses. Card hover takes 200 ms. Include a reduced-motion state in flow review.

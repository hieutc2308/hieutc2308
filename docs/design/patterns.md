# Baseline capture matrix

Record the commit, route, fixture, viewport, theme and entry state on each Stitch frame. Match the live app before considering improvements. Start at 375 × 812, 768 × 1024 and 1280 × 800. Check both sides of any breakpoint that changes layout. Compare Dark and Light independently.

| Area | Sequence to reproduce | Check on narrow screens |
| --- | --- | --- |
| Portfolio | Hero → sections → project → browser Back. Toggle theme and reload | Hidden section navigation, section order, About layout and restored scroll |
| Project | Summary → evidence → role and delivery → portfolio | Sidebar reflow, readable evidence and accessible return link |
| Toolbox | Shortlist → filter → details → close. Map PIN, catalog and connect separately with fixtures | Filter wrapping, scrolling in details and restored focus |
| Saved Places | PIN → search → pending → results → select a card → Maps. Restore history and lock | Prompt wrapping, history overflow, active card and previous/next controls |

Capture empty and failure branches alongside the successful path. Use synthetic requests for gated screens and label any uncaptured state. Do not put real access credentials into a prototype.

The existing [visual tests](../../tests/visual) cover home and project views. Use [functional tests](../../tests/functional) for route and interaction examples. See the [baseline review](reviews/BL-01-v1.md) for the separate Toolbox and Places captures. Preserve the existing screenshot baselines during this inventory.

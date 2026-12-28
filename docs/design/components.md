# Component inventory for library review

Start with these existing React sources. Name Stitch properties after the corresponding variant and size props. Bind colors to the [theme modes](foundations.md). Use responsive layout, content-sized labels, flexible text regions and fixed icon slots. Verify with long Vietnamese and English labels before publishing a variant.

| Component | Implementation | Variants and states to capture |
| --- | --- | --- |
| Button | [button.tsx](../../src/shared/ui/button.tsx) | default, outline, secondary, ghost, destructive, link. Check text and icon sizes, focus and disabled |
| Badge and Card | [badge.tsx](../../src/shared/ui/badge.tsx), [card.tsx](../../src/shared/ui/card.tsx) | Status text, header, content and optional footer |
| Showcase | [showcase-card.tsx](../../src/shared/ui/showcase-card.tsx) | Project and Toolbox content slots share border, glow, arrow, hover shadow and keyboard outline |
| Navigation | [section-nav.tsx](../../src/shared/ui/section-nav.tsx), [theme-toggle.tsx](../../src/shared/ui/theme-toggle.tsx) | Active section, desktop visibility and theme choice |
| Access | [pin-form.tsx](../../src/shared/ui/pin-form.tsx) | Empty, filled, submitting, invalid and optional cancellation |
| Prompt | [PromptBox](../../src/shared/ui/chatgpt-prompt-input.tsx), [PlaceSearch](../../src/features/places/components/PlaceSearch.tsx) | Empty, typed, pending and history selection |
| Place results | [ResultCarousel](../../src/features/places/components/ResultCarousel.tsx) | Active and adjacent cards, directions link, loading, empty and failure |
| Tool details | [ToolboxDetails](../../src/features/toolbox/components/ToolboxDetails.tsx) | Radix dialog, overlay, loading, content, error, close and focus return |

Use [shared brand icons](../../src/shared/ui/icons.tsx) for GitHub, LinkedIn, Gmail, Next.js, Tailwind and Vercel. Project cards include the project number, business area, title, description, measured outcome, stack and detail link.

Document the React path, usage boundaries and any local overrides on each component set. Validate instances on the baseline pages before treating them as reusable. The lab's itinerary and chat compositions stay experimental until individually reviewed.

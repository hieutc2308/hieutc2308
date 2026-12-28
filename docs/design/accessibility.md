# Accessibility review

Treat these checks as acceptance criteria. Record existing gaps separately on the baseline review.

- **Keyboard.** Follow the visual order with Tab and Shift+Tab. Show focus on links, icon buttons, chips and carousel controls. Exercise Enter and Space where appropriate. Escape should close a dialog and return focus to its trigger.
- **State.** Label controls by purpose. Check PIN errors, search progress and result counts with assistive technology. Avoid announcing every streamed token. Keep focus stable when a result changes.
- **Contrast.** Test actual composited foreground and background pairs in both modes. Target 4.5:1 for normal text and 3:1 for large text and essential control boundaries. Review muted zinc on dark surfaces and white text on blue. Identify selections and errors with more than color.
- **Reflow and motion.** Test long labels at 200% zoom, a narrow viewport and reduced motion. The user should be able to read the page before animation and reach every action without hover.
- **Itineraries.** Prototype buttons or a day selector for every drag action. Check touch and keyboard moves, announce the new day and position, and keep focus on the moved item.

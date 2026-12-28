# Design review checklist

Use one copy per review scope, including each sandbox option. See the [workflow and evidence fields](stitch-workflow.md).

## Before review

- [ ] Record the source commit, feature goal, boundaries, expected outcomes and route.
- [ ] Verify the Stitch account, project, screen IDs, links and read-back of uploaded content.
- [ ] Link the version, frames and working prototype start points on the review queue.
- [ ] Check desktop, mobile, important breakpoint transitions and both themes. Cover long copy and [keyboard access](../design/accessibility.md).
- [ ] Demonstrate the main task, back/cancel, pending, failure, empty and retry paths as applicable. Replace private data with fixtures.

## Before implementation planning and code

- [ ] Verify the sanitized archive commit, source, exact scope and successful restore. Match the live Stitch revision to the snapshot.
- [ ] Verify the owner reviewed on Stitch and confirmed **Duyệt** in chat for that ID and revision. Record the decision date and reference.
- [ ] Check that the reviewed nodes, prototype, visible copy and behavior are unchanged and that no blocking feedback remains. Reopen review for any difference or missing evidence.

## Before merging

- [ ] Compare actual Playwright captures against approved frames at matching widths, themes, fonts and fixture states. Exercise real interactions and reduced motion.
- [ ] Run lint, build, functional, Toolbox and visual checks for the app. Use the lab's own commands for sandbox changes and exercise those flows in Playwright too.
- [ ] Investigate differences before accepting any screenshot change. Fix code deviations, seek fresh approval for design changes and retain the original baseline during technical work.
- [ ] Attach test results and commit references. Check the target branch. Keep sandbox code and dependencies off `main`.

# Implementation plan — Three Favorites drawing

## Objective and context

Hosts need reliable household entry, revealing and recovery in a browser tab. [Local PRD](tasks/prd-drawing-interface-refactor.md) · [master PRD](../design-system/tasks/prd-frontend-architecture-modernization.md) · revision 6, scope APP-009. Local comparison base — draw-names on codex/frontend-refactor at 3ad474564739938a16f15187375afe954aa8af52.

Preserve brand, routes, public contracts, existing supported data and security boundaries. Exclude unrelated upgrades, backend rewrites, new auth behavior, production checks, publication, deployments and changes to game or optimization rules. Keep existing work and evidence intact. No universal framework, store, form library or visual theme.

## Execution readiness

Unattended readiness: ready

**Revision 6 evidence** — Node syntax check and 14 tests passed.

**Runtime selection** — On Galena use `export PATH="$HOME/Repositories/design-system/.tools/bin:$HOME/.nvm/versions/node/v26.15.1/bin:$HOME/.bun/bin:$PATH"` for the verified npm 12.2.3 launcher, Node 26.15.1 and Bun 1.5.0. Keep retired runtimes removed.

## Galena browser verification

Only Brave and native Safari count for this refactor. Run the same safe scenarios in both at narrow and wide sizes. Record the browser version, viewport, inputs, state and result independently. Earlier browser evidence is historical and does not qualify this pair. Disable automatic fallback in the harness. Keep keyboard, focus, status, interruption, recovery, accessibility and responsive checks. Use touch, forced colors and motion settings where supported and report missing coverage explicitly. Keep secure cookies and use trusted local HTTPS for private journeys when required.

- Brave — configure Playwright with executablePath `/Applications/Brave Browser.app/Contents/MacOS/Brave Browser` and an isolated profile. Four design-system smoke cases passed on Galena with Brave 159.1.101.66. Other applications still require their own runs.
- Safari — use /usr/bin/safaridriver on loopback. Close the owned W3C session after each run. Following the approved setup Safari 27.2 passed the same four scenarios. Both browsers activated Check with Enter, exposed a visible Ready button, avoided horizontal overflow and reported zero axe violations in main on Vite and Next at 480 and 1280 CSS pixels. These results qualify the harness only.

Before running browser scripts, the first affected story must adapt existing browser-specific launchers or supply equivalent automation for these two targets. US-004 owns the complete paired result. A single passing target cannot close the gate.

Revision 6 · Local preparation complete. Recheck group E at launch. [Portfolio authority and scope](../design-system/tasks/plan-frontend-architecture-modernization.md)

Historical qualification — Node 26.13.1. All 14 tests passed. The previous offline browser check loaded index.html offline and populated three sample households with session storage. Keep storage denial and interrupted drawing as product acceptance.

**Authority** — The user approved groups A–F in revision 3 for preparation and the bounded changes specified for later implementation. The revised Brave and Safari scope supersedes prior browser selection. No repeated approval for unchanged scope. Implementation awaits an explicit launch, which covers scoped local commits. No publication, push, release, deployment or production changes.

**Runtime** — Codex on macOS arm64. The active dotfiles workspace required per-command escalation outside its write roots. Group E was verified for preparation through noninteractive automated review. Branch and HEAD matched, Git author identity resolved, the index was unstaged and unlocked, worktree and Git metadata were writable, and git add --dry-run succeeded. Browser and test processes ran without further prompts after Safari setup. Readiness depends on continued noninteractive access. Stop if manual intervention becomes mandatory. At launch confirm the target and its Git metadata are writable under the active policy, local test processes and tools can run without human prompts, and independent reviewer and follow-up support remain available. Never disable controls. Recheck branch, HEAD, staged state and ownership of prepared files before starting. Keep unrelated work outside the candidate.


## Approach and dependencies

Independent of React package delivery. Dependency edges below follow data or component ownership. Independent stories can proceed separately once qualified. US-004 owns all combined behavior and recovery. Keep tests with features and protect the original business rules throughout.

### US-000 — Dependency baseline
- [x] Story complete
- Priority: 0
- Depends on: none
- Requirements: FR-014 and consolidated proposal F. Tooling evidence above describes the original baseline. Approved A–F scope applies. Recheck the version matrix at launch.
- Relevant paths: Existing Node test runner only. Preserve local workspace references.
- Recommended agent: @reviewer for early independent review of compatibility and lock changes.
- Review risk: High. Common runtime changes can invalidate every downstream check.

#### Acceptance criteria
- [x] Target Node 26.15.1 only. Keep browser execution free of new packages. Verify the existing Node tests under the shared runtime.
- [x] Compare the existing full gate against the pinned candidate in isolation before mixing in UI changes. Use the same safe fixtures, preserve strict checks and report pre-existing failures. For new packages use the scaffold smoke checks until the product gate exists.
- [x] Where applicable, regenerate only the native lock and verify a clean bun install --frozen-lockfile or npm ci in an isolated checkout. Check declared versus resolved versions, peer compatibility and the project checks listed below. Keep the upgrade independently reversible. No implicit engine, service or production changes.


### US-001 — Session restoration
- [x] Story complete
- Priority: 1
- Depends on: US-000
- Requirements: APP-009.1
- Relevant paths: app.js, draw.js, holiday.js, style.css, index.html
- Recommended agent: @reviewer for independent assessment. Main session owns implementation.
- Review risk: Routine scoped interaction. Perform staged self-review.

#### Acceptance criteria
- [x] Keep a single session model. Validate households, matches, position and furthest reveal before restoration. Keep storage failures visible.
- [x] Load valid, malformed and inconsistent sessions and deny storage. Verify safe recovery, unique permitted matches and exactly three gifts per participant.
- [x] Add automated coverage for this fixture and run `node --test draw.test.js carols.test.js`. Apply the rendered procedure for visible changes.

### US-002 — Turn transitions
- [x] Story complete
- Priority: 2
- Depends on: US-001
- Requirements: APP-009.2
- Relevant paths: app.js, draw.js, holiday.js, style.css, index.html
- Recommended agent: @reviewer for independent assessment. Main session owns implementation.
- Review risk: Routine scoped interaction. Perform staged self-review.

#### Acceptance criteria
- [x] Coordinate cancellation, lid animation, announcements and tally. Preserve matching rules and previous-turn review.
- [x] Advance rapidly then go back during a reveal. Verify no stale announcements, repeat celebration or change of matches on reload.
- [x] Add automated coverage for this fixture and run `node --test draw.test.js carols.test.js`. Apply the rendered procedure for visible changes.

### US-003 — Host controls
- [x] Story complete
- Priority: 3
- Depends on: US-000
- Requirements: APP-009.3
- Relevant paths: app.js, draw.js, holiday.js, style.css, index.html
- Recommended agent: @reviewer for independent assessment. Main session owns implementation.
- Review risk: Routine scoped interaction. Perform staged self-review.

#### Acceptance criteria
- [x] Preserve seasonal identity, motion preference and confirmations. Keep long names readable and active control geometry fixed.
- [x] Run sample households with long names, keyboard activation and reduced motion. Verify full results and usable setup after confirmation.
- [x] Add automated coverage for this fixture and run `node --test draw.test.js carols.test.js`. Apply the rendered procedure for visible changes.

### US-004 — Integrated acceptance
- [x] Story complete
- Priority: 4
- Depends on: US-000, US-001, US-002, US-003
- Requirements: APP-009.1–3, FR-014 and all listed FR and VR criteria
- Relevant paths: app.js, draw.js, holiday.js, style.css, index.html
- Recommended agent: @reviewer for independent assessment. Main session owns implementation.
- Review risk: High due to shared contracts, state integrity or integration. Require independent staged review.

#### Acceptance criteria
- [x] Verify all three scenarios end to end with the same candidate and applicable shared requirements. Preserve previous successful flows while exercising the documented failures.
- [x] style.css translates the entire active button by 2px. Move the face inside a stable target. Check the focused row without shadows and cancel obsolete reveal timers when motion changes. Repeat the source audit in the running product and assert the specified recovery and interface outcomes.
- [x] Run the full gate and rendered procedure below. Require independent integrated review against the confirmed base before scoped local delivery.

## Verification and coverage

US-000 owns FR-014. US-001 through US-003 own their respective PRD scenarios, including fixture automation. US-004 owns the combined outcome, module boundaries, regression checks and every applicable master gate. Inspect imports and changed consumers for cycles, duplicated state and client exposure. Use synthetic inputs and fake external transports. Require the expected observable results above, green project checks and independent review. Preserve failures.

Full local gate

```sh
node --test draw.test.js carols.test.js
```

Apply the paired Brave and Safari procedure to the local index.html file. Replay the same fixture narrow and wide, with zoom, keyboard, touch, forced colors, reduced motion and supported themes. Check roles, focus, status counts, bounds, computed contrast and snapshots. Exercise press, drag-off, cancelled transitions and fallback fonts as applicable. Use verify-interface for rendered evidence.

Where corners share tight paired edges, derive the inner radius as max(0, outer radius − actual inset). Include the border, padding and intervening offsets once per axis. Measure the rendered curves at each density. Keep independent wide gaps, squares and pills intentional. Preserve readable solid surfaces without blur. Check gradients over busy imagery and keep optional texture clear of text.

Keep the hit box, focus ring and accessible name stable. Move a child face for press depth, reserve one icon slot and keep text sharp. Announce confirmed results once. Cancel old timers and ignore superseded responses. Handle drag-off, keyboard release and interrupted transitions without waiting for transitionend. Use immediate reduced-motion states. Show real progress or an indeterminate state. Avoid hiding essential controls behind hover.

Inspect grid track and child minimum widths, loaded and fallback fonts, aligned numeric baselines, sticky controls and mobile keyboard clearance. Use growing minimum heights where content expands. Compare equivalent data with and without decoration. Apply these checks only where relevant. Example animation timings and decorative effects are optional.

Shared scope — FR-005, FR-007, FR-012, FR-013. Verification references VR-001 through VR-015 as applicable in the local PRD. Each story maps to its same-numbered requirement or integrated verification. All prerequisites precede consumers, no dangling or cyclic edges. Execution readiness remains separate from coverage.

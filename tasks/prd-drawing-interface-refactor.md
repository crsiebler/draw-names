# Three Favorites drawing

APP-009 · approved requirements revision 2 · [portfolio requirements](../../design-system/tasks/prd-frontend-architecture-modernization.md)

## Problem and scope

Hosts need reliable household entry, revealing and recovery in a browser tab. Design system adoption — Optional tokens only.

## Source audit

Inspected app.js, draw.js, holiday.js, style.css, index.html. style.css translates the entire active button by 2px. Move the face inside a stable target. Check the focused row without shadows and cancel obsolete reveal timers when motion changes. These are source observations and risks. Visual effects and runtime behavior require rendered evidence.

## Required outcomes

### APP-009.1 — Session restoration

Keep a single session model. Validate households, matches, position and furthest reveal before restoration. Keep storage failures visible.

**Acceptance** — Load valid, malformed and inconsistent sessions and deny storage. Verify safe recovery, unique permitted matches and exactly three gifts per participant.

### APP-009.2 — Turn transitions

Coordinate cancellation, lid animation, announcements and tally. Preserve matching rules and previous-turn review.

**Acceptance** — Advance rapidly then go back during a reveal. Verify no stale announcements, repeat celebration or change of matches on reload.

### APP-009.3 — Host controls

Preserve seasonal identity, motion preference and confirmations. Keep long names readable and active control geometry fixed.

**Acceptance** — Run sample households with long names, keyboard activation and reduced motion. Verify full results and usable setup after confirmation.

## Shared constraints

Apply the following within the affected features and supported platforms.

**FR-005** Keep complex or shared rules pure and testable without rendering. Isolate network, database and storage adapters. One owner per compatible contract. Keep small features simple.

**FR-007** Give each value one owner. Use local state for interactions, reducers for coupled transitions, Context for scoped dependencies, URL for shareable filters, refs for imperative handles and pure selectors for derived data. Keep server records authoritative. Bind results to inputs, clean up subscriptions and timers, reject stale responses and reset at identity boundaries.

**FR-012** Use WCAG 2.2 AA for affected web interfaces. Check normal text 4.5:1, large text and essential non-text UI 3:1, 24 CSS pixel minimum targets and 320 CSS pixel reflow with applicable exceptions. Verify names, roles, announcements, unobscured focus, keyboard access, touch alternatives and reduced motion. Use native equivalents in Godot.

**FR-013** Give each decision a primary action. Separate destructive controls. Preserve reading order, long text, zoom, table relationships, discoverable overflow and responsive reachability. Use spacing, borders and elevation consistently. Keep essential feedback clear with effects disabled.

## Interface checks

Where corners share tight paired edges, derive the inner radius as max(0, outer radius − actual inset). Include the border, padding and intervening offsets once per axis. Measure the rendered curves at each density. Keep independent wide gaps, squares and pills intentional. Preserve readable solid surfaces without blur. Check gradients over busy imagery and keep optional texture clear of text.

Keep the hit box, focus ring and accessible name stable. Move a child face for press depth, reserve one icon slot and keep text sharp. Announce confirmed results once. Cancel old timers and ignore superseded responses. Handle drag-off, keyboard release and interrupted transitions without waiting for transitionend. Use immediate reduced-motion states. Show real progress or an indeterminate state. Avoid hiding essential controls behind hover.

Inspect grid track and child minimum widths, loaded and fallback fonts, aligned numeric baselines, sticky controls and mobile keyboard clearance. Use growing minimum heights where content expands. Compare equivalent data with and without decoration. Apply these checks only where relevant. Example animation timings and decorative effects are optional.

## Success and exclusions

All three scenarios must pass together with applicable shared checks. Preserve brand, routes, public contracts, existing supported data and security boundaries. Exclude unrelated upgrades, backend rewrites, new auth behavior, production checks, publication, deployments and changes to game or optimization rules. Keep existing work and evidence intact. No universal framework, store, form library or visual theme.

- Preserve regressions and assertions
- Test rules and boundary data
- Exercise pending, failure, interruption and recovery
- Verify shared controls and accessibility
- Compare narrow and wide browser flows
- Check focus, keyboard and dismissal
- Compare themes and reduced motion
- Exercise denied and malformed storage and restoration
- Simulate delays, rejections and reversed responses
- Compare authorized and denied identities in isolation
- Independent integrated review against the recorded base

## FR-014 — Dependency alignment

Align each shared technology at an exact stable version across approved consumers. Use the reviewed registry snapshot in the portfolio plan. Keep library peer compatibility ranges, local workspace links and platform-specific packages distinct from application pins. Preserve independent lockfiles and enforce clean frozen installation. Resolve compatibility conflicts explicitly, document any exception with a condition for removal, and preserve lint, accessibility, security, runtime and data contracts. No blanket transitive overrides. A dependency upgrade needs isolated before/after evidence and rollback independent of feature changes. Use Node for tests only and preserve the offline, package-free browser application.

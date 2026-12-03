# Project Instructions

## Project
Smart Campus room availability checker.
Fictional room catalog, fictional bookings, a fixed current time, and
availability decisions only. Assignment 04 extends the single-room
prototype to multiple rooms with capacity and equipment filtering.

## Current Structure
- src/App.tsx: main React UI; holds form state and calls
  checkAvailability inside useMemo.
- src/utils/availability.ts: Booking type, AvailabilityInput,
  AvailabilityResult, minutesToLabel, intervalsOverlap, and
  checkAvailability.
- src/data/fixtures.ts: ROOM_NAME, CURRENT_TIME (540), and
  EXISTING_BOOKINGS. Type-only import of Booking from
  src/utils/availability.
- src/components/TimeInput.tsx: time entry with local formatting.
- src/components/Timeline.tsx: 24-hour timeline visualization.
- src/components/ResultPanel.tsx: available/unavailable decision panel.
- tests/availability.test.ts: 14 regression tests covering AC1-AC5
  and determinism.
- tsconfig.test.json: isolated compile config for source and tests.
- scripts/fix-test-imports.mjs: post-compile import-extension fixer
  using Node built-ins only.

## Planned Modules (Assignment 04)
- src/types/room.ts: Room type (id, name, capacity, equipment,
  blocked, bookings). Reuses the existing Booking type from
  src/utils/availability.ts.
- src/utils/roomFiltering.ts: pure filtering functions for capacity,
  equipment, and room-meets-rules checks. Separate from
  checkAvailability.
- src/data/fixtures.ts: expanded to export a ROOMS array of at least
  four fictional rooms, each with its own bookings. CURRENT_TIME
  remains 540.

## Acceptance Criteria
- AC1: Accept only valid same-day intervals: 0 <= start < end <= 1440,
  with start strictly after the supplied current time.
- AC2: Reject durations longer than 120 minutes; exactly 120 is allowed.
- AC3: Reject requests when the room is blocked.
- AC4: Reject overlapping intervals; allow touching endpoints.
- AC5: Show a clear Available/Unavailable decision without modifying
  booking data.
- AC6: Preserve understandable feedback and responsive desktop/mobile
  usability.

Assignment 04 feature criteria:
- F1: Room capacity must be >= requested attendees.
- F2: A room must contain ALL selected equipment items.
- F3: A blocked room must never be reported as available.
- F4: Show a clear empty state when no rooms match.
- F5: Switching rooms must refresh or invalidate the availability
  result so stale results cannot remain.

The availability check must use the selected room's bookings.

## Engineering Rules
- Prefer pure functions and minimal changes.
- Use at most two patterns, only if justified by actual problems.
- Do not introduce Strategy, Adapter, or class hierarchies.
- Keep checkAvailability and its existing contract unchanged.
- Reuse the existing Booking type in Timeline instead of duplicating
  its structural type.
- Preserve function inputs, outputs, messages, and UI behavior except
  where Assignment 04 explicitly requires changes.
- Do not modify existing formatting behavior. minutesToLabel handles
  1440 as 24:00; the TimeInput formatter differs. Inspect both before
  any duplication reduction. Do not blindly merge or change behavior.
- List planned files before implementing changes.
- Review diffs before reporting completion.

## Duplication Reduction
A small, justified duplication reduction is allowed. Inspect the
formatting helpers first: minutesToLabel (src/utils/availability.ts)
handles 1440 as 24:00; minutesToTimeInput
(src/components/TimeInput.tsx) and the inline fmt
(src/components/ResultPanel.tsx) have different behavior. Do not
blindly merge helpers or change existing formatting behavior.

## Scope Restrictions
Use fictional data and a fixed current time. No login, payments,
live APIs, database, or saved reservations. Do not add dependencies
unless a concrete need is explained.

## Verification
Real commands (all currently passing):
- npm test: compiles source and tests via tsconfig.test.json, runs
  scripts/fix-test-imports.mjs, then node --test. Currently 14 tests.
- npm run build: vite production build.
- npm run lint: eslint.
- npm run typecheck: tsc --noEmit -p tsconfig.app.json.

Do not claim that build, lint, or typecheck are regression tests.
Do not claim unit tests prove responsive behavior. AC6 and F4 visible
empty-state verification require manual UI checks at desktop and
mobile widths.

Require actual execution evidence for every reported result.
Never invent successful results.

## Instruction Handling
Read this file explicitly when requested.
Do not claim it was automatically loaded.

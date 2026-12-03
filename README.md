# Smart Campus Room Availability Checker

Practice #12 baseline for Software Engineering Practice #13.

A prototype web application for checking meeting room availability across a
fictional campus room catalog. Users filter rooms by attendee count and
required equipment, select a room, and check whether a requested time slot
is available. No bookings are saved — all data is sample/fictional.

## Project scope

- Fictional room catalog with four rooms, each with its own capacity,
  equipment list, blocked status, and existing bookings.
- Fixed current time of 540 minutes (09:00) for all availability decisions.
- Capacity filtering (room capacity must be >= requested attendees).
- Equipment filtering (room must contain ALL selected equipment items).
- Per-room availability checks using the selected room's own bookings and
  blocked status.
- Room selection that preserves the current selection while it still matches,
  falls back to the first matching room when excluded, and shows an empty
  state when no rooms match.
- Stale-result prevention: changing the selected room, time, attendees, or
  equipment clears the previous availability decision.

## Setup

Use Node.js 22 and npm. Install dependencies from `package-lock.json`,
start the development server, and open the local URL printed by Vite.

```bash
npm ci
npm run dev
```

Run the baseline test suite from the project root with `npm test`.

## Reproduce the 121-minute validation

1. Leave the attendee count at `1` and equipment filters clear. Select
   **Study Room 101**.
2. Set **Start time** to `11:00` and **End time** to `13:01`.
3. Click **Check Availability**. The result reads **Unavailable** and shows
   “Booking cannot be longer than 120 minutes (2 hours).”

## Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Production build via Vite |
| `npm run preview` | Serve the production build locally after `npm run build` |
| `npm run lint` | ESLint across the project |
| `npm run typecheck` | TypeScript type checking (no emit) |
| `npm test` | Compile test config, rewrite imports, run all test files |

The test command compiles source and tests via `tsconfig.test.json`, runs
`scripts/fix-test-imports.mjs` to rewrite path aliases and add `.js`
extensions for Node ESM compatibility, then executes all files matching
`dist-test/tests/*.test.js` with the Node built-in test runner.

## Fixed time

The current time is fixed at 540 minutes (09:00). All availability decisions
use this value as the `currentTime` parameter to `checkAvailability`. This is
not configurable by the user.

## Room catalog

| ID | Name | Capacity | Equipment | Blocked | Bookings |
|---|---|---|---|---|---|
| room-101 | Study Room 101 | 4 | Whiteboard | No | 10:00–11:00 |
| room-102 | Study Room 102 | 8 | Whiteboard, Projector | No | 11:00–12:00 |
| room-103 | Computer Lab 103 | 20 | Whiteboard, Projector, Computers | Yes | (none) |
| room-104 | Seminar Room 104 | 12 | Whiteboard, Projector | No | 13:00–14:00 |

Blocked rooms remain visible in the room selector with a "Blocked" label but
can never be reported as available.

## Acceptance criteria coverage

### AC1–AC5 (original availability rules)

- **AC1**: Same-day intervals only. `0 <= start < end <= 1440`, with start
  strictly after the current time (540). Tested in `availability.test.ts`.
- **AC2**: Duration limit of 120 minutes. Exactly 120 is allowed; 121 is
  rejected. Tested in `availability.test.ts`.
- **AC3**: Blocked rooms are always unavailable. Tested in
  `availability.test.ts` and `integration.test.ts`.
- **AC4**: Overlapping intervals rejected; touching endpoints allowed.
  Tested in `availability.test.ts`.
- **AC5**: Availability decision produced without modifying booking data.
  Tested in `availability.test.ts` and `integration.test.ts`.

### F1–F5 (Assignment 04 feature criteria)

- **F1**: Room capacity >= attendees. Tested in `filtering.test.ts`.
- **F2**: All selected equipment required. Tested in `filtering.test.ts`.
- **F3**: Blocked rooms never available. Tested in `integration.test.ts`.
- **F4**: Empty state when no rooms match. Verified via manual UI checks
  (not automated).
- **F5**: Stale results cleared on room/time/attendee/equipment change.
  Selection reconciliation logic tested in `selection.test.ts` as a pure
  helper. The React `useEffect` that clears `checked` when the room ID
  becomes stale is not covered by automated tests.

### AC6 (responsive usability)

Responsive layout at desktop and mobile widths was verified via manual UI
inspection, not automated tests. The test suite does not prove responsive
behavior.

## Test files

| File | Tests | Coverage |
|---|---|---|
| `availability.test.ts` | 14 | AC1–AC5, determinism |
| `filtering.test.ts` | 14 | F1/F2: capacity, equipment, invalid attendees, immutability |
| `integration.test.ts` | 6 | Room-specific availability, blocking and booking immutability  |
| `selection.test.ts` | 5 | F5: room selection preservation, fallback, no-match |
| `formatting.test.ts` | 14 | formatMinutes, minutesToLabel, 1440 boundary |
| `validation.test.ts` | 8 | getAttendeesError: empty, valid, zero, negative, fractional, non-numeric |
| `room101-blocked.test.ts` | 1 | Study Room 101 is unavailable when blocked |
| **Total** | **62** | |

## Duplication metric

Before refactoring, the core time-conversion algorithm had three
independent implementations: in availability.ts, TimeInput.tsx
and ResultPanel.tsx.

After refactoring, one implementation remains in formatTime.ts.
minutesToLabel delegates to it and preserves the 1440 → 24:00
special case. Two redundant implementations were removed.

## Remaining limitations

- No database, authentication, or saved reservations. All data is fictional
  and in-memory.
- No live APIs or external services.
- UI checks (F4 empty state, F5 stale-result clearing, AC6 responsive
  layout) were performed manually and are not automated browser tests.
- The `useEffect` that clears `checked` when the selected room becomes stale
  is verified by code inspection, not by an executed behavioral test.
- The `fix-test-imports.mjs` script rewrites `@/` path aliases and adds `.js`
  extensions in compiled output for Node ESM compatibility. This is a build
  pipeline step, not a runtime dependency.
- ResultPanel display of `end=1440` changed from `00:00` to `24:00` as an
  intentional display correction during refactoring. This is a behavior
  change documented separately from the refactoring.

# Requirements: CubeSynk

## Functional requirements

| ID | Requirement | Priority | Acceptance criteria | Milestone |
|---|---|---|---|---|
| FR-01 | Read a full csTimer backup (JSON), including session names, puzzle and order, phases and reconstructions | Must | csTimer fixtures read losslessly; sessions without `sessionData` get a default name | v0.2 |
| FR-02 | Read a Twisty Timer backup (CSV), including categories and MBLD | Must | fixtures read; one session per Puzzle + Category | v0.2 |
| FR-03 | Read a NexusTimer backup (JSON), skipping solves with `isDeleted` | Must | fixtures read; deleted solves counted in the report | v0.2 |
| FR-04 | Detect the file format automatically | Must | each app's file recognized without user input; unknown files give a clear error | v0.2 |
| FR-05 | Canonical CubeSynk format (JSON), versioned, with a published JSON Schema | Must | schema validated in CI; documented on the docs site | v0.2 |
| FR-06 | Export to CubeSynk, csTimer, Twisty Timer and NexusTimer | Must | generated file is accepted by the target app (manual test recorded per app) and passes our own reader | v0.3 |
| FR-07 | Merge several files from different sources | Must | sessions from all files appear together | v0.3 |
| FR-08 | Remove duplicates when merging | Must | the same solve from two apps appears once; report shows how many were removed | v0.3 |
| FR-09 | Session mapping: rename, change puzzle, merge sessions, drop sessions | Must | changes reflected in the exported file | v0.3 |
| FR-10 | Preview: sessions, puzzle, solve count, date range, best and mean | Should | values match the source app on fixtures | v0.3 |
| FR-11 | Conversion report: what was converted, adjusted (e.g. +2) or lost in the target (e.g. phases in Twisty) | Must | report shown before download | v0.3 |
| FR-12 | Warning before downloading for csTimer: importing replaces csTimer's data | Must | visible warning that suggests merging first | v0.3 |
| FR-13 | `@cubesynk/core` library published on npm | Should | documented API; used by the web app | v0.4 |
| FR-14 | CLI `cubesynk convert/merge/inspect` | Could | commands documented and tested | v0.4 |
| FR-15 | Read CubeDesk (JSON) | Could | fixtures read | v0.4 |
| FR-16 | Filter by date range and puzzle before exporting | Could | filters applied to the exported file | v0.4 |

## Non-functional requirements

| ID | Category | Requirement | How to verify |
|---|---|---|---|
| NFR-01 | Privacy | Files processed only in the browser; no solve data sent to any server; no analytics with personal data | CSP `connect-src 'self'`; e2e test asserts no requests carry file content |
| NFR-02 | Performance | 50k solves read, merged and exported in < 3 s; UI never blocks (Web Worker) | benchmark in CI with a large fixture |
| NFR-03 | Accessibility | WCAG 2.2 AA; keyboard operable; drag-and-drop has a button alternative | axe in e2e; manual keyboard pass |
| NFR-04 | Compatibility | Current Chrome, Firefox, Safari and Edge, desktop and mobile | Playwright on chromium, firefox, webkit |
| NFR-05 | Offline | Works without network after the first visit (PWA) | offline e2e test |
| NFR-06 | Security | Input treated as untrusted: schema validation, size limits, no `innerHTML` with file data; strict CSP | parser fuzz tests; Semgrep; CSP checked in smoke test |
| NFR-07 | Correctness | Round trip (source → CubeSynk → source) keeps every field the target supports | property-based and round-trip tests |
| NFR-08 | Maintainability | ≥ 90% coverage in core; one isolated reader/writer per app | CI |
| NFR-09 | Availability | Static site at the edge; separate staging and production | post-deploy smoke tests |
| NFR-10 | Openness | Format, schema and code open (MIT); spec on the docs site | public repositories |
| NFR-13 | Identity | Visual identity designed in Figma for this product; no generic UI-kit look | design review against the Figma file before each UI PR merges |
| NFR-11 | Language | UI and docs in English; UI strings kept in one module so translation can be added later | code review |

## Use cases

### UC-01: Merge csTimer and Twisty Timer into one backup

- Actor: cuber.
- Flow: open the site → drop the csTimer file and the Twisty file → see sessions from both
  sources grouped by puzzle → merge "3x3 (csTimer)" with "333-Normal (Twisty)" → check
  the report (N duplicates removed) → download `.cubesynk.json`.
- Errors: unrecognized file; damaged file (show the line/field at fault).

### UC-02: Move from Twisty Timer to csTimer

- Flow: drop the Twisty CSV → choose csTimer as target → read the replacement warning →
  download → import in csTimer.
- Alternative: keep what is already in csTimer → also drop the csTimer backup, merge,
  then export.

### UC-03: Bring history into NexusTimer with the right puzzle

- Flow: drop csTimer → check each session's puzzle (detected from `scrType`) → target
  NexusTimer → download → import in Nexus.

### UC-04: Keep a neutral archive

- Flow: drop files from every app → download `.cubesynk.json` → later, open it in
  CubeSynk and export to any app.

### UC-05: A developer uses the library

- Flow: `npm i @cubesynk/core` → `read(file)` → `write(doc, "cstimer")`.

## Glossary

| Term | Meaning |
|---|---|
| Solve | One timed attempt: time, penalty, scramble, date |
| Session | User-named group of solves (csTimer: session; Twisty: Puzzle+Category; Nexus: cube) |
| Puzzle | Puzzle/event type (3x3, 2x2, OH, BLD...); WCA event ID where one exists |
| Penalty | None, +2 (two seconds) or DNF (did not finish) |
| Phase (split) | Partial time of one step of a solve (csTimer) |
| CubeSynk document | A `.cubesynk.json` file in the canonical format |

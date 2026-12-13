# Vision: CubeSynk

## Problem

Speedcubers use more than one timer: csTimer on the computer, Twisty Timer on the phone,
NexusTimer as a newer app. Each one stores history in its own format. As a result:

- history is scattered, and no app shows the whole progression;
- switching apps loses data (NexusTimer imports everything as 3x3; csTimer erases its
  current data when importing a backup);
- there is no neutral format for keeping backups long term.

## Audience

- **Cubers who use two or more timers** and want one history.
- **Cubers switching apps** who don't want to lose years of solves.
- **Cubers who want an archive** in an open, documented, app-independent format.
- **Timer and tool developers** who want to read and write these formats (open library
  and specification).

## Proposal

CubeSynk is a backup platform for speedcubing timers:

1. **Open format** (CubeSynk Format, `.cubesynk.json`), versioned, with a JSON Schema,
   lossless: it keeps everything the source apps keep.
2. **In-browser converter**: drop backups from any supported app; see sessions, puzzles
   and counts; merge, deduplicate, rename and remap sessions; download the result in any
   format (CubeSynk, csTimer, Twisty Timer, NexusTimer).
3. **Private by default**: files never leave the device. Works offline (PWA).
4. **Open library and CLI** (`@cubesynk/core`, `cubesynk`) for automation.

What sets it apart: correct puzzle, penalty and date conversion between every pair, with
deduplication when merging, and a report of what was converted, adjusted or lost.

## Goals and metrics

| Goal | Measure | v1 target |
|---|---|---|
| Lossless conversion between supported apps | round-trip tests with fixtures | 100% of shared fields kept |
| Merge without duplicates | tests with overlapping histories | 0 duplicates in known cases |
| Fast with large histories | 50k solves in a mid-range phone browser | < 3 s to read and convert |
| Easy | drop → download flow | ≤ 3 clicks in the simple case |

## Out of scope (v1)

- User accounts and cloud sync.
- A timer of its own (CubeSynk does not time solves).
- Advanced statistics (only a per-session summary: count, best, mean).
- Direct integration with the apps' accounts (backup files only).

## Existing alternatives

| Alternative | Strengths | Gaps |
|---|---|---|
| csTimer's built-in converter | reads many formats | converts only **into** csTimer; importing replaces data |
| NexusTimer's import | reads csTimer, Twisty, CubeDesk | only **into** NexusTimer; everything becomes 3x3 |
| Spreadsheets and one-off scripts | flexible | manual, brittle, no dedupe |

Nobody converts in every direction or merges histories from several apps.

## Risks and assumptions

- Formats change without notice (NexusTimer changes often): tolerant readers, schema
  detection, refreshed fixtures, one issue label per source app.
- No official specs exist: formats were derived from the apps' source code.
- Importing into csTimer erases its data: the UI must warn clearly.

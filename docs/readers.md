# Readers

How each app's backup becomes a CubeSynk v1 document (`packages/core/src/readers/`).
Every reader returns `{ document, report }`. Problems in single solves never stop a
read: the solve is skipped and counted in `report.skipped` with its reason; things the
user should check go to `report.warnings`. Only a file that is not the app's format at
all throws.

`read(text)` picks the reader with `detect(text)`, which looks only at the content:

| Content | Format |
|---|---|
| First line is the Twisty Timer header (plain or quoted, BOM allowed) | `twisty` |
| JSON object with `"format": "cubesynk"` | `cubesynk` (validated, read as is) |
| JSON object with `sessionN` keys or `properties.sessionData` | `cstimer` |
| JSON list of objects with `solves` and `category` | `nexus` |
| Anything else | `UnknownFormatError`, with a message that lists what is accepted |

## Mapping

| | csTimer | Twisty Timer | NexusTimer |
|---|---|---|---|
| Session | one per non-empty `sessionN` | one per Puzzle + Category | one per cube |
| Session name | `sessionData[N].name` (string or number), else `Session N` | `3x3 · Normal`; category also in `variant` | cube `name`, else `Cube N` |
| Order | `rank`, renumbered from 1 | first appearance | position in the file |
| Puzzle | `opt.scrType` (empty = 3x3; 3x3 training types = 3x3) | `Puzzle` column | `category`, case-insensitive |
| `at` | `timestamp × 1000` | `Date(millis)` | `endTime`, else `startTime` |
| `time` | `times[1]` as stored (raw) | stored time − 2000 when +2 | stored time − 2000 when +2 |
| Penalty | `0` / `2000` / `-1` | `0` / `1` / `2` | `plus2`, `dnf` |
| Phases | cumulative ends, last to first → durations | none | none |
| Kept in `ext.<app>` | session metadata, smart-cube reconstruction | original puzzle code | solve id, startTime, bookmark, rating, cubeId, updatedAt, list; cube id, favorite, createdAt |
| Skipped | malformed solves, unreadable or empty sessions | rows without 7 fields, bad numbers, +2 under 2 s | deleted (`isDeleted`), duplicate ids, bad solves, empty cubes |

Unknown puzzle codes become `other` with a warning, so nothing is lost silently.

## Verified against real data

- csTimer: two real exports from the owner (`fixtures/real/cstimer/`). The mean csTimer
  stored in each file is reproduced exactly, which also showed that csTimer computes its
  stats on times truncated to hundredths.
- Twisty Timer and NexusTimer: synthetic files built from the format research only. A
  real export of each is needed before the v0.2 milestone closes (#17).
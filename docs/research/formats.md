# Research: timer backup formats

Surveyed on 2026-12-12 from each app's source code (sources at the end). All three apps
are GPL-3.0. CubeSynk documents the formats and implements readers and writers with its
own code, without copying theirs (see ADR 0003).

## Summary

| | csTimer | Twisty Timer | NexusTimer |
|---|---|---|---|
| Platform | Web (cstimer.net) | Android | Web/PWA + app (nexustimer.com) |
| File | JSON (`cstimer_*.txt`) | `;`-separated, quoted CSV | JSON |
| Grouping | sessions `session1..N` | Puzzle + Category pair | "cubes" (collections) with a category |
| Solve date | Unix **seconds** (solve time) | Unix **ms** | Unix ms, `startTime` and `endTime` |
| Time | raw ms, **without** +2 | ms **with** +2 | ms **with** +2 |
| Penalty | `0` ok, `2000` +2, `-1` DNF | `0` ok, `1` +2, `2` DNF | `plus2`, `dnf` booleans |
| Puzzle | session `opt.scrType` (`333`, `222so`, `pyrso`...) | `333`, `222`, `pyra`, `mega`... | `category` (`3x3`, `2x2`...) |
| Phases/splits | yes (multi-phase) | no | no |
| Extras | smart-cube reconstruction, comment, app settings | comment | bookmark, rating, `isDeleted`, `updatedAt` |
| Importing into the app | **replaces everything** (clears localStorage) | appends | appends (per cube) |

## csTimer

Full export ("Export to file") is one JSON object:

```json
{
  "session1": [ [[0, 10423], "R U R' ...", "", 1702400000], ... ],
  "session2": [ ... ],
  "properties": { "sessionData": "{\"1\":{\"name\":\"3x3\",\"opt\":{\"scrType\":\"333\"},\"rank\":1}}", ... }
}
```

- `sessionN`: list of solves. May be an array or a JSON string (csTimer's own reader
  accepts both).
- Solve: `[times, scramble, comment, timestamp, extra?]`.
  - `times = [penalty, total, ...]`. Penalty `0`, `2000` (+2) or `-1` (DNF). `total` in ms
    **without** the penalty. With phases, the following items are cumulative phase times,
    from last to first.
  - `timestamp`: Unix seconds.
  - Optional `extra`: reconstruction (`"R@120 U@340 ..."`, puzzle type, move count) from
    smart cubes.
- `properties.sessionData`: a **string** of JSON with per-session metadata keyed by
  index: `name` (a string, or a number in default sessions), `opt` (`scrType`,
  `phases`...; empty means 3x3), `rank` (order), `stat` (`[count, DNFs, mean]`, the mean
  computed on times truncated to hundredths), `date`. Older
  versions keep `scr` and `phases` directly on the session object.
- `properties` also holds every app setting.
- Importing a full backup **erases csTimer's current data** (the code clears
  localStorage, keeping only account data). So: merge first, then import.
- csTimer also exports per-session CSV (`No.;Time;Comment;Scramble;Date;P.1...`).
- csTimer ships its own converter (`tdconverter.js`) that reads Twisty Timer, CubeDesk,
  BlockKeeper, DCTimer and others into csTimer sessions. A good reference for puzzle maps.

Common `scrType` codes: `333`, `222so`, `444wca`, `555wca`, `666wca`, `777wca`, `pyrso`,
`skbso`, `mgmp`, `sqrs`, `clkwca`, `333oh`, `333ni` (BLD), `444bld`, `555bld`, `r3ni`
(MBLD), `333fm`, `333ft`.

## Twisty Timer

Backup ("Export backup"): `;`-separated CSV, every field quoted, comma-separated header:

```
Puzzle,Category,Time(millis),Date(millis),Scramble,Penalty,Comment
"333";"Normal";"10423";"1702400010423";"R U R' ...";"0";""
```

- `Puzzle`: `333`, `222`, `444`, `555`, `666`, `777`, `pyra`, `skewb`, `mega`, `sq1`,
  `clock`, `333oh`, `333bld`, `444bld`, `555bld`, `333mbld`, `333fmc`.
- `Category`: user-defined subcategory (`Normal` is the default).
- `Time(millis)`: time **including** the +2.
- `Date(millis)`: Unix ms.
- `Penalty`: `0` none, `1` +2, `2` DNF.
- MBLD packs points and cube counts into the time field (csTimer's converter decodes it).
- There is also a per-puzzle "external" export: `"time";"scramble";"ISO date";"DNF"?`,
  no header, formatted time (`1:02.34`).
- The app's former name (Cubic Timer) uses the same format with a quoted header.
- Last commit in the repository: 2023 (stable app; no format changes expected).

## NexusTimer

Backup: JSON, a list of "cubes" (per-puzzle collections):

```json
[{
  "id": "…", "name": "Main 3x3", "category": "3x3",
  "createdAt": 1702400000000, "favorite": false,
  "solves": {
    "session": [ /* current session */ ],
    "all":     [ /* history */ ]
  }
}]
```

Solve: `id`, `startTime`, `endTime` (ms), `scramble`, `time` (ms, with +2), `plus2`,
`dnf?`, `bookmark`, `rating`, `cubeId`, `comment?`, `updatedAt?`, `isDeleted?`.

- NexusTimer already imports csTimer (everything as 3x3, no session names), Twisty Timer
  (one collection per Puzzle-Category, also marked 3x3) and CubeDesk. Its conversion
  drops the puzzle; CubeSynk maps the right one.
- `isDeleted` is a soft delete (sync). Deleted solves must not become active solves.
- Very active app (daily commits): the format may change. Readers must tolerate new
  fields and be tested against fresh samples.

## Bonus: CubeDesk

`{"sessions":[{id,name,created_at,order}], "solves":[{scramble, started_at, ended_at,
time, raw_time (s), cube_type, dnf, plus_two, session_id, notes?...}]}`. A CubeDesk
session mixes puzzles. Read by csTimer and NexusTimer; candidate source for v0.4.

## Pitfalls the converter must handle

1. Different date units (s vs ms) and moments (solve start vs end).
2. +2 included in the time or not, depending on the app.
3. DNF: keep the raw time anyway (csTimer and Nexus do).
4. Different puzzle names per app; a canonical table (WCA event IDs) solves it.
5. csTimer session without `sessionData` (old or damaged backup).
6. csTimer phases have no equivalent elsewhere: keep them in an extension field.
7. Duplicates when merging the same history from two apps (e.g. csTimer already
   imported into Nexus): key on (puzzle, timestamp ± tolerance, time, scramble).
8. CSV with quotes, `;` inside comments, line breaks and BOM.
9. Large files (tens of thousands of solves): process in a Web Worker.

## Sources

- csTimer export: https://github.com/cs0x7f/cstimer/blob/master/src/js/export.js
- csTimer converter for other timers: https://github.com/cs0x7f/cstimer/blob/master/src/js/lib/tdconverter.js
- csTimer session metadata: https://github.com/cs0x7f/cstimer/blob/master/src/js/stats/stats.js
- Twisty Timer export/import: https://github.com/aricneto/TwistyTimer/blob/master/app/src/main/java/com/aricneto/twistytimer/activity/MainActivity.java
- NexusTimer import and schema: https://github.com/bryanlundberg/NexusTimer/blob/main/src/features/manage-backup/lib/importDataFromFile.ts

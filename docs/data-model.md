# Data model: CubeSynk Format v1

The canonical document. File extension `.cubesynk.json`, media type `application/json`.
The JSON Schema is generated from the TypeScript model and published at
`https://docs.cubesynk.myptr.cc/schema/v1.json`.

## Example

```json
{
  "$schema": "https://docs.cubesynk.myptr.cc/schema/v1.json",
  "format": "cubesynk",
  "version": 1,
  "createdAt": "2026-12-12T20:00:00.000Z",
  "generator": { "name": "cubesynk-web", "version": "0.3.0" },
  "sources": [
    { "id": "src-1", "app": "cstimer", "fileName": "cstimer_20261212.txt", "readAt": "2026-12-12T19:59:58.000Z", "solveCount": 1520 },
    { "id": "src-2", "app": "twisty", "fileName": "Backup_2026-12-10.txt", "readAt": "2026-12-12T19:59:58.200Z", "solveCount": 830 }
  ],
  "sessions": [
    {
      "id": "ses-01J…",
      "name": "3x3 main",
      "puzzle": "333",
      "order": 1,
      "origins": [
        { "source": "src-1", "ref": "session1", "ext": { "cstimer": { "opt": { "scrType": "333" } } } },
        { "source": "src-2", "ref": "333/Normal" }
      ],
      "solves": [
        {
          "at": 1765569600000,
          "time": 10423,
          "penalty": "none",
          "scramble": "R U R' U' F2 D …",
          "comment": "",
          "origins": [ { "source": "src-1" }, { "source": "src-2" } ]
        },
        {
          "at": 1765569660000,
          "time": 12011,
          "penalty": "plus2",
          "scramble": "…",
          "phases": [4210, 5001, 2800],
          "origins": [ { "source": "src-1", "ext": { "cstimer": { "recon": ["R@120 U@340 …", "333", 52] } } } ]
        }
      ]
    }
  ]
}
```

## Fields

### Document

| Field | Type | Req. | Meaning |
|---|---|---|---|
| `format` | `"cubesynk"` | yes | identifies the file |
| `version` | integer | yes | format major version; readers refuse versions they don't know |
| `createdAt` | ISO 8601 | yes | when the document was written |
| `generator` | `{name, version}` | no | tool that wrote it |
| `sources` | Source[] | yes | files that went into this document |
| `sessions` | Session[] | yes | ordered by `order` |

### Source

| Field | Type | Req. | Meaning |
|---|---|---|---|
| `id` | string | yes | unique in the document |
| `app` | `"cstimer" \| "twisty" \| "nexus" \| "cubedesk" \| "cubesynk" \| "unknown"` | yes | origin app |
| `fileName` | string | no | original file name |
| `readAt` | ISO 8601 | yes | when it was read |
| `solveCount` | integer | no | solves read from it (before dedupe) |

### Session

| Field | Type | Req. | Meaning |
|---|---|---|---|
| `id` | string | yes | ULID, unique in the document |
| `name` | string | yes | display name |
| `puzzle` | PuzzleId | yes | see ADR 0007 |
| `variant` | string | no | sub-category (Twisty `Category`, e.g. "OH practice") |
| `order` | integer | yes | display order, 1-based |
| `origins` | Origin[] | no | where the session came from, with app-specific data under `ext.<app>` |
| `solves` | Solve[] | yes | sorted by `at`, ascending |

### Solve

| Field | Type | Req. | Meaning |
|---|---|---|---|
| `at` | integer | yes | Unix ms, moment the solve finished (best available precision) |
| `time` | integer | yes | raw time in ms, **without** any penalty; for DNF, the time on the clock (0 if unknown) |
| `penalty` | `"none" \| "plus2" \| "dnf"` | yes | |
| `scramble` | string | no | as recorded |
| `comment` | string | no | |
| `phases` | integer[] | no | per-phase durations in ms, in order; they sum to `time` |
| `multi` | `{solved, attempted}` | no | multi-blind result |
| `origins` | Origin[] | no | which sources had this solve, with app-specific extras under `ext.<app>` |

### Origin

`{ source: string, ref?: string, ext?: { [app]: object } }`. `ext` keeps what the
canonical model has no field for (csTimer reconstruction, Nexus `bookmark`/`rating`/`id`,
csTimer session options...) so that writing back to the same app loses nothing.

## Derived values (not stored)

- **result** = `dnf` → DNF; `plus2` → `time + 2000`; otherwise `time`.
- Session stats (count, best, mean, ao5/ao12) are computed, never stored.

## Mapping to and from each app

| Canonical | csTimer | Twisty Timer | NexusTimer |
|---|---|---|---|
| `at` | `ts × 1000` (second precision) | `Date(millis)` | `endTime` |
| `time` | `times[1]` | `Time − 2000` if +2 | `time − 2000` if `plus2` |
| `penalty` | `times[0]`: 0 / 2000 / −1 | `Penalty`: 0 / 1 / 2 | `plus2`, `dnf` |
| `phases` | `times[2..]` cumulative, reversed → per-phase | lost (reported) | lost (reported) |
| `puzzle` | session `opt.scrType` | `Puzzle` | cube `category` |
| `variant` | | `Category` | |
| session | `sessionN` + `sessionData[N]` | one per `Puzzle`+`Category` | one cube |
| `multi` | from comment `[a/b]` | decoded from `Time` (333mbld) | lost (reported) |
| deleted solves | n/a | n/a | `isDeleted: true` → skipped (reported) |

Writers that cannot represent a field list it in the report ("12 solves lost their
phases"). Writing to csTimer produces a full backup: sessions, `sessionData` and minimal
`properties`.

## Versioning

- Adding optional fields: same `version`; readers ignore unknown fields.
- Removing or changing the meaning of a field: `version` + 1, with a migration in core
  that reads every earlier version.

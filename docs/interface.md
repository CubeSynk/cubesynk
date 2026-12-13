# Interface: CubeSynk web app

Clickable prototype: `design/prototype/index.html` (open in a browser; fake data).

## Screen map

```mermaid
flowchart LR
  H[Home: drop files] -->|files read| W[Workspace: sources + sessions]
  W --> E[Export panel: target, report, download]
  W --> R[Report drawer]
  E --> R
  H --> G[Docs: how to export from each app]
```

One page, three states. No routing needed beyond `#workspace` for the back button.

## 1. Home

- Title and one line: "Convert and merge speedcubing timer backups. Your files never
  leave your device."
- Large drop zone with a **Choose files** button (keyboard and screen-reader path).
- Supported apps row (csTimer, Twisty Timer, NexusTimer) with "How do I export?" links
  to the docs guide for each.
- Footer: privacy note, docs, GitHub, version.

## 2. Workspace

- **Sources** (left column, top on mobile): one card per file: app, file name, sessions,
  solves, warnings count; remove button. Unrecognized or damaged files show a red card
  with the reason ("Not a csTimer, Twisty Timer or NexusTimer backup", "Line 431: bad
  penalty value") and stay out of the merge.
- **Add more files** button.
- **Sessions** (main area), grouped by puzzle. Row: checkbox, name (inline edit),
  puzzle (select), source badges, solves, date range, best, mean. Selecting two or more
  enables **Merge sessions**; any selection enables **Remove**.
- **Duplicates**: "Remove duplicates across sources" toggle (on), with the count found.
- Totals bar: sessions, solves, duplicates removed. Primary button **Export**.

## 3. Export panel (side sheet; full screen on mobile)

- Target: CubeSynk (recommended archive), csTimer, Twisty Timer, NexusTimer.
- Summary of the report for that target: "All data kept" or a list such as
  "Phases dropped on 120 solves (Twisty Timer has no phases)".
- csTimer target shows a warning box: "Importing into csTimer replaces everything in
  csTimer. If csTimer has solves you want to keep, add its backup here first."
- **Download** button; file name `cubesynk-<target>-<date>.<ext>`.

## States

| State | Behavior |
|---|---|
| Empty | Home |
| Reading | per-file progress in its card; UI stays usable |
| Error | card with message and "Report a problem" link (opens a prefilled GitHub issue **without** file content) |
| Large file | progress percentage; never blocks typing or scrolling |
| Offline | works; a small badge says "Offline ready" after first load |

## Visual guide

- Light and dark themes following the system setting.
- Colors: neutral grays; one accent (teal `#0f8f7e` light / `#3cc9b4` dark) for primary
  actions; red only for errors; amber for warnings. Source apps identified by text
  badges, not by their logos or brand colors.
- Type: system UI stack; tabular numbers for times (`font-variant-numeric: tabular-nums`).
- Times shown as `12.34`, `1:02.34`, `DNF(12.34)`, `12.34+`.
- Spacing on a 4 px grid; radius 8 px; focus ring always visible.
- Components: Button (primary, secondary, danger), FileCard, SessionRow, Select, Toggle,
  Sheet, Alert, Badge.

## Accessibility

- Every action reachable by keyboard in a logical order; drop zone has a real button.
- Live region announces "3 files read, 2 350 solves, 41 duplicates".
- Contrast AA in both themes; no information by color alone (badges carry text).
- Respects `prefers-reduced-motion`.

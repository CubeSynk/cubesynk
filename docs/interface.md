# Interface: CubeSynk

The visual design lives in [design/](../design/README.md) as an Open Design design
system and HTML screens (ADR 0010). This document holds the brief, the screen map and the
states.

- Design system: [design/cubesynk-scorecard/](../design/cubesynk-scorecard/DESIGN.md)
  (rules, tokens, components).
- Screens: [design/screens/](../design/screens/) (landing, converter, export; desktop
  and mobile from the same file).
- Rule (NFR-13): no generic template look. Every screen comes from the chosen direction.
- Chosen direction (2026-12-12): **B, Scorecard**. Directions A (Sticker Grid) and C
  (Notation) were explored in the first Figma file
  (https://www.figma.com/design/RmHclWVN5rh56tvNvxxjiV), kept read-only as history.

## Direction B: Scorecard

Competition day: a WCA scorecard on warm paper, ruled boxes, the judge's red pen, and the
Stackmat's segmented display for the one big number on a screen.

| Token | Value | Use |
|---|---|---|
| `paper/base` | `#F2EBDD` | page background |
| `paper/shade` | `#E8DFCC` | alternate rows, disabled |
| `ink/strong` | `#161412` | text, rules, primary buttons |
| `ink/muted` | `#6E665A` | secondary text, box labels |
| `judge/red` | `#D7261E` | step numbers, personal bests, the final action, errors |
| `judge/red-wash` | `#F4D3C8` | rejected file, drag-over |
| `stackmat/body` / `segment` / `label` | `#1B1D17` / `#E8FF7A` / `#8C9466` | segmented display |
| `state/ok` | `#2F6B3A` | success marks |
| space | 4, 8, 12, 16, 20, 24, 32, 40 | gaps and padding |
| borders | rule 1, box 1.5, heavy 3 | no rounded corners except the Stackmat (6) |

Type: Archivo (headings ExtraBold, body Regular/Medium), IBM Plex Mono (box labels in
caps with 8% tracking, data, all times, tabular), Doto (segmented display, 32px or
larger only; it is unreadable in tables).

Components (design/cubesynk-scorecard/components.html): Form header, Footer, Button
(Primary, Judge, Ghost), Section label, Export option (radio), Source row (Read,
Rejected), Session row (personal best or not, penalties), Judge's note, Stackmat display,
Stamp, Drop zone (Idle, Dragging, Reading). Screens drawn: Landing, Converter (sources,
rejected file, merge note, editable sessions, dropped session, sticky summary), Export
(target, adjusted and lost report, csTimer replacement warning).

Rules: red marks only what a judge would mark (step numbers, PBs, errors, the one final
action). Times always in mono with penalties kept visible (`9.40+`, `DNF`). One Stackmat
display per screen at most.

## Visual brief

- **Audience:** speedcubers, mostly 13–30, on phones between solves and on laptops at
  home; competitive, numbers-obsessed, fluent in notation (R U R' U'), WCA culture.
- **Tone:** precise and sporty, a little playful; it should feel like it belongs to
  cubing, not like a generic SaaS tool.
- **Raw material from the cubing world:** the six face colors; the cube net (unfolded
  cube); stickers and the black plastic between them; move notation; Stackmat timers and
  their segmented displays; WCA scorecards and results tables; the 15-second inspection;
  PB moments.
- **Avoid:** rounded gray cards everywhere, random teal/purple accents, centered hero
  with a dashed drop zone, system fonts, stock icons, gradients.
- **Data first:** times are the hero. Tabular figures, strong hierarchy for bests and
  means, penalties readable at a glance (`+2`, `DNF`).

## Screen map

```mermaid
flowchart LR
  L[Landing] --> C[Converter]
  C --> SR[Source detail + read report]
  C --> M[Session mapping: rename, puzzle, merge, drop]
  C --> EX[Export: target, report, warnings, download]
  L --> G[Docs: how to export from each app]
```

| Screen | Purpose | Key content |
|---|---|---|
| Landing | explain in 5 seconds, start converting | what it does, supported apps, privacy promise (files never leave the device), start button, links to export guides |
| Converter | drop files and see what is inside | source per file (app, solves, sessions, problems), sessions grouped by puzzle with count, dates, best, mean; duplicates found |
| Session mapping | fix what the apps got wrong | rename, change puzzle, merge sessions, drop sessions |
| Source detail | trust the conversion | read report: adjustments, skipped rows with reasons |
| Export | file for an app | target (CubeSynk, csTimer, Twisty Timer, NexusTimer), report of what the target loses, csTimer replacement warning, download |

## States

Empty, parsing with progress, partial success (some files rejected), error with the exact
reason, large files (virtualized lists), offline (works after first visit).

## Accessibility

WCAG 2.2 AA in every direction: contrast, visible focus, keyboard path for drag-and-drop,
live region announcing parse results, no meaning by color alone (face colors always paired
with text), `prefers-reduced-motion` respected.

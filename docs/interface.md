# Interface: CubeSynk

The visual design lives in Figma. This document holds the brief, the screen map and the
states; it deliberately has no colors or fonts of its own.

- Figma file: https://www.figma.com/design/RmHclWVN5rh56tvNvxxjiV
- Rule (NFR-13): no generic template look. Every screen comes from the chosen direction.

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

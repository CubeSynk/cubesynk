# CubeSynk Scorecard

CubeSynk converts and merges speedcubing timer backups (csTimer, Twisty Timer,
NexusTimer). Its interface is **competition day**: a WCA scorecard on warm paper, boxes
ruled in ink, the judge's red pen, and a Stackmat timer's segmented display.

## Audience and tone

Speedcubers, mostly 13 to 30, on phones between solves and on laptops at home.
Competitive, numbers-obsessed, fluent in notation and WCA culture. Precise and sporty,
a little playful. It must feel like it belongs to cubing, never like a generic SaaS tool.

## Principles

1. **Times are the hero.** Every time is in IBM Plex Mono with tabular figures, right
   aligned. Penalties stay visible: `9.40 +2`, `DNF`.
2. **Red pen is scarce.** `--accent` (judge red) marks only what a judge would mark:
   step numbers, personal bests (circled), penalties, errors and rejected files, and the
   one final action on a screen (Download). Nothing decorative is red.
3. **Paper and ink.** Background is paper (`--bg`), structure is ink rules. Hair rules
   (1px) between cells, box rules (1.5px) around controls, heavy rules (3px) under the
   form header and on the active drop zone. Alternate table rows use `--paper-shade`.
4. **Square corners.** Every box is square. The Stackmat display is the only rounded
   object (`--radius-lcd`). Shadows are offset print (`4px 4px 0` ink), never blurred.
5. **One Stackmat per screen at most**, for the single number that matters there
   (solves ready, solves found). Doto only at 32px or larger; it is unreadable in tables.
6. **Labels are box labels.** Small IBM Plex Mono caps with 0.08em tracking in
   `--muted`, like the printed captions on a scorecard.

## Typography

| Role | Font | Notes |
|---|---|---|
| Headings, brand | Archivo ExtraBold (800) | tight leading, slight negative tracking |
| Body, controls | Archivo Regular/Medium (400/500) | 15px base |
| Labels, data, times | IBM Plex Mono 400/600 | tabular-nums; labels caps + tracking |
| Big number | Doto 700 (`--font-segment`) | Stackmat only, 32px+ |

## Color

| Token | Value | Use |
|---|---|---|
| `--bg` / `--surface` | `#F2EBDD` | paper |
| `--paper-shade` / `--surface-warm` | `#E8DFCC` | alternate rows, selected option, disabled |
| `--fg` / `--border` | `#161412` | ink: text, rules, primary button |
| `--muted` | `#6E665A` | box labels, secondary text |
| `--accent` | `#D7261E` | judge red (see principle 2) |
| `--judge-red-wash` | `#F4D3C8` | rejected file row, drag-over |
| `--success` | `#2F6B3A` | "READ" marks |
| `--stackmat-body` / `--stackmat-segment` / `--stackmat-label` | `#1B1D17` / `#E8FF7A` / `#8C9466` | segmented display |

No gradients (except the faint ruled-paper lines inside the drop zone), no teal or
purple, no gray cards.

## Components (see components.html)

- **Form header**: 3x3 brand mark (center sticker red), `CUBESYNK`, the form id
  ("Form CS-1 · Timer backup converter"), mono caps nav; heavy rule below.
- **Section label**: red step number + box label + hair rule to the edge.
- **Buttons**: Primary (ink fill), Judge (red fill, the final action only), Ghost
  (outline). Hover lifts with the offset print shadow; focus is a double ring.
- **Drop zone**: Idle (ruled paper, accepted apps as tags), Dragging (red wash, heavy
  red rule), Reading (tally progress + mono count).
- **Source row**: app, file (mono), sessions, solves, status `✓ READ` (green) or
  `✕ REJECTED` (red, row in red wash) with the exact reason.
- **Session row**: puzzle, name, solves, date range, best (personal best circled in red),
  mean; penalties in red.
- **Judge's note**: red left rule + label; explains what CubeSynk changed.
- **Stamp**: rotated double-rule red box, for a verified merge.
- **Export option**: square radios in a ruled grid; each says what the target loses.
- **Stackmat display**: dark body, segment digits, mono caption.
- **Footer**: privacy promise, "Judge's signature ____ · MIT · version".

## Layout

Max width 1120px; gutters 40 / 24 / 16px. Screens read top to bottom as numbered form
steps (1 Drop, 2 Sources, 3 Sessions, 4 Export). On phones the grid collapses to one
column, tables scroll horizontally inside their box, and the Stackmat stays above the
export options.

## Accessibility

WCAG 2.2 AA: ink on paper is 15:1; red on paper 4.9:1 (text at 13px+ only, never color
alone: every red mark has a word or symbol). Visible double focus ring. Drop zone is a
button with a keyboard path. Live region announces read results. Motion only on hover
lifts, removed under `prefers-reduced-motion`.
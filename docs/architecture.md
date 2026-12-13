# Architecture: CubeSynk

## Context (C4 level 1)

```mermaid
C4Context
  Person(cuber, "Cuber", "Has backups from several timers")
  Person(dev, "Developer", "Builds timers or tools")
  System(cs, "CubeSynk", "Reads, merges and writes timer backups, in the browser")
  System_Ext(timers, "Timer apps", "csTimer, Twisty Timer, NexusTimer")
  Rel(cuber, timers, "exports and imports backup files")
  Rel(cuber, cs, "drops backups, downloads converted files")
  Rel(dev, cs, "uses @cubesynk/core and the CLI")
```

CubeSynk never talks to the timer apps. The user moves files by hand: export from an app,
convert here, import into an app.

## Containers (C4 level 2)

```mermaid
C4Container
  Person(cuber, "Cuber")
  Person(dev, "Developer")
  System_Boundary(b, "CubeSynk") {
    Container(web, "Web app", "Svelte 5, Vite, PWA", "Static, served by Cloudflare Workers (assets)")
    Container(worker, "Conversion worker", "Web Worker", "Runs core off the main thread")
    Container(core, "@cubesynk/core", "TypeScript library", "Model, schema, readers, writers, merge, dedupe, report")
    Container(cli, "cubesynk CLI", "Node.js", "convert, merge, inspect")
    Container(docs, "Docs site", "Astro Starlight", "GitHub Pages")
  }
  Rel(cuber, web, "HTTPS")
  Rel(web, worker, "postMessage (files in, document and report out)")
  Rel(worker, core, "imports")
  Rel(dev, cli, "runs")
  Rel(cli, core, "imports")
  Rel(cuber, docs, "reads")
```

There is no backend in v1 (ADR 0001). All processing happens on the user's device.

## Components of `@cubesynk/core`

```mermaid
flowchart LR
  F[file bytes] --> D[detect]
  D --> R1[reader: cstimer]
  D --> R2[reader: twisty]
  D --> R3[reader: nexus]
  D --> R0[reader: cubesynk]
  R1 & R2 & R3 & R0 --> DOC[CubeSynk document v1]
  DOC --> M[merge + dedupe]
  M --> MAP[session mapping]
  MAP --> W1[writer: cstimer]
  MAP --> W2[writer: twisty]
  MAP --> W3[writer: nexus]
  MAP --> W0[writer: cubesynk]
  R1 & R2 & R3 & M & W1 & W2 & W3 --> REP[report]
```

| Module | Responsibility |
|---|---|
| `model` | TypeScript types and runtime validation of the CubeSynk document (Valibot) |
| `schema` | JSON Schema generated from the model, published with each release |
| `puzzles` | canonical puzzle IDs and per-app maps (both directions) |
| `detect` | identifies a file's format from its content, never its name |
| `adapters/<app>` | one reader and one writer per app, isolated; each declares what it can't represent |
| `merge` | joins documents; `dedupe` matches the same solve from different sources |
| `mapping` | rename, change puzzle, merge and drop sessions |
| `report` | records every adjustment and loss during read, merge and write |
| `stats` | per-session summary: count, best, mean, date range |

Rules: `core` has no DOM or Node dependencies and no network access; readers never
trust input (size limits, schema validation, no prototype pollution through `__proto__`
keys); writers produce files that our own readers accept (round-trip tests).

## Main flow (web)

```mermaid
sequenceDiagram
  actor U as Cuber
  participant UI as Web app
  participant W as Worker (core)
  U->>UI: drops files
  UI->>W: files (ArrayBuffer)
  W->>W: detect + read each file
  W-->>UI: documents + read report
  U->>UI: merge / map sessions / choose target
  UI->>W: plan (mapping, target)
  W->>W: merge, dedupe, write
  W-->>UI: Blob + final report
  UI-->>U: report and download
```

Nothing is stored between visits unless the user asks (v1: nothing at all).

## Repositories and environments

| Repository | Contents | Deploys to |
|---|---|---|
| `CubeSynk/cubesynk` | monorepo: `packages/core`, `packages/cli`, `apps/web`, fixtures, design docs | app: staging and production |
| `CubeSynk/docs` | docs site: guide, format spec, ADRs, API reference | `docs.cubesynk.myptr.cc` |
| `CubeSynk/.github` | org profile, shared templates, security policy | |

| Environment | URL | Trigger |
|---|---|---|
| Preview | `pr-<n>-cubesynk-staging.<account>.workers.dev` | pull request |
| Staging | https://staging.cubesynk.myptr.cc | merge to `main` |
| Production | https://cubesynk.myptr.cc | release `vX.Y.Z` |
| Docs | https://docs.cubesynk.myptr.cc | merge to `main` in `docs` |

## Trust boundaries

Only one matters in v1: **files from the user are untrusted input** into the browser.
See `security.md`.

## Decisions

| ADR | Decision |
|---|---|
| [0001](adr/0001-no-backend-in-v1.md) | No backend in v1; everything runs in the browser |
| [0002](adr/0002-stack.md) | TypeScript monorepo (pnpm), Svelte 5 + Vite, Valibot, Vitest, Playwright |
| [0003](adr/0003-clean-room-and-license.md) | Own implementation from documented formats; MIT license |
| [0004](adr/0004-hosting.md) | App on Cloudflare Workers static assets; docs on GitHub Pages |
| [0005](adr/0005-canonical-format.md) | CubeSynk Format v1: JSON, lossless, versioned, JSON Schema |
| [0006](adr/0006-deduplication.md) | Solve matching rule for merges |
| [0007](adr/0007-puzzle-ids.md) | WCA event IDs as canonical puzzle IDs |
| [0008](adr/0008-docs-site.md) | Astro Starlight in a separate repository |
| [0009](adr/0009-releases.md) | release-please with Conventional Commits; production deploy in the release workflow |

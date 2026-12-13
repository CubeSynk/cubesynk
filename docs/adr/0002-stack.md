# 0002. Stack

- Status: accepted
- Date: 2026-12-12

## Context

One pure library shared by a web app and a CLI; small bundle for phones (NFR-02, NFR-04);
strong typing for the many format details; tests that run fast in CI.

## Options

| Area | Options | Choice and why |
|---|---|---|
| Language | TypeScript, Rust→WASM | **TypeScript**: one language for core, web and CLI; files are small enough that JS is fast |
| Monorepo | pnpm workspaces, npm, Nx | **pnpm workspaces**: simple, strict, fast |
| UI | Svelte 5, React, Preact, vanilla | **Svelte 5 + Vite**: small bundles, little boilerplate for a handful of screens |
| Styling | Tailwind, a UI kit, plain CSS | **plain CSS with tokens from the design system package** (ADR 0010); no UI kit, so the look comes from our design (NFR-13) |
| Validation | Valibot, Zod, hand-written | **Valibot**: small, tree-shakable, generates JSON Schema |
| CSV | PapaParse, own | **own tiny parser** in core: the Twisty dialect is narrow and must be exact both ways |
| Tests | Vitest, fast-check, Playwright, axe | **Vitest** (unit, round-trip), **fast-check** (property/fuzz), **Playwright** (e2e on 3 engines) + **axe** |
| Lint/format | ESLint + Prettier, Biome | **Biome**: one fast tool |
| PWA | vite-plugin-pwa | offline after first visit |

## Decision

As in the table. Node LTS (`.nvmrc`). Versions are pinned in the lockfile and updated by
Dependabot.

## Consequences

`core` must stay framework-free and DOM-free so the CLI and other tools can use it.

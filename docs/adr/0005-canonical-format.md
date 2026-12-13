# 0005. CubeSynk Format v1

- Status: accepted
- Date: 2026-12-12

## Context

Converting N apps into N apps directly needs N² converters. A hub format needs 2N, and
doubles as the long-term archive the vision asks for.

## Options

| Option | For | Against |
|---|---|---|
| Use csTimer's format as the hub | already widespread | seconds precision, penalties encoded as magic numbers, settings mixed in |
| New JSON format | explicit, documented, lossless via per-app extensions | one more format to know |
| SQLite file | queryable | heavy in the browser, not human-readable |

## Decision

A new JSON format, specified in `data-model.md`, validated by a JSON Schema generated
from the TypeScript model. Times in integer ms; penalties as words; app-specific data in
`origins[].ext.<app>` so round trips lose nothing.

## Consequences

Every reader produces this format and every writer consumes it. A field change that
breaks readers bumps `version` and ships a migration.

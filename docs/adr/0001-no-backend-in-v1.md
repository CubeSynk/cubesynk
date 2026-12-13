# 0001. No backend in v1

- Status: accepted
- Date: 2026-12-12

## Context

Converting and merging backups only needs the files the user already has. The files hold
personal history (dates, comments). Requirements NFR-01 (privacy) and NFR-05 (offline).

## Options

| Option | For | Against |
|---|---|---|
| Browser only | private, offline, free, no servers to secure | no cloud sync |
| Upload to an API | could sync and share | personal data on our servers, cost, attack surface |

## Decision

Everything runs in the browser (Web Worker). No API, no database, no accounts in v1.

## Consequences

- Hosting is static. CSP can forbid every network call except same-origin assets.
- Cloud sync or shared archives, if wanted later, need a new ADR. Supabase (database,
  auth, storage) and Vercel are already connected and would be the first options.

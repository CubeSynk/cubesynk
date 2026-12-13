# 0009. Releases and production deploys

- Status: accepted
- Date: 2026-12-12

## Context

Releases should be automatic from commit history, and production should only change on
a release. A release created with the default `GITHUB_TOKEN` does not trigger other
workflows, so a separate "on release" deploy workflow would need an extra personal token.

## Decision

- Conventional Commits, validated on PR titles (squash merges).
- release-please (manifest mode) versions `@cubesynk/core`, `cubesynk` (CLI) and the web
  app, and writes the changelogs.
- The release workflow deploys production itself, in a job that runs only when
  release-please reports a created release for the web app, under the `production`
  environment (manual approval): it calls `deploy.yml` with
  `target: production` (`scripts/vercel-deploy.mjs` to the `cubesynk` Vercel project),
  then `scripts/smoke.mjs`.
- npm publishing (from v0.4) uses npm trusted publishing (OIDC), no npm token stored.

## Consequences

No long-lived personal tokens are needed for releases.

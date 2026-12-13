# Processes

## Planning

- Every piece of work starts as an issue in `CubeSynk/cubesynk` (or `CubeSynk/docs`).
- Milestones = releases (v0.1 … v1.0). Epics are issues with sub-issues.
- Board: org project "CubeSynk Roadmap": Backlog → Ready → In progress → In review → Done,
  with Priority (P0–P3), Size (XS–XL) and Iteration fields, and a Roadmap view by
  milestone.

## Branches and pull requests

- `main` is always deployable and protected: PR required, checks `ci` and `security`
  required, linear history, no force pushes.
- Branch per issue: `feat/12-cstimer-reader`, `fix/40-twisty-bom`.
- PR title in Conventional Commits (it becomes the squash commit). Body: `Closes #n`,
  what changed, how to test.
- No AI attribution in commits, PRs or files.

## Environments

| | Preview | Staging | Production |
|---|---|---|---|
| When | every PR from this repo | every merge to `main` | every web app release |
| URL | `*.workers.dev` (comment on the PR) | staging.cubesynk.myptr.cc | cubesynk.myptr.cc |
| Approval | none | none | `production` environment reviewer |
| Indexed | no | no | yes |

## Releases

release-please keeps a release PR open; merging it tags `core-vX`, `cli-vX`, `web-vX`
as needed, writes changelogs and (for web) deploys production after approval. Semantic
versioning; `0.x` while the format may still change, `1.0.0` freezes format v1.

## Quality gates (CI)

Lint and format (Biome), type check, unit and round-trip tests with coverage (core ≥ 90%),
property/fuzz tests, build, Playwright e2e on chromium/firefox/webkit with axe,
performance benchmark (50k solves < 3 s), bundle size budget. Security: CodeQL,
dependency review, `pnpm audit`, gitleaks, Semgrep; weekly scheduled run plus ZAP
baseline against staging.

## Fixtures

`fixtures/<app>/` holds real backups (published with the owner's consent) and synthetic
ones; each has a `.expected.cubesynk.json` produced by hand-checked conversion. A new
app version that changes its format gets a new fixture and an issue labeled `app:<name>`.

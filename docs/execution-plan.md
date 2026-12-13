# Execution plan: CubeSynk

Everything that will be created or published outside this machine. Approved once by the
owner before phase 3; anything not listed here needs a new approval.

## GitHub (org `CubeSynk`, already created)

| Item | Name | Visibility |
|---|---|---|
| Repository | `CubeSynk/cubesynk` (monorepo, issues, design docs until the docs repo takes them) | public |
| Repository | `CubeSynk/docs` (Astro Starlight) | public |
| Repository | `CubeSynk/.github` (org profile, templates, `SECURITY.md`) | public |
| Project v2 | `CubeSynk Roadmap` (board, table, roadmap views) | public |
| Org secret / variable | `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` (done) | |
| Environments in `cubesynk` | `staging` (main only), `production` (release, reviewer: YamSol) | |
| Repo settings | squash only, auto-delete branches, ruleset on `main`, secret scanning + push protection, Dependabot, private vulnerability reporting | |
| Labels, milestones, issues | labels from the standard set plus `app:cstimer`, `app:twisty`, `app:nexus`, `area:core`, `area:web`, `area:cli`; milestones v0.1–v1.0; epics and stories from `requirements.md` | |
| Fixtures | the owner's real csTimer and Twisty Timer backups in `fixtures/` (consent given 2026-12-12) | public |

## Cloudflare (zone `myptr.cc`, account of the owner)

| Record or resource | Type | Target | Proxy |
|---|---|---|---|
| Worker `cubesynk` | static assets | — | — |
| Worker `cubesynk-staging` | static assets | — | — |
| `cubesynk.myptr.cc` | Workers custom domain | `cubesynk` | yes (created by Cloudflare) |
| `staging.cubesynk.myptr.cc` | Workers custom domain | `cubesynk-staging` | yes (created by Cloudflare) |
| `docs.cubesynk.myptr.cc` | CNAME | `cubesynk.github.io` | no |
| `_github-pages-challenge-cubesynk.cubesynk.myptr.cc` | TXT | value shown by GitHub | no |

Existing records (`myptr.cc`, `www`, `cxsc`, `*.myptr.cc`) are not touched. Every new
record carries the comment `cubesynk`.

## Deploys

- Preview: each PR from the repository (workers.dev URL commented on the PR).
- Staging: automatic on each merge to `main`.
- Production: on each web app release, after approval in the `production` environment.

## Milestones

| Milestone | Content | Done when |
|---|---|---|
| v0.1 Foundation | repos, board, CI/CD and security pipelines, staging, production "coming soon" page, docs site live | a test PR goes green end to end; all four URLs answer over HTTPS |
| v0.2 Readers and format | FR-01–FR-05: canonical model and schema, csTimer/Twisty/Nexus readers, detection, fixtures | real backups read losslessly; schema published |
| v0.3 Converter app | FR-06–FR-12: writers, merge, dedupe, mapping, preview, report, warnings | each writer's output imported into its app (recorded); e2e green on 3 engines |
| v0.4 Library and CLI | FR-13–FR-16: npm package, CLI, CubeDesk reader, filters | packages published with provenance |
| v1.0 Stable | format v1 frozen, accessibility and performance audits, complete docs | checklist in the skill passes |

## Costs

Expected: zero (GitHub Free, Cloudflare Free, Workers free tier, GitHub Pages).

## Needs from the owner

1. Edit the Cloudflare API token: add **Account › Workers Scripts › Edit** (today it only
   reads). Also **roll** it, since it was pasted in a chat, and store the new value with
   `gh secret set CLOUDFLARE_API_TOKEN --org CubeSynk` (it prompts; nothing in the chat).
2. Open **Workers & Pages** in the Cloudflare dashboard once, so the account's
   `workers.dev` subdomain exists (needed for PR previews).
3. Put the csTimer and Twisty Timer backup files in `C:\Users\yam\Programming\cubesynk\fixtures\incoming\`
   (and a NexusTimer backup, if you have one).
4. Later (v0.4): create the npm org `cubesynk` and enable trusted publishing.

## Not included

Backend, accounts, analytics, paid Cloudflare features, wildcard `*.cubesynk.myptr.cc`
(not needed: no per-user subdomains in v1).

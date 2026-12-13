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

## Vercel (team "Yam's projects")

| Resource | Purpose |
|---|---|
| Project `cubesynk` | production, domain `cubesynk.myptr.cc` |
| Project `cubesynk-staging` | staging (`staging.cubesynk.myptr.cc`) and PR previews |
| Org secret `VERCEL_TOKEN`; repo variables `VERCEL_ORG_ID` (`team_kVNy7AmD45ZCyaspXYoLk40X`), `VERCEL_PROJECT_ID_PRODUCTION` (`prj_LaelmrWauoUZArr32X8U5wKYJdLa`), `VERCEL_PROJECT_ID_STAGING` (`prj_poKndFpFwOFemBSZXizpAfYVYga7`) | CI deploys (done 2026-12-13) |

## Cloudflare DNS (zone `myptr.cc`)

| Record | Type | Target | Proxy |
|---|---|---|---|
| `cubesynk.myptr.cc` | CNAME | `cname.vercel-dns.com` | no |
| `staging.cubesynk.myptr.cc` | CNAME | `cname.vercel-dns.com` | no |
| `docs.cubesynk.myptr.cc` | CNAME | `cubesynk.github.io` | no |
| `_github-pages-challenge-cubesynk.cubesynk.myptr.cc` | TXT | value shown by GitHub | no |

Existing records (`myptr.cc`, `www`, `cxsc`, `*.myptr.cc`) are not touched. Every new
record carries the comment `cubesynk`.

## Deploys

- Preview: each PR from the repository (vercel.app URL commented on the PR).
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

Expected: zero (GitHub Free, GitHub Pages, Vercel Hobby, Cloudflare Free for DNS).
Note: Vercel Hobby is for non-commercial use; CubeSynk is a free open-source project.

## Needs from the owner

1. ~~Roll the Cloudflare token~~: kept, per the owner (only used for DNS). **But** it has a
   client IP filter, so GitHub runners get error 9109. Remove the IP filter in Cloudflare
   (My Profile › API Tokens › edit › Client IP Address Filtering) or allow GitHub's
   ranges; then run the DNS workflow.
2. ~~Vercel token~~: done 2026-12-13 (org secret `VERCEL_TOKEN`, visible to `cubesynk` only).3. Put the csTimer and Twisty Timer backup files in `C:\Users\yam\Programming\cubesynk\fixtures\incoming\`
   (and a NexusTimer backup, if you have one).
4. Later (v0.4): create the npm org `cubesynk` and enable trusted publishing.

## Not included

Backend, accounts, analytics (Supabase stays available if a cloud library is wanted later), paid features, wildcard `*.cubesynk.myptr.cc`
(not needed: no per-user subdomains in v1).

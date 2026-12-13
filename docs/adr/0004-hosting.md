# 0004. Hosting

- Status: accepted
- Date: 2026-12-12

## Context

Static app (no backend, ADR 0001) with staging, production and per-PR previews, under
`*.cubesynk.myptr.cc` (Cloudflare zone, free plan). Security headers (CSP, HSTS) are
required (NFR-06) and staging must not be indexed. Docs are a separate public site.
Owner prefers GitHub Pages where it is enough, and connected platforms otherwise.

## Options for the app

| Option | For | Against |
|---|---|---|
| GitHub Pages | owner's preference, free | no custom HTTP headers (no CSP `frame-ancestors`, no HSTS control, no `noindex` on staging), one site per repository (no staging), no previews |
| Vercel (connected) | previews per PR, headers via `vercel.json`, custom domains with their own certificates, connector for logs and deployments | one more account in the chain |
| Netlify (connected) | similar to Vercel | nothing extra for this case |
| Cloudflare Workers | edge, headers | current token cannot deploy Workers |

## Decision

| Part | Where | Domain |
|---|---|---|
| App, production | Vercel project `cubesynk` | `cubesynk.myptr.cc` |
| App, staging | Vercel project `cubesynk-staging`, deployed on every merge to `main` | `staging.cubesynk.myptr.cc` |
| Previews | preview deployments of `cubesynk-staging`, one per PR | `*.vercel.app` |
| Docs | GitHub Pages from `CubeSynk/docs` | `docs.cubesynk.myptr.cc` |

DNS: CNAME records, **DNS only** (grey cloud), to `cname.vercel-dns.com` and
`cubesynk.github.io`; Vercel and GitHub issue the certificates, at any subdomain depth.

## Consequences

- CI deploys through the Vercel REST API (`scripts/vercel-deploy.mjs`: upload by SHA-1,
  then create the deployment) with a Vercel token stored as an org secret, so GitHub Actions decides when each environment
  changes. This also avoids the Hobby plan limit on Git integration with organization
  repositories; staging as its own project avoids paid custom environments.
- Headers (CSP, HSTS, `noindex` outside production) live in a `vercel.json` the deploy
  script generates per environment.
- Update 2026-12-13: the Vercel CLI was dropped. It is published by npm trusted publishing
  without a provenance attestation, which `trustPolicy: no-downgrade` rejects; a small
  script on Node's `fetch` does the same with no dependency and no policy exception.

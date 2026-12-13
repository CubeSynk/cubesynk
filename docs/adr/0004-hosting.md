# 0004. Hosting

- Status: accepted
- Date: 2026-12-12

## Context

Static app with staging, production and per-PR previews, under `*.cubesynk.myptr.cc`
(zone on Cloudflare, free plan). Security headers (CSP, HSTS) are required (NFR-06).
Staging must not be indexed. Docs are a separate public site.

## Options

| Option | For | Against |
|---|---|---|
| GitHub Pages | simple, free | no custom HTTP headers (no CSP/HSTS/noindex), one site per repo (no staging), no previews |
| Cloudflare Pages | previews, `_headers` | API token has no Pages permission today |
| Cloudflare Workers with static assets | `_headers`, staging as a second Worker, `wrangler preview` per PR, custom domains with their own certificates, works with the current token | Cloudflare-specific config |

Note: the free Universal SSL certificate covers only one level (`*.myptr.cc`).
`staging.cubesynk.myptr.cc` works because Workers custom domains get their own certificate.

## Decision

- App: Cloudflare Workers with static assets. Workers `cubesynk` (production,
  `cubesynk.myptr.cc`) and `cubesynk-staging` (staging, `staging.cubesynk.myptr.cc`).
- Docs: GitHub Pages from `CubeSynk/docs`, `docs.cubesynk.myptr.cc` (DNS-only CNAME).

## Consequences

The API token needs Workers Scripts Edit and Workers Routes Edit on the zone. Previews
need the account's `workers.dev` subdomain enabled. Both checked in milestone v0.1.

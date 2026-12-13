# Security policy

CubeSynk reads files in the browser and sends nothing to a server, so the most likely
problems are in parsing untrusted backups (crashes, freezes, script injection) and in the
supply chain.

## Reporting

Please report vulnerabilities privately through
[GitHub private vulnerability reporting](https://github.com/CubeSynk/cubesynk/security/advisories/new),
not in public issues. Expect a first answer within 7 days.

## Supported versions

Only the latest release of the web app and of `@cubesynk/core` receives fixes.

## What we do

See [`docs/security.md`](docs/security.md): threat model, CSP, input limits, and the
checks that run on every pull request (CodeQL, dependency review, pnpm audit, gitleaks,
Semgrep, Dependabot).

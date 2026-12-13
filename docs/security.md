# Security: threat model and controls

## Assets

- The user's solve history (personal: dates, comments).
- The integrity of the files CubeSynk produces (a bad writer could corrupt a user's app
  data after import).
- The site itself (a compromised build could exfiltrate files).

## Threats (STRIDE, short)

| Threat | Example | Control |
|---|---|---|
| Tampering / supply chain | malicious npm dependency or GitHub Action | lockfile + `--frozen-lockfile`; Dependabot; dependency review blocks high-severity and unknown licenses; actions pinned by SHA; minimal workflow permissions; CodeQL, Semgrep |
| Information disclosure | file content sent to a third party | no backend; CSP `default-src 'self'; connect-src 'self'`; no third-party scripts or analytics; e2e test asserts no outgoing requests with content |
| Malicious input | crafted backup causes XSS, freeze or prototype pollution | schema validation; size limit (50 MB) and solve limit; text rendered as text only (no `innerHTML`); `__proto__`/`constructor` keys rejected; fuzz tests with fast-check; parsing in a Worker with a timeout |
| Data corruption | writer produces a file that breaks the target app | round-trip tests; our reader must accept every file we write; manual import test per app before each writer ships; csTimer replacement warning |
| Spoofing | look-alike site | HSTS; custom domain only; docs link to the canonical URL |
| Secret leak | Vercel or Cloudflare token in a commit or log | secrets only in GitHub org secrets; push protection; gitleaks in CI |
| Denial of service | traffic spike | static assets at the edge; nothing to overload |

## HTTP headers (both environments)

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; worker-src 'self'; manifest-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'; object-src 'none'; upgrade-insecure-requests
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()
Cross-Origin-Opener-Policy: same-origin
```

Staging adds `X-Robots-Tag: noindex, nofollow`.

## Reporting

Private vulnerability reporting on GitHub; `SECURITY.md` in the org's `.github`.

// Deploy apps/web/dist to Vercel through the REST API: no CLI, no extra dependencies.
// Usage: node scripts/vercel-deploy.mjs <production|staging|preview>
// Env: VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID. Prints the deployment URL on the
// last line of stdout and, in GitHub Actions, sets the `url` step output.
// Headers follow docs/security.md; everything but production is marked noindex.
import { createHash } from "node:crypto";
import { appendFileSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const API = "https://api.vercel.com";
const target = process.argv[2];
if (!["production", "staging", "preview"].includes(target))
  fail("usage: vercel-deploy.mjs <production|staging|preview>");
const { VERCEL_TOKEN: token, VERCEL_ORG_ID: teamId, VERCEL_PROJECT_ID: project } = process.env;
if (!token || !teamId || !project)
  fail("VERCEL_TOKEN, VERCEL_ORG_ID and VERCEL_PROJECT_ID are required");

const dist = "apps/web/dist";

const csp = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self'",
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "worker-src 'self'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");
const security = {
  "Content-Security-Policy": csp,
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};
if (target !== "production") security["X-Robots-Tag"] = "noindex, nofollow";
const asList = (h) => Object.entries(h).map(([key, value]) => ({ key, value }));
const vercelJson = {
  headers: [
    { source: "/(.*)", headers: asList(security) },
    {
      source: "/assets/(.*)",
      headers: asList({ "Cache-Control": "public, max-age=31536000, immutable" }),
    },
  ],
};

function fail(message) {
  console.error(message);
  process.exit(1);
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

async function api(path, init = {}) {
  const url = `${API}${path}${path.includes("?") ? "&" : "?"}teamId=${teamId}`;
  const res = await fetch(url, {
    ...init,
    headers: { Authorization: `Bearer ${token}`, ...init.headers },
  });
  const text = await res.text();
  if (!res.ok) fail(`${init.method ?? "GET"} ${path} → ${res.status}: ${text.slice(0, 500)}`);
  return text ? JSON.parse(text) : {};
}

const files = walk(dist).map((path) => ({
  file: relative(dist, path).split(sep).join("/"),
  data: readFileSync(path),
}));
if (!files.some((f) => f.file === "index.html"))
  fail(`${dist}/index.html not found: build the web app first`);
files.push({ file: "vercel.json", data: Buffer.from(JSON.stringify(vercelJson)) });

const manifest = [];
for (const { file, data } of files) {
  const sha = createHash("sha1").update(data).digest("hex");
  await api("/v2/files", {
    method: "POST",
    headers: { "Content-Type": "application/octet-stream", "x-vercel-digest": sha },
    body: data,
  });
  manifest.push({ file, sha, size: data.length });
}

// The staging project's "production" is staging.cubesynk.myptr.cc.
const created = await api("/v13/deployments?skipAutoDetectionConfirmation=1", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    name: target === "production" ? "cubesynk" : "cubesynk-staging",
    project,
    files: manifest,
    projectSettings: {
      framework: null,
      buildCommand: null,
      installCommand: null,
      outputDirectory: null,
    },
    ...(target === "preview" ? {} : { target: "production" }),
    meta: { githubCommitSha: process.env.GITHUB_SHA ?? "local", target },
  }),
});

let state = created.readyState;
const started = Date.now();
while (!["READY", "ERROR", "CANCELED"].includes(state)) {
  if (Date.now() - started > 5 * 60_000)
    fail(`deployment ${created.id} still ${state} after 5 minutes`);
  await new Promise((r) => setTimeout(r, 3000));
  state = (await api(`/v13/deployments/${created.id}`)).readyState;
}
if (state !== "READY") fail(`deployment ${created.id} ended ${state}`);

// The host comes from the API response: accept only a plain *.vercel.app host before it
// reaches GITHUB_OUTPUT, so a crafted value can never inject extra outputs.
const host = String(created.url ?? "");
if (!/^[a-z0-9-]+\.vercel\.app$/.test(host))
  fail(`unexpected deployment host: ${JSON.stringify(host.slice(0, 100))}`);
const url = `https://${host}`;
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `url=${url}\n`);
console.log(`${target} deployment ready`);
console.log(url);

// Smoke test a deployed host: the page loads, its script loads, security headers are set.
// Usage: node scripts/smoke.mjs <https://host> <production|staging>
const [host, target] = process.argv.slice(2);
if (!host || !target) {
  console.error("usage: smoke.mjs <https://host> <production|staging>");
  process.exit(1);
}
const problems = [];
const check = (ok, message) => ok || problems.push(message);

let res;
for (let attempt = 1; attempt <= 10; attempt++) {
  res = await fetch(host, { redirect: "follow" }).catch((e) => ({ ok: false, status: String(e) }));
  if (res.ok) break;
  await new Promise((r) => setTimeout(r, 6000));
}
check(res.ok, `GET ${host} → ${res.status}`);
if (res.ok) {
  const html = await res.text();
  check(html.includes("CubeSynk"), "page does not mention CubeSynk");
  const h = res.headers;
  check(h.get("content-security-policy")?.includes("default-src 'self'"), "missing CSP");
  check(h.get("strict-transport-security")?.includes("max-age=31536000"), "missing HSTS");
  check(h.get("x-content-type-options") === "nosniff", "missing nosniff");
  check(h.get("referrer-policy") === "no-referrer", "missing Referrer-Policy");
  const robots = h.get("x-robots-tag") ?? "";
  if (target === "production") check(!robots.includes("noindex"), "production is noindex");
  else check(robots.includes("noindex"), "staging is indexable");
  const script = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
  check(script, "no module script in the page");
  if (script) {
    const js = await fetch(new URL(script, host));
    check(js.ok, `GET ${script} → ${js.status}`);
    check(
      js.headers.get("cache-control")?.includes("immutable"),
      "assets are not cached as immutable",
    );
  }
}
if (problems.length) {
  console.error(`Smoke test failed for ${host}:\n- ${problems.join("\n- ")}`);
  process.exit(1);
}
console.log(`Smoke test passed for ${host}`);

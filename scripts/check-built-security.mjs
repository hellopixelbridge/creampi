import assert from "node:assert/strict";
import worker from "../dist/server/index.js";

// Exercise the actual production renderer without a dev server or external network.
const nonces = [];
for (let i = 0; i < 2; i++) {
  const response = await worker.fetch(new Request("https://creampi.test/"));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  assert.match(response.headers.get("permissions-policy"), /camera=\(\)/);
  const csp = response.headers.get("content-security-policy");
  assert.ok(csp);
  assert.doesNotMatch(csp, /unsafe-eval/);
  const nonce = csp.match(/'nonce-([^']+)'/)?.[1];
  assert.ok(nonce);
  nonces.push(nonce);
  const html = await response.text();
  assert.ok(html.includes("Find something"));
  assert.ok(html.includes("creampi-hero.png"));
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.ok(scripts.length > 0);
  for (const [, attributes, body] of scripts) {
    if (body.trim()) assert.ok(attributes.includes(`nonce="${nonce}"`), "Inline script lacks the response nonce");
  }
}
assert.notEqual(nonces[0], nonces[1], "HTML requests must not reuse nonces");
console.log("Production HTML checks passed: security headers, distinct nonces, all inline scripts authorized, hero present.");

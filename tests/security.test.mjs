import test from "node:test";
import assert from "node:assert/strict";
import { LIMITS, boundedText, parseRoute, validateVideoFile, validateDuration, createSecurityPolicy } from "../lib/security.mjs";

test("malformed and oversized shared links safely return home", () => {
  for (const hash of ["#watch/%E0%A4%A", "#creator/%00", "#watch/a/b", "#watch/" + "a".repeat(600), "#unknown"]) {
    assert.equal(parseRoute(hash).view, "home");
  }
  assert.deepEqual(parseRoute("#creator/Mira%20Sol"), { view: "creator", id: "Mira Sol" });
  assert.deepEqual(parseRoute("#library/history"), { view: "library", id: "history" });
});

test("text boundaries reject non-text, remove controls, and cap oversized input", () => {
  assert.equal(boundedText({}, 30), "");
  assert.equal(boundedText("\u0000hello\nworld", 100), "hello\nworld");
  assert.equal(boundedText("x".repeat(1001), LIMITS.comment).length, 1000);
});

const mp4 = () => new File([new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112, 105, 115, 111, 109])], "clip.mp4", { type: "video/mp4" });
test("video checks permit supported containers and reject disguised files", async () => {
  await validateVideoFile(mp4());
  await validateVideoFile(new File([new Uint8Array([0x1a, 0x45, 0xdf, 0xa3])], "clip.webm", { type: "video/webm" }));
  await assert.rejects(validateVideoFile(new File(["<script>alert(1)</script>"], "clip.mp4", { type: "video/mp4" })), /valid MP4/);
  await assert.rejects(validateVideoFile(new File(["anything"], "clip.svg", { type: "video/mp4" })), /matching file type/);
  await assert.rejects(validateVideoFile(new File([], "clip.mp4", { type: "video/mp4" })), /250 MB/);
  await assert.rejects(validateVideoFile({ size: LIMITS.fileBytes + 1 }), /250 MB/);
  await assert.rejects(validateVideoFile(mp4(), LIMITS.sessionBytes), /500 MB/);
  await assert.rejects(validateVideoFile(mp4(), 0, LIMITS.videos), /5 local videos/);
});

test("duration gates reject unreadable and excessive videos", () => {
  for (const duration of [0, -1, NaN, Infinity, 1801]) assert.throws(() => validateDuration(duration));
  assert.throws(() => validateDuration(61, true), /60 seconds/);
  validateDuration(60, true);
  validateDuration(1800);
});

test("production CSP uses unpredictable per-response nonces without unsafe script execution", () => {
  const policies = Array.from({ length: 100 }, () => createSecurityPolicy());
  assert.equal(new Set(policies.map(p => p.nonce)).size, 100);
  for (const { nonce, csp } of policies) {
    assert.match(nonce, /^[A-Za-z0-9+/]{24}$/);
    assert.ok(csp.includes(`'nonce-${nonce}'`));
    const scriptPolicy = csp.split(";").find(p => p.trim().startsWith("script-src "));
    assert.doesNotMatch(scriptPolicy, /unsafe-inline|unsafe-eval/);
    assert.ok(csp.includes("object-src 'none'"));
    assert.ok(csp.includes("frame-ancestors 'self' https://chatgpt.com"));
  }
  assert.ok(createSecurityPolicy(false).csp.includes("'unsafe-eval'"));
});

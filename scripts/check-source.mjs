import { execFileSync } from "node:child_process";
import { readFileSync, lstatSync } from "node:fs";

// A lightweight accidental-secret guard. This does not replace a full secret scanner.
const files = [...new Set(execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8" }).split("\0").filter(Boolean))];
const patterns = [
  /\bgh[pousr]_[A-Za-z0-9]{30,}\b/,
  /\bgithub_pat_[A-Za-z0-9_]{50,}\b/,
  /\bAKIA[0-9A-Z]{16}\b/,
  /\bsk-(?:proj-)?[A-Za-z0-9_-]{40,}\b/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /https?:\/\/[^\s/@:]+:[^\s/@]+@/,
];
let failures = 0;
for (const file of files) {
  let stat;
  try { stat = lstatSync(file); } catch { continue; }
  if (stat.isSymbolicLink() || /(^|\/)(\.env(?:\..*)?|id_rsa|id_ed25519)$|\.(pem|key|p12|pfx)$/.test(file)) {
    console.error(`Blocked sensitive file or symlink: ${file}`); failures++; continue;
  }
  if (!stat.isFile() || stat.size > 2 * 1024 * 1024) continue;
  const content = readFileSync(file);
  if (content.includes(0)) continue;
  if (patterns.some(pattern => pattern.test(content.toString("utf8")))) {
    console.error(`Possible embedded credential in ${file}; inspect locally. Values are not logged.`); failures++;
  }
}
if (failures) process.exit(1);
console.log(`Source guard passed for ${files.length} files; no matching accidental credentials found.`);

import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";

/**
 * One-shot migration: bcrypt-hashes every plaintext password found in
 * data/candidates.json. Run once by Step4-Cleanup.ps1 (safe to re-run -
 * records already starting with $2a/$2b/$2y are skipped).
 */
const file = path.join(process.cwd(), "data", "candidates.json");
if (!fs.existsSync(file)) {
  console.log("[migrate] candidates.json not found - nothing to do.");
  process.exit(0);
}
let list;
try {
  list = JSON.parse(fs.readFileSync(file, "utf8") || "[]");
} catch (err) {
  console.error("[migrate] candidates.json is not valid JSON - aborting:", err.message);
  process.exit(1);
}
if (!Array.isArray(list)) {
  console.error("[migrate] candidates.json is not an array - aborting.");
  process.exit(1);
}
let changed = 0;
for (const candidate of list) {
  const password = candidate && candidate.password;
  if (typeof password === "string" && password.length > 0 && !/^\$2[aby]\$/.test(password)) {
    if (password.length > 128) {
      console.error("[migrate] skipping oversized legacy value for one record");
      continue;
    }
    candidate.password = bcrypt.hashSync(password, 12);
    changed++;
  }
}
fs.writeFileSync(file, JSON.stringify(list, null, 2), "utf8");
console.log(`[migrate] hashed ${changed} plaintext password(s). All other records already hashed or empty.`);
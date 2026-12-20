// Checks that every journey in the catalog has a file, and that the files
// have the fields the website needs. Run: npm run check

import { readFileSync, existsSync } from "node:fs";
import { CATALOG, FALLBACK } from "../functions/_lib/catalog.js";

let problems = 0;
const fail = (msg) => { console.error("✗ " + msg); problems++; };

for (const id of [...Object.keys(CATALOG), FALLBACK]) {
  const path = new URL(`../public/journeys/${id}.json`, import.meta.url);
  if (!existsSync(path)) { fail(`${id}: no file public/journeys/${id}.json`); continue; }

  let j;
  try { j = JSON.parse(readFileSync(path, "utf8")); }
  catch (e) { fail(`${id}: not valid JSON (${e.message})`); continue; }

  if (j.id !== id) fail(`${id}: "id" inside the file is "${j.id}"`);
  for (const k of ["name", "color", "reveal_art", "steps", "endings"]) if (!j[k]) fail(`${id}: missing "${k}"`);
  if (!j.endings?.default) fail(`${id}: needs a "default" ending`);

  (j.steps || []).forEach((s, i) => {
    for (const k of ["label", "title", "text", "art"]) if (!s[k]) fail(`${id}: step ${i + 1} missing "${k}"`);
    if (s.text && s.text.split(/\s+/).length > 25) fail(`${id}: step ${i + 1} text is over 25 words`);
  });

  for (const e of CATALOG[id]?.endings || []) {
    if (!j.endings?.[e]) fail(`${id}: catalog lists ending "${e}" but the file has none`);
  }
  for (const [k, e] of Object.entries(j.endings || {})) {
    for (const f of ["title", "text", "art", "fun_fact"]) if (!e[f]) fail(`${id}: ending "${k}" missing "${f}"`);
  }

  if (!j.reviewed_by) console.warn(`! ${id}: not fact-checked yet (reviewed_by is empty)`);
}

if (problems) { console.error(`\n${problems} problem(s) found.`); process.exit(1); }
console.log("✓ All journeys look good.");

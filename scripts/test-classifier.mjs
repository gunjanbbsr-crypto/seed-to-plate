// Runs every dish in tests/dishes.csv through the AI and reports mismatches.
// Calls the AI directly (not the database), so it never fills your cache.
// Run: ANTHROPIC_API_KEY=... npm run test:ai

import { readFileSync } from "node:fs";
import { classifyWithClaude as classifyWithAI, CLAUDE_MODEL as MODEL } from "../functions/_lib/classify-ai.js";

const key = process.env.ANTHROPIC_API_KEY;
if (!key) { console.error("Set ANTHROPIC_API_KEY first."); process.exit(1); }

const rows = readFileSync(new URL("../tests/dishes.csv", import.meta.url), "utf8")
  .trim().split("\n").slice(1).map((l) => l.split(","));

let pass = 0;
console.log(`Testing ${rows.length} dishes with ${MODEL}…\n`);

for (const [text, wantIng, wantEnd] of rows) {
  try {
    const r = await classifyWithAI(text, key);
    const ok = r.ingredient === wantIng && (!wantEnd || r.ending === wantEnd);
    if (ok) pass++;
    console.log(`${ok ? "✓" : "✗"} ${text.padEnd(24)} → ${r.ingredient}/${r.ending} (${r.match})` +
      (ok ? "" : `   expected ${wantIng}/${wantEnd || "-"}`));
  } catch (e) {
    console.log(`✗ ${text.padEnd(24)} → error: ${e.message}`);
  }
}

console.log(`\n${pass}/${rows.length} correct (${Math.round((pass / rows.length) * 100)}%)`);

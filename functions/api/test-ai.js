// GET /api/test-ai
// Runs the 41 test dishes through the AI and shows how many it got right.
// Open it in a browser after deploying. To protect your free AI allowance,
// it runs at most once every 6 hours and otherwise shows the last result.
// (Runs where nothing worked, e.g. the AI was down, don't count.)
// It never touches the meal log or the saved matches.

import { classifyDish, modelName } from "../_lib/classify-ai.js";
import { TEST_DISHES } from "../_lib/test-dishes.js";

const HOURS_BETWEEN_RUNS = 6;

function esc(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function page(run, note) {
  const rows = JSON.parse(run.results)
    .map((r) => `<tr class="${r.ok ? "ok" : "bad"}"><td>${r.ok ? "✓" : "✗"}</td><td>${esc(r.text)}</td>
      <td>${esc(r.got)}</td><td>${r.ok ? "" : esc(r.want)}</td></tr>`)
    .join("");
  const pct = Math.round((run.correct / run.total) * 100);
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AI test: ${pct}%</title>
<style>body{font:15px system-ui,sans-serif;max-width:720px;margin:32px auto;padding:0 16px;color:#1F2A1F}
h1{font-size:28px;margin:0 0 4px}p{color:#5B6159;margin:0 0 20px}table{border-collapse:collapse;width:100%}
td,th{text-align:left;padding:6px 8px;border-bottom:1px solid #E5E8E3}.bad{background:#FDECEA}th{font-size:13px;color:#5B6159}</style></head>
<body><h1>${run.correct} / ${run.total} correct (${pct}%)</h1>
<p>Model: ${esc(run.model)} · Run at ${esc(run.created_at)} UTC${note ? ` · ${esc(note)}` : ""}</p>
<table><tr><th></th><th>Dish</th><th>AI answered</th><th>Expected</th></tr>${rows}</table></body></html>`;
}

export async function onRequestGet({ env }) {
  const last = await env.DB.prepare("SELECT * FROM test_runs WHERE correct > 0 ORDER BY id DESC LIMIT 1").first();
  if (last) {
    const ageHours = (Date.now() - Date.parse(last.created_at.replace(" ", "T") + "Z")) / 36e5;
    if (ageHours < HOURS_BETWEEN_RUNS) {
      const next = Math.ceil(HOURS_BETWEEN_RUNS - ageHours);
      return html(page(last, `next fresh run allowed in about ${next} h`));
    }
  }

  // Ask about several dishes at once, so the whole test finishes in well under a minute.
  async function check(t) {
    let got = "error";
    let ok = false;
    try {
      const r = await classifyDish(t.text, env);
      got = r.ingredient === "none" ? "none" : `${r.ingredient} / ${r.ending}`;
      ok = r.ingredient === t.ingredient && (!t.ending || r.ending === t.ending);
    } catch (e) {
      got = "error: " + String(e.message).slice(0, 80);
    }
    return { text: t.text, got, want: t.ending ? `${t.ingredient} / ${t.ending}` : t.ingredient, ok };
  }
  const results = [];
  const BATCH = 8;
  for (let i = 0; i < TEST_DISHES.length; i += BATCH) {
    results.push(...(await Promise.all(TEST_DISHES.slice(i, i + BATCH).map(check))));
  }

  const correct = results.filter((r) => r.ok).length;
  const run = {
    created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
    model: modelName(env),
    correct,
    total: results.length,
    results: JSON.stringify(results),
  };
  await env.DB.prepare("INSERT INTO test_runs (model, correct, total, results) VALUES (?, ?, ?, ?)")
    .bind(run.model, run.correct, run.total, run.results).run();
  return html(page(run, "fresh run"));
}

function html(body) {
  return new Response(body, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

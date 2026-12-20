// GET /api/test-ai            → part 1 of the test dishes, with the default model
// GET /api/test-ai?part=2     → the next batch (the free plan limits how many
//                               AI calls one page load may make, so the test is split)
// GET /api/test-ai?model=...  → try one of the allowed Cloudflare models instead
//
// Each part runs at most once every 6 hours per model (to save your free
// AI allowance) and otherwise shows the last result. Runs where nothing
// worked don't count. It never touches the meal log or the saved matches.

import { classifyDish, modelName, CLOUDFLARE_MODELS } from "../_lib/classify-ai.js";
import { TEST_DISHES } from "../_lib/test-dishes.js";

const HOURS_BETWEEN_RUNS = 6;
const PART_SIZE = 13; // worst case 3 tries per dish stays under the free plan's 50

function esc(s) {
  return String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

function page(run, part, parts, model, note) {
  const results = JSON.parse(run.results);
  const rows = results
    .map((r) => `<tr class="${r.ok ? "ok" : "bad"}"><td>${r.ok ? "✓" : "✗"}</td><td>${esc(r.text)}</td>
      <td>${esc(r.got)}</td><td>${r.ok ? "" : esc(r.want)}</td><td>${r.ms ? (r.ms / 1000).toFixed(1) + " s" : ""}</td></tr>`)
    .join("");
  const timed = results.filter((r) => r.ms);
  const avg = timed.length ? (timed.reduce((a, r) => a + r.ms, 0) / timed.length / 1000).toFixed(1) : "?";
  const q = (p) => `?part=${p}${model ? `&model=${encodeURIComponent(model)}` : ""}`;
  const nav = Array.from({ length: parts }, (_, i) =>
    i + 1 === part ? `<b>Part ${i + 1}</b>` : `<a href="${q(i + 1)}">Part ${i + 1}</a>`).join(" · ");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>AI test part ${part}: ${run.correct}/${run.total}</title>
<style>body{font:15px system-ui,sans-serif;max-width:760px;margin:32px auto;padding:0 16px;color:#1F2A1F}
h1{font-size:26px;margin:0 0 4px}p{color:#5B6159;margin:0 0 16px}table{border-collapse:collapse;width:100%}
td,th{text-align:left;padding:6px 8px;border-bottom:1px solid #E5E8E3}.bad{background:#FDECEA}th{font-size:13px;color:#5B6159}a{color:#1E7A44}</style></head>
<body><h1>Part ${part} of ${parts}: ${run.correct} / ${run.total} correct</h1>
<p>Model: ${esc(run.model)} · average ${avg} s per dish · run at ${esc(run.created_at)} UTC${note ? ` · ${esc(note)}` : ""}</p>
<p>${nav}</p>
<table><tr><th></th><th>Dish</th><th>AI answered</th><th>Expected</th><th>Time</th></tr>${rows}</table></body></html>`;
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const parts = Math.ceil(TEST_DISHES.length / PART_SIZE);
  const part = Math.min(Math.max(parseInt(url.searchParams.get("part") || "1", 10) || 1, 1), parts);
  const asked = url.searchParams.get("model");
  const model = asked && CLOUDFLARE_MODELS.includes(asked) ? asked : null;
  const testEnv = model ? { ...env, CF_MODEL: model, ANTHROPIC_API_KEY: undefined } : env;
  const label = `${modelName(testEnv)} #${part}`;

  const last = await env.DB.prepare(
    "SELECT * FROM test_runs WHERE model = ? AND correct > 0 ORDER BY id DESC LIMIT 1"
  ).bind(label).first();
  if (last) {
    const ageHours = (Date.now() - Date.parse(last.created_at.replace(" ", "T") + "Z")) / 36e5;
    if (ageHours < HOURS_BETWEEN_RUNS) {
      const next = Math.ceil(HOURS_BETWEEN_RUNS - ageHours);
      return html(page(last, part, parts, model, `saved result; a fresh run is allowed in about ${next} h`));
    }
  }

  const dishes = TEST_DISHES.slice((part - 1) * PART_SIZE, part * PART_SIZE);
  async function check(t) {
    let got = "error";
    let ok = false;
    const start = Date.now();
    try {
      const r = await classifyDish(t.text, testEnv);
      got = r.ingredient === "none" ? "none" : `${r.ingredient} / ${r.ending}`;
      ok = r.ingredient === t.ingredient && (!t.ending || r.ending === t.ending);
    } catch (e) {
      got = "error: " + String(e.message).slice(0, 80);
    }
    return { text: t.text, got, want: t.ending ? `${t.ingredient} / ${t.ending}` : t.ingredient, ok, ms: Date.now() - start };
  }
  const results = [];
  for (let i = 0; i < dishes.length; i += 7) {
    results.push(...(await Promise.all(dishes.slice(i, i + 7).map(check))));
  }

  const correct = results.filter((r) => r.ok).length;
  const run = {
    created_at: new Date().toISOString().slice(0, 19).replace("T", " "),
    model: label,
    correct,
    total: results.length,
    results: JSON.stringify(results),
  };
  await env.DB.prepare("INSERT INTO test_runs (model, correct, total, results) VALUES (?, ?, ?, ?)")
    .bind(run.model, run.correct, run.total, run.results).run();
  return html(page(run, part, parts, model, "fresh run"));
}

function html(body) {
  return new Response(body, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } });
}

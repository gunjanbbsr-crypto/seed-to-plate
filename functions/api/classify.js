// POST /api/classify
// Body: { text, meal_slot, session_id, lang }
// 1. Clean the text  2. Check saved matches  3. Otherwise ask the AI
// 4. Log the meal  5. Tell the website which journey to show

import { classifyDish } from "../_lib/classify-ai.js";
import { FALLBACK } from "../_lib/catalog.js";

const MAX_LEN = 60;
const SLOTS = ["breakfast", "lunch", "snack", "dinner"];

export function toDishKey(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFKC")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_LEN);
}

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Send JSON" }, 400);
  }

  const raw = String(body.text || "").slice(0, MAX_LEN);
  const dishKey = toDishKey(raw);
  if (!dishKey) return json({ error: "Tell us one dish" }, 400);

  const mealSlot = SLOTS.includes(body.meal_slot) ? body.meal_slot : null;
  const sessionId = String(body.session_id || "").slice(0, 64) || null;
  const lang = String(body.lang || "").slice(0, 16) || null;
  const country = request.cf?.country || null;

  // 1. Have we matched this dish before?
  let result = null;
  const saved = await env.DB.prepare(
    "SELECT ingredient, ending FROM dish_matches WHERE dish_key = ?"
  ).bind(dishKey).first();

  if (saved) {
    result = { dish: dishKey, ingredient: saved.ingredient, ending: saved.ending || "default", match: "cached" };
    await env.DB.prepare(
      "UPDATE dish_matches SET times_seen = times_seen + 1 WHERE dish_key = ?"
    ).bind(dishKey).run();
  } else {
    // 2. Ask the AI
    try {
      const ai = await classifyDish(dishKey, env);
      result = { dish: ai.dish || dishKey, ingredient: ai.ingredient, ending: ai.ending, match: ai.match };

      // Save only confident matches, so the next visitor skips the AI.
      if (ai.match === "confident" && ai.ingredient !== "none") {
        await env.DB.prepare(
          "INSERT OR IGNORE INTO dish_matches (dish_key, ingredient, ending, source) VALUES (?, ?, ?, 'ai')"
        ).bind(dishKey, ai.ingredient, ai.ending).run();
      }
    } catch (err) {
      console.error(err);
      result = { dish: dishKey, ingredient: "none", ending: "default", match: "error" };
    }
  }

  // A "guess" still gets its journey (it's usually right), but it isn't saved
  // to dish_matches, so the AI looks at it fresh next time and you can review it in the log.
  const matched = result.ingredient !== "none";
  const journey = matched ? result.ingredient : FALLBACK;
  const ending = matched ? result.ending : "default";

  // 3. Log the meal (the research diary)
  const logId = crypto.randomUUID();
  await env.DB.prepare(
    `INSERT INTO meal_logs (id, session_id, meal_slot, raw_input, dish_key, ingredient, match, ending, country, lang)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    logId, sessionId, mealSlot, raw, dishKey,
    matched ? result.ingredient : null, result.match, ending, country, lang
  ).run();

  return json({
    log_id: logId,
    dish: result.dish,
    journey,
    ending,
    fallback: !matched,
  });
}

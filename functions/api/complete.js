// POST /api/complete
// Body: { log_id }
// Marks that a visitor reached the last stop of their journey.

export async function onRequestPost({ request, env }) {
  let body = {};
  try {
    body = await request.json();
  } catch {}

  const logId = String(body.log_id || "").slice(0, 64);
  if (!logId) return new Response(null, { status: 400 });

  await env.DB.prepare("UPDATE meal_logs SET completed = 1 WHERE id = ?").bind(logId).run();
  return new Response(null, { status: 204 });
}

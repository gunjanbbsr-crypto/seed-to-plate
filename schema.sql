-- Seed to Plate database (Cloudflare D1 / SQLite)

-- The research diary: one row every time someone types a meal. Never edited,
-- except `completed` when they reach the last stop.
CREATE TABLE IF NOT EXISTS meal_logs (
  id          TEXT PRIMARY KEY,                 -- random id from the server
  created_at  TEXT DEFAULT (datetime('now')),   -- UTC
  session_id  TEXT,                             -- random id kept in the browser; no personal data
  meal_slot   TEXT,                             -- breakfast / lunch / snack / dinner
  raw_input   TEXT,                             -- exactly what they typed
  dish_key    TEXT,                             -- cleaned: "masala dosa"
  ingredient  TEXT,                             -- "rice", or NULL on a miss
  match       TEXT,                             -- cached / confident / guess / no_match / error
  ending      TEXT,                             -- "dosa" or "default"
  completed   INTEGER DEFAULT 0,                -- 1 = reached the last stop
  country     TEXT,                             -- 2-letter code from Cloudflare
  lang        TEXT                              -- browser language
);

CREATE INDEX IF NOT EXISTS idx_logs_created ON meal_logs (created_at);
CREATE INDEX IF NOT EXISTS idx_logs_dish ON meal_logs (dish_key);

-- The dictionary: one row per unique dish. Checked before calling the AI.
-- Fix a wrong match here and every future visitor gets the fix.
CREATE TABLE IF NOT EXISTS dish_matches (
  dish_key    TEXT PRIMARY KEY,                 -- "masala dosa"
  ingredient  TEXT NOT NULL,                    -- "rice"
  ending      TEXT,                             -- "dosa"
  source      TEXT,                             -- 'ai' or 'manual'
  times_seen  INTEGER DEFAULT 1,
  reviewed    INTEGER DEFAULT 0,                -- 1 = you checked it
  created_at  TEXT DEFAULT (datetime('now'))
);

-- Results of the built-in AI test page (/api/test-ai). Keeps it from running too often.
CREATE TABLE IF NOT EXISTS test_runs (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at  TEXT DEFAULT (datetime('now')),
  model       TEXT,
  correct     INTEGER,
  total       INTEGER,
  results     TEXT                              -- JSON
);

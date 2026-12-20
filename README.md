# Seed to Plate: prototype

Type what you ate, and see how its key ingredient travelled from the field to your plate.

This prototype has **3 journeys** (rice, wheat, milk) plus a **water** journey for dishes it doesn't know yet.

## What's inside

```
public/                  The website (plain HTML, CSS and JavaScript, no build step)
  index.html             The four screens
  styles.css             The look, matching the mockup
  app.js                 Screen logic; talks to /api/classify
  art.js                 Placeholder drawings (swap for real illustrations later)
  journeys/*.json        The journeys: one file per ingredient

functions/               The server (runs on Cloudflare)
  api/classify.js        Saved match → or ask the AI → log the meal → pick a journey
  api/complete.js        Marks that a visitor reached the last stop
  api/test-ai.js         A page that tests the AI on 41 dishes
  _lib/catalog.js        The ingredient list the AI may choose from
  _lib/classify-ai.js    The AI instructions; uses Cloudflare's free AI, or Claude if a key is set

schema.sql               Creates the database tables
wrangler.toml            Cloudflare settings
tests/dishes.csv         51 test dishes with the expected answer
scripts/                 `npm run check` and `npm run test:ai`
```

## How it runs

- **Cloudflare Pages** hosts the website and the server functions. It rebuilds automatically whenever the code on GitHub changes.
- **Cloudflare D1** is the database (the `DB` binding).
- **Cloudflare Workers AI** matches dishes to ingredients (the `AI` binding). It's free up to a daily allowance, with no API key needed.
- **Optional:** to use Claude instead (usually more accurate), add an `ANTHROPIC_API_KEY` secret in the Pages project settings. The site switches over automatically. Claude API usage is billed separately from a Claude Pro subscription.

## Set up (once, all in the browser)

1. **GitHub:** create a repository and upload this folder's contents.
2. **Cloudflare → Storage & databases → D1 → Create:** name it `seed-to-plate`. Open its **Console** and paste in everything from `schema.sql`, then run it.
3. **Copy the database ID** from the D1 page into `wrangler.toml` (on GitHub, use the pencil icon to edit the file).
4. **Cloudflare → Workers & Pages → Create → Pages → Connect to Git:** pick the repository. Leave the build command empty and set the output directory to `public`. Then deploy.
5. Open `https://<your-project>.pages.dev` and try "spaghetti" or "fried rice".
6. Open `https://<your-project>.pages.dev/api/test-ai` to see how well the AI handles the test dishes. They're split into 4 parts (links at the top of the page), because the free plan limits how many AI calls one page load can make. Each part runs at most once every 6 hours per model, to save your free allowance.

**Recommended:** add a rate limiting rule for `/api/classify` (Cloudflare dashboard → your domain → Security → WAF), once you're on your own domain.

## Running it on your computer (optional, for developers)

```bash
npm install
npx wrangler login
npm run db:local
npm run dev          # http://localhost:8788
```

The AI binding calls Cloudflare's servers even during local development, so it uses your free allowance.

## Looking at your research data

Run these in the **Console** tab of your D1 database in the Cloudflare dashboard. Some useful queries:

```sql
-- Most popular dishes
SELECT dish_key, COUNT(*) AS n FROM meal_logs GROUP BY dish_key ORDER BY n DESC LIMIT 30;

-- Misses: what to build next
SELECT dish_key, COUNT(*) AS n FROM meal_logs WHERE ingredient IS NULL GROUP BY dish_key ORDER BY n DESC;

-- How many people finish a journey
SELECT ROUND(100.0 * SUM(completed) / COUNT(*), 1) AS percent_finished FROM meal_logs;

-- By meal time
SELECT meal_slot, COUNT(*) FROM meal_logs GROUP BY meal_slot;

-- AI matches you haven't checked yet
SELECT * FROM dish_matches WHERE reviewed = 0 ORDER BY times_seen DESC;
```

To **fix a wrong match**, update the dictionary. Every future visitor gets the fix:

```sql
UPDATE dish_matches SET ingredient = 'wheat', ending = 'roti', source = 'manual', reviewed = 1
WHERE dish_key = 'aloo paratha';
```

To get a spreadsheet, copy query results from the console, or export with `npx wrangler d1 export seed-to-plate --remote --output=backup.sql`.

## Adding a journey

1. Copy `public/journeys/rice.json` to a new file (for example `potato.json`) and rewrite it. Use 4 steps plus endings, one short sentence per step, and a `default` ending.
2. Add the same id and ending names to `functions/_lib/catalog.js`, with a `hint` listing dishes it covers.
3. Run `npm run check` to catch any missing fields.
4. Add a few test dishes to the test lists and open `/api/test-ai` after it deploys.
5. Commit to GitHub; Cloudflare redeploys on its own.

**Before launch:** every journey's facts need checking against a reliable source. Fill in `sources` and `reviewed_by` in each file. `npm run check` warns until you do.

## Changing the drawings

The pictures in `art.js` are simple placeholders. To use a real illustration, put the file in `public/art/` and set that step's `"art"` to its path, for example `"/art/rice-paddy.png"`. Use a 334 × 300 shape (or any image with the same proportions).

## Testing the AI

Open `/api/test-ai` on your site. It sends the test dishes to the AI in 4 parts and shows which ones it got wrong and how long each took, without touching your meal log or saved matches. The last 10 dishes weren't used when writing the AI's instructions, so they're the fairest check. To compare models, add a model to `CLOUDFLARE_MODELS` and open the page with `?model=` followed by its name. To test new instructions sooner than 6 hours later, run `DELETE FROM test_runs;` in the D1 console.

To change the model, edit the `CLOUDFLARE_MODELS` list at the top of `functions/_lib/classify-ai.js` (the first one that works is used), or add a `CF_MODEL` variable in the Pages project settings. Add new test dishes to both `tests/dishes.csv` and `functions/_lib/test-dishes.js`.

## Privacy

The site stores no names, emails or IP addresses. Each browser gets a random id so you can count unique visitors, and the country comes from Cloudflare as a two-letter code. Add a one-line privacy note to the site before launch.

# mermaids

An interactive stats page for the **Mermaids** Sleeper fantasy football league. It covers the current season and every season back to 2021.

Views:

- **Standings**: record, points for and against, all-play record, luck, streak, last 5 results, weekly-score sparkline and a power rank. Every column sorts, and the playoff cut line is marked.
- **Race**: a bump chart of each team's standings place after each week, or its running points against the league average.
- **Weekly scores**: a heatmap of every score, shaded by where it ranked that week, plus a plot of average against consistency.
- **Luck**: points for against points against, wins above or below expected, and all-play records.
- **Volatility**: each team's variance index (SD of weekly scores ÷ average), plus bust % and boom %. A bust is a week more than one league standard deviation below the league's season average; a boom is more than one above it. Includes a dot plot of every weekly score against those thresholds.
- **Matchups**: every game for any week, plus the season's closest games, blowouts and shootouts.
- **History**: champions, an all-time table, each manager's finish by season, a head-to-head matrix and league records.

Pick a season with the buttons in the header. Click any team to follow it across every view.

## Updating the data

`data/league.json` is a snapshot pulled from the Sleeper API. To refresh it:

```sh
node scripts/fetch-data.mjs 1315604720248688640
```

This needs Node 18 or later. Behind an HTTP proxy, add `NODE_USE_ENV_PROXY=1`. The script follows `previous_league_id` back through every season.

## Hosting on GitHub Pages

The page is static, so GitHub Pages can serve it straight from the repo: **Settings → Pages → Deploy from a branch**, branch `main`, folder `/ (root)`. Pages on a private repo needs a paid GitHub plan; on a free plan, make the repo public first.

On Pages, the page shows `data/league.json` straight away, then reloads everything live from Sleeper, so it's always current. The snapshot is only the fallback.

## Running it locally

Serve the folder with `python3 -m http.server`, then open http://localhost:8000. Opening `index.html` straight from disk can't load the JSON.

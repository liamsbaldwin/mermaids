# mermaids

An interactive stats page for the **Mermaids** Sleeper fantasy football league. It covers the current season and every season back to 2021.

Views:

- **Standings**: record, points for and against, all-play record, luck, streak, last 5 results, weekly-score sparkline and a power rank. Every column sorts, and the playoff cut line is marked.
- **Race**: a bump chart of each team's standings place after each week, or its running points against the league average.
- **Weekly scores**: a heatmap of every score, shaded by where it ranked that week, plus a plot of average against consistency.
- **Luck**: points for against points against, wins above or below expected, and all-play records.
- **Matchups**: every game for any week, plus the season's closest games, blowouts and shootouts.
- **History**: champions, an all-time table, each manager's finish by season, a head-to-head matrix and league records.

Pick a season with the buttons in the header. Click any team to follow it across every view.

## Updating the data

`data/league.json` is a snapshot pulled from the Sleeper API. To refresh it:

```sh
node scripts/fetch-data.mjs 1315604720248688640
```

This needs Node 18 or later. Behind an HTTP proxy, add `NODE_USE_ENV_PROXY=1`. The script follows `previous_league_id` back through every season.

## Running it

Serve the folder: `python3 -m http.server`, then open http://localhost:8000. Opening `index.html` straight from disk can't load the JSON. The folder also works as-is on GitHub Pages.

On a normal web host, the **Refresh from Sleeper** button in the footer reloads everything live from Sleeper. Without a `data/league.json`, the page asks for a league ID and fetches it live.

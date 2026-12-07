// Pull every season of a Sleeper league into data/league.json for the page.
// Usage: node scripts/fetch-data.mjs <league_id>
import { createRequire } from 'node:module';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const { loadLeagueHistory } = createRequire(import.meta.url)('../sleeper.js');

const id = process.argv[2];
if (!id) { console.error('Usage: node scripts/fetch-data.mjs <league_id>'); process.exit(1); }

const data = await loadLeagueHistory(id, { onProgress: m => console.log('  ' + m) });
const out = join(here, '..', 'data', 'league.json');
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(data));
console.log(`Wrote ${out}: ${data.seasons.length} season(s), ${data.seasons[0]?.name}`);

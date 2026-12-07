/* Sleeper league loader, shared by the page (browser) and scripts/fetch-data.mjs (Node).
   Follows previous_league_id back through every season of the league and returns
   one normalized object: { fetched, state, seasons: [newest first] }. */
(function (root) {
  const API = 'https://api.sleeper.app/v1';

  async function getJSON(fetchFn, path) {
    const res = await fetchFn(API + path);
    if (!res.ok) throw new Error('Sleeper ' + res.status + ' on ' + path);
    return res.json();
  }

  async function loadSeason(fetchFn, leagueId, state, onProgress) {
    const [league, users, rosters] = await Promise.all([
      getJSON(fetchFn, '/league/' + leagueId),
      getJSON(fetchFn, '/league/' + leagueId + '/users'),
      getJSON(fetchFn, '/league/' + leagueId + '/rosters'),
    ]);
    if (!league) throw new Error('No Sleeper league with ID ' + leagueId);
    const s = league.settings || {};
    const isCurrent = league.season === state.league_season || league.season === state.season;
    const inProgress = isCurrent && league.status !== 'complete';
    // Never ask for weeks that haven't started yet.
    let lastWeek = Math.max(s.last_scored_leg || 0, s.playoff_week_start ? s.playoff_week_start + 3 : 17);
    lastWeek = Math.min(lastWeek, 18);
    if (inProgress) lastWeek = Math.min(lastWeek, state.week || state.leg || 1);
    if (league.status === 'pre_draft' || league.status === 'drafting') lastWeek = 0;

    const weekNums = Array.from({ length: lastWeek }, (_, i) => i + 1);
    onProgress && onProgress(league.season + ': ' + weekNums.length + ' weeks');
    const raw = await Promise.all(weekNums.map(w => getJSON(fetchFn, '/league/' + leagueId + '/matchups/' + w).catch(() => [])));
    let bracket = [];
    try { bracket = (await getJSON(fetchFn, '/league/' + leagueId + '/winners_bracket')) || []; } catch (e) { bracket = []; }

    const userById = {};
    for (const u of users || []) userById[u.user_id] = u;
    const teams = (rosters || []).map(r => {
      const u = userById[r.owner_id] || {};
      const st = r.settings || {};
      return {
        rid: r.roster_id,
        uid: r.owner_id || 'roster-' + r.roster_id,
        owner: u.display_name || 'Team ' + r.roster_id,
        team: (u.metadata && u.metadata.team_name) || u.display_name || 'Team ' + r.roster_id,
        ppts: st.ppts != null ? st.ppts + (st.ppts_decimal || 0) / 100 : null,
        moves: st.total_moves || 0,
      };
    });

    const weeks = [];
    raw.forEach((games, i) => {
      const g = (games || []).map(m => ({ rid: m.roster_id, mid: m.matchup_id, pts: Math.round((m.points || 0) * 100) / 100 }));
      if (g.some(x => x.pts > 0)) weeks.push({ week: i + 1, games: g });
    });

    // Drop weeks after the last playoff round (Sleeper still reports scores for them).
    const rounds = bracket.reduce((m, x) => Math.max(m, x.r || 0), 0);
    if (rounds && s.playoff_week_start) {
      const end = s.playoff_week_start + rounds - 1;
      while (weeks.length && weeks[weeks.length - 1].week > end) weeks.pop();
    }
    const final = bracket.find(m => m.p === 1 && m.w);
    const ridToUid = r => (teams.find(t => t.rid === r) || {}).uid || null;
    const liveWeek = inProgress && weeks.length && weeks[weeks.length - 1].week === (state.week || state.leg) ? state.week || state.leg : null;

    return {
      season: league.season,
      leagueId: league.league_id,
      name: league.name,
      status: league.status,
      prev: league.previous_league_id,
      settings: {
        playoffStart: s.playoff_week_start || 0,
        playoffTeams: s.playoff_teams || 0,
        median: !!s.league_average_match,
      },
      teams,
      weeks,
      liveWeek,
      champion: final ? ridToUid(final.w) : null,
      // Final placings from the winners bracket: { uid: place } (1 = champion).
      places: Object.fromEntries(bracket.filter(m => m.p && m.w && m.l).flatMap(m => [[ridToUid(m.w), m.p], [ridToUid(m.l), m.p + 1]])),
      runnerUp: final ? ridToUid(final.l) : null,
    };
  }

  async function loadLeagueHistory(leagueId, opts) {
    opts = opts || {};
    const fetchFn = opts.fetch || root.fetch.bind(root);
    const state = await getJSON(fetchFn, '/state/nfl');
    const seasons = [];
    const seen = new Set();
    let id = String(leagueId).trim();
    while (id && id !== '0' && !seen.has(id) && seasons.length < 25) {
      seen.add(id);
      const season = await loadSeason(fetchFn, id, state, opts.onProgress);
      seasons.push(season);
      id = season.prev;
    }
    return { fetched: new Date().toISOString(), state: { season: state.season, week: state.week, type: state.season_type }, seasons };
  }

  const api = { loadLeagueHistory };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Sleeper = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);

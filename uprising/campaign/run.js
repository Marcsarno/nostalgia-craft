// The campaign around the levels: what carries over and what happens in between.
(function (G) {
const node = typeof module !== 'undefined', K = node ? require('./rules.js') : G.Rules, L = node ? require('./levels.js') : G.Levels;
const TUNE = { rest: .1, patch: .2, floor: .3, hard: [1, 1, 1, 1, 1.3], hit: [1.55, 1.35, 1.3, 1.05, 1.8], wit: [.7, .8, .9, .95, 1], cap: [2, 2, 2, 3, 3], retry: .25 }; // rest: share of missing health back after a level. patch: of full health, when a hero chooses Patch Up. floor: nobody starts a level below this.
if (node && process.env.TUNE) Object.assign(TUNE, JSON.parse(process.env.TUNE));
const fresh = seed => ({ seed: seed | 0, at: 0, hp: Object.fromEntries(K.ORDER.map(h => [h, K.HEROES[h].hp])), ups: Object.fromEntries(K.ORDER.map(h => [h, []])), tries: 0, log: [] });
const begin = run => K.start(L[run.at], { seed: run.seed + run.at * 7919 + run.tries * 104729, hp: run.hp, ups: run.ups, hard: TUNE.hard[run.at], hit: TUNE.hit[run.at], wit: TUNE.wit[run.at], cap: TUNE.cap[run.at] });
function offer(run, id, rnd) { const all = K.DECK[id].filter(c => (c.up || c.upb || c.uph || c.upr) && !run.ups[id].includes(c.id)).map(c => c.id); for (let i = all.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [all[i], all[j]] = [all[j], all[i]]; } return all.slice(0, 2); }
function after(run, S) { for (const h of K.heroes(S)) { const max = h.max, hp = h.down || h.out ? 0 : h.hp; run.hp[h.id] = Math.min(max, Math.max(Math.round(max * TUNE.floor), Math.round(hp + (max - hp) * TUNE.rest))); } run.log.push({ id: S.level, rounds: S.round, fit: K.fit(S) }); }
function choose(run, id, what) { const max = K.HEROES[id].hp; if (what === 'heal') run.hp[id] = Math.min(max, run.hp[id] + Math.round(max * TUNE.patch)); else run.ups[id] = run.ups[id].concat(what); }
function retry(run) { run.tries++; for (const id of K.ORDER) { const max = K.HEROES[id].hp; run.hp[id] = Math.min(max, run.hp[id] + Math.round(max * TUNE.retry)); } } // you lost: same level again, with some health back
const api = { TUNE, fresh, begin, offer, after, choose, retry, LEVELS: L }; G.Run = api; if (node) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

// Walks every possible combination of choices through the real story.js. No browser needed.
global.window = {}; const fs = require('fs'), G = __dirname + '/../../game/';
for (const f of ['dialogue.js', 'js/story.js', 'js/shots.js']) eval(fs.readFileSync(G + f, 'utf8'));
const D = window.DIALOGUE, S = window.STORY, lines = new Map(D.lines.map(l => [l.id, l])), ch = new Map(D.choices.map(c => [c.id, c]));
const used = new Set(), shots = new Set(), ends = {}, refusals = {}, bad = new Set(), times = []; let paths = 0;
const T = l => typeof l.time === 'number' ? l.time : Math.max(D.timing.shortestLine, .7 + l.text.length / D.timing.charactersPerSecond);
async function run(plan) {                                   // plan: answers so far; returns the next question's options, or the ending
  let i = 0, sec = 0; const heard = [], s = S.fresh(), ask = {}; let lastShot = null;
  const g = { amb() {}, flute() {}, stopFlute() {}, fx() {}, meter() {}, async slash() { sec += .7; }, async wait(x) { sec += x; }, async trust(w, n) { if (w === 'hana') s.hana += n; else s.trust += n; sec += .5; if (Number.isNaN(s.trust)) bad.add('trust NaN'); },
    async shot(n, o) { shots.add(n); lastShot = n; sec += (o && o.hold) || 0; }, async say(id, sh) { if (sh) { shots.add(sh); lastShot = sh; } if (!lines.has(id)) { bad.add('missing line ' + id); return; } used.add(id); heard.push(id); sec += T(lines.get(id)) + D.timing.pauseAfterLine * .6 + .12; },
    async choose(id, sh) { if (sh) shots.add(sh); if (!ch.has(id)) bad.add('missing choice ' + id); if (i < plan.length) { ask[id] = plan[i]; sec += 4; return plan[i++]; } throw { q: id, n: ch.get(id).options.length }; },
    async duel(c) { shots.add(c.stage); if (c.last) { used.add(c.last.say); heard.push(c.last.say); } for (const k in c.talk || {}) c.talk[k].forEach(x => { used.add(x); heard.push(x); sec += 2; }); sec += c.rounds * 2.9 + 4 + (c.waves ? (c.waves - 1) * 1.6 : 0); }, async ending(n, sh) { shots.add(sh); return { end: n }; } };
  let c = S.first, hops = 0; try { while (true) { if (!S.chapters[c]) { bad.add('missing chapter ' + c); return {}; } if (++hops > 40) { bad.add('loop'); return {}; } const n = await S.chapters[c](g, s); if (n.end) return { end: n.end, s, heard, ask, sec }; c = n; } } catch (e) { if (e.q) return e; throw e; }
}
(async () => {
  const stack = [[]]; while (stack.length) {
    const p = stack.pop(), r = await run(p); if (r.q) { for (const k of ['A', 'B', 'C', 'S']) if (k === 'S' || 'ABC'.indexOf(k) < r.n) stack.push([...p, k]); continue; }
    if (!r.end) continue; paths++; ends[r.end] = (ends[r.end] || 0) + 1; times.push([r.sec, r.end]); const { s, heard: h, ask } = r, x = h.find(l => /^X0/.test(l));
    // story logic
    if (r.end === 'Together' && s.trust < S.need) bad.add('Together below trust'); if (ask.C6 === 'C' && s.trust >= S.need && r.end !== 'Together') bad.add('Together refused with enough trust');
    if (x) refusals[x] = (refusals[x] || 0) + 1; if (x === 'X01' && s.c4 !== 'A') bad.add('X01 wrong'); if (x === 'X02' && s.c5 !== 'C') bad.add('X02 wrong'); if (x === 'X03' && s.c2 !== 'C') bad.add('X03 wrong'); if (x === 'X04' && s.c3 !== 'B') bad.add('X04 wrong');
    if (h.includes('O15') && s.c3 === 'B') bad.add('Kuroda "corrected" a man Ren killed'); if (h.includes('G23a') && s.c3 === 'B') bad.add('dead guard speaks'); if (h.includes('A45a') !== (s.c1 === 'B')) bad.add('A45 mismatch'); if (h.includes('A42a') && s.c3 !== 'A') bad.add('A42 mismatch');
  }
  const un = [...lines.keys()].filter(l => !used.has(l)); times.sort((a, b) => a[0] - b[0]); const f = x => Math.floor(x / 60) + ':' + String(Math.round(x % 60)).padStart(2, '0');
  console.log('paths', paths, 'endings', ends, 'refusals', refusals); console.log('unused lines', un, 'problems', [...bad]);
  for (const e of ['Obey', 'Escape', 'Together']) { const t = times.filter(x => x[1] === e).map(x => x[0]); console.log(e, 'length', f(t[0]), 'to', f(t[t.length - 1])); }
  const miss = [...shots].filter(n => !window.SHOTS[n]); console.log('shots used', shots.size, 'not defined yet', miss.length, process.argv[2] === '-v' ? miss.join(' ') : '');
  process.exitCode = bad.size || un.length ? 1 : 0;
})();

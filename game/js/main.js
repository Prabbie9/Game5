/* Runs the story: timing, input, saving, duels. */
(function () {
  const { $, store, keep } = UI, D = window.DIALOGUE, T = D.interface;
  let s = null, run = 0, paused = false, skip = null, keyDir = null, pickKey = null; const speed = () => window.TESTING ? (window.TEST_SPEED || 1) : 1;
  class Stop extends Error {}
  const alive = r => { if (r !== run) throw new Stop(); };
  /* a pausable wait. fn(fraction left) runs every frame; resolves 'time', or whatever cancel(value) is given */
  function wait(sec, fn, hook) {
    const me = run; return new Promise((res, rej) => {
      let left = sec, lastT = performance.now(), over = false; const done = v => { if (!over) { over = true; res(v); } }; if (hook) hook(done);
      (function f() { if (over) return; if (me !== run) { over = true; return rej(new Stop()); } const n = performance.now(), dt = Math.min(.1, (n - lastT) / 1000); lastT = n; if (!paused) { left -= dt * speed(); if (fn) fn(Math.max(0, left / sec)); } left <= 0 ? done('time') : requestAnimationFrame(f); })();
    });
  }
  const lineTime = l => typeof l.time === 'number' ? l.time : Math.max(D.timing.shortestLine, .7 + l.text.length / D.timing.charactersPerSecond);

  const g = {
    wait: sec => wait(sec), amb: (m) => Sound.ambience(m), flute: (n, v, d) => Sound.flute(n, v, d), stopFlute: t => Sound.stopFlute(t), fx: (n, v, r, w) => Sound.fx(n, v, r, w),
    async shot(name, o) { o = o || {}; const me = run; await Stage.show(name, o); alive(me); if (o.hold) await wait(o.hold, null, d => { skip = d; }); skip = null; },
    async say(id, shot) {
      const l = UI.line[id], me = run; if (!l) throw new Error('missing line ' + id); if (shot) await g.shot(shot); window.LOG && LOG.push(id);
      const v = await Sound.voice(id); alive(me); UI.subtitle(id); Stage.speak(l.who, v ? (isFinite(v.audio.duration) ? v.audio.duration : 6) : Math.min(lineTime(l) * .82, .25 + l.text.length / 17));
      if (v) { let out = false; await wait(600, null, d => { v.done.then(() => d('voice')); skip = () => { out = true; v.stop(); }; }).catch(e => { v.audio.pause(); throw e; }); if (!out) await wait(D.timing.pauseAfterLine); }
      else { let t0 = performance.now(); await wait(lineTime(l), null, d => { skip = () => { if (performance.now() - t0 > 220) d('skip'); }; }); await wait(D.timing.pauseAfterLine * .6); }
      skip = null; alive(me); UI.subtitle(null); Stage.speak(null); await wait(.12);
    },
    async choose(id, shot) {
      if (shot) await g.shot(shot); const me = run; UI.subtitle(null); Sound.fx('s_bell', .5); let ans = 'S', tick = 99;
      const c = UI.options(id, k => fin && fin(k)); let fin = null;
      const r = await wait(c.seconds * (store.slow ? 1.6 : 1), k => { UI.timer(k); const n = Math.ceil(k * c.seconds); if (n <= 3 && n < tick && n > 0) Sound.fx('s_tick', .7); tick = n; }, d => { fin = d; pickKey = i => { const o = c.options[i]; if (o) d('ABC'[i]); }; if (window.AUTO) setTimeout(() => { const a = window.AUTO(id, c); if (a) d(a); }, 30); });
      pickKey = null; fin = null; ans = r === 'time' ? 'S' : r; window.LOG && LOG.push(id + ':' + ans); if (ans !== 'S') Sound.fx('s_ink', .8); await UI.endOptions(ans); alive(me); return ans;
    },
    async trust(who, n) {                                  // hana: what she has seen. told: she passes it on. aki: directly
      if (who === 'hana') { s.hana += n; UI.meter('hana', s.hana, n); UI.toast(n > 0 ? T.hanaWarms : T.hanaCools, n > 0); }
      else { s.trust += n; UI.meter('aki', s.trust, n); UI.toast(who === 'told' ? (n > 0 ? T.hanaSpeaksWell : T.hanaSpeaksIll) : (n > 0 ? T.akiWarms : T.akiCools), n > 0); }
      s.meter = who === 'hana' ? 'hana' : 'aki'; Sound.fx(n > 0 ? 's_bell' : 's_drop', .5, n > 0 ? 1.25 : .8); await wait(.5);
    },
    meter(w) { s.meter = w; UI.meter(w, w === 'hana' ? s.hana : s.trust); },
    async slash() { Sound.fx('s_swing2', .9); await wait(.12); Sound.fx('s_cut', .9); Stage.slash([.86, .12], [.1, .9]); Stage.shake(.008); await wait(.55); },
    duel: cfg => duel(cfg),
    ending: async name => ({ end: name })
  };

  /* ---- duels: read the stance, answer the same way in time ---- */
  const DIRS = ['high', 'middle', 'low'];
  async function duel(cfg) {
    const me = run, slow = store.slow ? 1.6 : 1; UI.subtitle(null); UI.meter(null);
    for (;;) {                                              // until won. Losing comes back here
      const F = await Fighters.begin(cfg); alive(me); let lives = 3, prevDir = null, lost = false; UI.duel(true, lives, [0, cfg.rounds]); Sound.fx('s_drum', .7); await wait(1.1);
      if (cfg.teach) UI.teach(T.duelTeach);
      for (let i = 0; i < cfg.rounds && !lost; i++) {
        const lastOne = i === cfg.rounds - 1; if (cfg.waves && i && i % (cfg.rounds / cfg.waves) === 0) { await F.nextRival(); alive(me); }
        if (lastOne && cfg.last) { F.weary(); await g.say(cfg.last.say); alive(me); }
        let dir = lastOne && cfg.last ? cfg.last.dir : i === 0 && cfg.first ? cfg.first : pick(prevDir); prevDir = dir;
        const show = cfg.teach || store.slow, full = (cfg.window + (cfg.end - cfg.window) * (i / Math.max(1, cfg.rounds - 1))) * slow, feint = cfg.feints && i >= 2 && i % 2 === 0;
        await wait(.25 + Math.random() * .5);
        if (feint) { const f = pick(dir); F.stance(f); await wait(.55); }
        F.stance(dir); await wait(.20);
        let got = null; keyDir = null;
        await wait(full, k => UI.cue(k, dir, show), d => { keyDir = v => { got = v; d('key'); }; if (window.AUTO_DUEL) setTimeout(() => { const a = window.AUTO_DUEL(dir, i, cfg); if (a && keyDir) keyDir(a); }, 0); }); keyDir = null; alive(me);
        const ok = got === dir; UI.cueEnd(ok); window.LOG && LOG.push('duel:' + cfg.rival + ':' + dir + ':' + ok);
        if (ok) { await F.exchange(dir, lastOne || (cfg.waves && (i + 1) % (cfg.rounds / cfg.waves) === 0)); UI.duel(true, lives, [i + 1, cfg.rounds]); if (cfg.teach && i >= 1) UI.teach(''); if (cfg.talk && cfg.talk[i + 1]) for (const l of cfg.talk[i + 1]) await g.say(l); }
        else { lives--; UI.duel(true, lives, [i, cfg.rounds]); await F.hurt(dir, lives <= 0); i--; if (lives <= 0) lost = true; }
        alive(me);
      }
      if (!lost) { await wait(.7); UI.duel(false); await F.end(); alive(me); if (s.meter) g.meter(s.meter); return; }
      UI.teach(T.duelLost); await wait(1.9); UI.teach('');
    }
  }
  const pick = not => { const a = DIRS.filter(d => d !== not); return a[Math.floor(Math.random() * a.length)]; };

  /* ---- chapters and saving ---- */
  async function play(ch) {
    const me = ++run; paused = Stage.paused = false; UI.duel(false); UI.subtitle(null); $('#choice').hidden = true; UI.ending(null); if (s.meter) g.meter(s.meter); else UI.meter(null); document.body.classList.add('playing');
    try {
      for (;;) {
        store.save = { ch, s: { ...s } }; if (ch === 'torches') store.atChoice = { ...s }; keep(); window.LOG && LOG.push('>' + ch);
        const next = await STORY.chapters[ch](g, s); alive(me);
        if (next.end) { store.save = null; keep(); UI.meter(null); window.LOG && LOG.push('END:' + next.end); await g.shot({ Obey: 'o_fall', Escape: 'e_fruit', Together: 'g_tree' }[next.end]); UI.ending(next.end, act => { UI.ending(null); if (act === 'choice') { s = { ...store.atChoice }; play('torches'); } else if (act === 'restart') { s = STORY.fresh(); play(STORY.first); } else toTitle(); }); return; }
        ch = next;
      }
    } catch (e) { if (!(e instanceof Stop)) { console.error(e); window.LOG && LOG.push('ERROR ' + e.message); $('#load').classList.add('on'); $('#load span').textContent = e.message; } }
  }
  function toTitle() { run++; Sound.stopFlute(); Sound.ambience({ a_wind: .35 }); UI.duel(false); UI.meter(null); UI.subtitle(null); $('#choice').hidden = true; document.body.classList.remove('playing'); Stage.show('title'); UI.title(true, go); }
  function go(cont) { Sound.start(); Sound.setEnabled(store.sound); UI.title(false); Sound.fx('s_ink', .8); if (cont && store.save && STORY.chapters[store.save.ch]) { s = Object.assign(STORY.fresh(), store.save.s); play(store.save.ch); } else { s = STORY.fresh(); play(STORY.first); } }
  function menu(on) { if (on && !document.body.classList.contains('playing')) return; paused = Stage.paused = on; Sound.hold(on); UI.menu(on, a => { UI.menu(false); paused = Stage.paused = false; Sound.hold(false); if (a === 'title') toTitle(); }); }

  /* ---- input ---- */
  $('#menuBtn').onclick = e => { e.stopPropagation(); menu($('#menu').hidden); };
  addEventListener('keydown', e => {
    if (e.key === 'Escape') return menu($('#menu').hidden); if (paused) return; const k = e.key.toLowerCase();
    const d = { arrowup: 'high', w: 'high', arrowleft: 'middle', arrowright: 'middle', a: 'middle', d: 'middle', arrowdown: 'low', s: 'low' }[k];
    if (keyDir && d) { e.preventDefault(); const f = keyDir; keyDir = null; return f(d); }
    if (pickKey && /^[1-3]$/.test(k)) return pickKey(+k - 1);
    if ((k === ' ' || k === 'enter') && skip && !(document.activeElement && document.activeElement.tagName === 'BUTTON')) { e.preventDefault(); skip('skip'); }
  });
  let sx = 0, sy = 0, swiped = false;
  addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; swiped = false; });
  addEventListener('pointermove', e => { if (!keyDir || swiped || paused || (e.pointerType === 'mouse' && !e.buttons)) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.hypot(dx, dy) < 26) return; swiped = true; const f = keyDir; keyDir = null; f(Math.abs(dx) > Math.abs(dy) ? 'middle' : dy < 0 ? 'high' : 'low'); });
  addEventListener('click', e => { if (!paused && skip && !e.target.closest('button')) skip('skip'); });
  addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('visibilitychange', () => { if (document.hidden && document.body.classList.contains('playing') && !window.TESTING) menu(true); });

  /* ---- start ---- */
  (async () => {
    UI.loading(true);
    try { await Stage.init($('#stage')); UI.skin(); await Stage.show('title'); UI.loading(false); UI.title(true, go); }
    catch (e) { console.error(e); $('#load span').textContent = /webgl2/.test(e.message) ? 'This browser cannot draw the game. Please update it, or try Chrome, Edge, Firefox or Safari 15 or newer.' : 'Something is missing: ' + e.message + '. Make sure the whole folder was unzipped.'; }
  })();
  window.GAME = { play: (ch, st) => { s = Object.assign(STORY.fresh(), st); UI.title(false); return play(ch); }, get state() { return s; }, g, wait };
})();

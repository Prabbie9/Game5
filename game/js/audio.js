/* Sound: looping weather, flute, effects and optional voices.
   Everything plays through ordinary <audio>-decoded buffers when possible. Because browsers block
   fetch() on file://, the sounds are shipped as base64 inside assets/sound.js. */
(function () {
  let ctx = null, master, musicBus, ambBus, fxBus, voiceBus, enabled = true;
  const buffers = {}, loops = {}; let music = null;
  const SRC = () => window.SOUND_DATA || {};
  function b64(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
  function bus(v) { const g = ctx.createGain(); g.gain.value = v; g.connect(master); return g; }
  function start() {                                     // must run inside a tap or key press
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = enabled ? 1 : 0;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; master.connect(comp); comp.connect(ctx.destination);
    musicBus = bus(.62); ambBus = bus(.8); fxBus = bus(.85); voiceBus = bus(1);
    // decode effects first: they must be ready the moment a blade moves
    const names = Object.keys(SRC()).sort((a, b) => (a[0] === 's' ? 0 : 1) - (b[0] === 's' ? 0 : 1));
    names.reduce((p, n) => p.then(() => load(n)), Promise.resolve());
  }
  function load(n) {
    if (buffers[n]) return buffers[n];
    if (!ctx || !SRC()[n]) return Promise.resolve(null);
    return buffers[n] = new Promise(r => ctx.decodeAudioData(b64(SRC()[n]), r, () => r(null)));
  }
  function ramp(p, v, s) { const t = ctx.currentTime; p.cancelScheduledValues(t); p.setValueAtTime(p.value, t); p.linearRampToValueAtTime(v, t + s); }
  // ambience: {a_rain:.6, a_wind:.3}. Anything not listed fades away.
  let want = {};
  function ambience(mix, fade) {
    want = mix || {}; fade = fade || 2.2; if (!ctx) return;
    for (const n in loops) ramp(loops[n].g.gain, want[n] || 0, fade);
    for (const n in want) if (!loops[n]) {
      const g = ctx.createGain(); g.gain.value = 0; g.connect(ambBus); loops[n] = { g };
      load(n).then(b => { if (!b) return; const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .5; s.loopEnd = Math.min(16.5, b.duration); s.connect(g); s.start(0, .5); ramp(g.gain, want[n] || 0, fade); });
    }
  }
  function flute(name, vol, delay) {
    if (!ctx) return; stopFlute(1.8); if (!name) return;
    const me = music = { g: ctx.createGain() }; me.g.gain.value = vol == null ? 1 : vol; me.g.connect(musicBus);
    load(name).then(b => { if (!b || music !== me) return; me.s = ctx.createBufferSource(); me.s.buffer = b; me.s.connect(me.g); me.s.start(ctx.currentTime + (delay || 0)); });
  }
  function stopFlute(s) { if (!ctx || !music) return; const m = music; music = null; ramp(m.g.gain, 0, s || 1.5); if (m.s) try { m.s.stop(ctx.currentTime + (s || 1.5) + .1); } catch (e) {} }
  function fx(name, vol, rate, when) {
    if (!ctx) return; load(name).then(b => { if (!b) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = rate || 1; g.gain.value = vol == null ? 1 : vol; s.connect(g); g.connect(fxBus); s.start(ctx.currentTime + (when || 0)); });
  }

  /* Voices. A file voices/H01.mp3 (or .ogg .m4a .wav) is picked up by itself.
     Resolves to a playing handle, or null when there is no file for that line. */
  const known = {}; let talking = null;
  function voice(id) {
    if (known[id] === null) return Promise.resolve(null);
    const exts = known[id] ? [known[id]] : ['mp3', 'ogg', 'm4a', 'wav'];
    return new Promise(res => {
      let i = 0;
      (function next() {
        if (i >= exts.length) { known[id] = null; return res(null); }
        const ext = exts[i++], a = new Audio(); let settled = false;
        const fail = () => { if (settled) return; settled = true; a.removeAttribute('src'); next(); };
        const ok = () => {
          if (settled) return; settled = true; known[id] = ext; a.volume = enabled ? 1 : 0;
          const h = { audio: a, stop() { a.pause(); h.finish(); }, finish: null };
          h.done = new Promise(r => { h.finish = r; a.onended = r; a.onerror = r; }); talking = a; h.done.then(() => { if (talking === a) talking = null; });
          if (music && music.g) ramp(musicBus.gain, .32, .3);
          h.done.then(() => musicBus && ramp(musicBus.gain, .62, .8));
          a.play().then(() => res(h), () => res(null));
        };
        a.oncanplaythrough = ok; a.onerror = fail; a.preload = 'auto'; a.src = 'voices/' + id + '.' + ext; a.load();
        setTimeout(fail, 2500);                          // never let a missing file hold up the story
      })();
    });
  }
  function hold(on) { if (talking) on ? talking.pause() : talking.play().catch(() => {}); }      // the menu pauses a voice too
  function setEnabled(v) { enabled = v; if (talking) talking.volume = v ? 1 : 0; if (ctx) ramp(master.gain, v ? 1 : 0, .3); }
  document.addEventListener('visibilitychange', () => { if (!ctx) return; document.hidden ? ctx.suspend() : ctx.resume(); });
  window.Sound = { start, ambience, flute, stopFlute, fx, voice, hold, setEnabled, get on() { return enabled; } };
})();

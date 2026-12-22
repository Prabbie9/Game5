/* Everything drawn as text and buttons: subtitles, choices, trust, duel prompts, menus. */
(function () {
  const $ = s => document.querySelector(s), D = window.DIALOGUE, T = D.interface;
  const line = {}, choice = {}; D.lines.forEach(l => line[l.id] = l); D.choices.forEach(c => choice[c.id] = c);
  const KEY = 'persimmon-promise'; let store = { subs: true, sound: true, slow: false, endings: [], save: null, atChoice: null };
  try { store = Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };

  function skin() {                                         // painted brush shapes for the buttons
    const r = document.documentElement.style; ['ui_stroke', 'ui_wash', 'ui_ring'].forEach(n => window.ART && ART[n] && r.setProperty('--' + n, 'url("' + ART[n] + '")'));
  }
  function subtitle(id) {
    const s = $('#sub'), c = $('#caption'); if (!id) { s.classList.remove('on'); c.classList.remove('on'); return; }
    const l = line[id]; if (!l) throw new Error('no line ' + id);
    if (l.who === 'CAPTION') { s.classList.remove('on'); c.textContent = l.text; c.classList.add('on'); return; }   // place and time, always shown
    c.classList.remove('on'); if (!store.subs) { s.classList.remove('on'); return; }
    s.querySelector('b').textContent = D.speakers[l.who] || ''; s.dataset.who = l.who; s.querySelector('p').textContent = l.text; s.classList.remove('on'); void s.offsetWidth; s.classList.add('on');
  }
  /* ---- trust: five persimmons on a branch, painted in as trust grows ---- */
  const FR = [[34, 47], [72, 40], [108, 50], [144, 41], [180, 49]];
  function drawMeter() {
    $('#meter svg').innerHTML = '<path d="M4 20C40 12 70 24 108 17S178 14 206 22" fill="none" stroke="#1c1814" stroke-width="3.4" stroke-linecap="round"/><path d="M4 20C40 13 74 21 108 18" fill="none" stroke="#1c1814" stroke-width="5" stroke-linecap="round" opacity=".55"/>' +
      FR.map(([x, y], i) => `<g><path d="M${x} ${y - 12}C${x - 1} ${y - 19} ${x + 3} ${y - 24} ${x + 1} 18" fill="none" stroke="#1c1814" stroke-width="1.7"/><path class="skin" d="M${x - 12} ${y}c0-10 7-12 12.500-11.500 8 .3 12.300 4 11.800 12.300-.6 8-6 11-12.600 10.600C${x - 8} ${y + 11.500} ${x - 12} ${y + 7} ${x - 12} ${y}z"/><path class="fruit" data-i="${i}" d="M${x - 12} ${y}c0-10 7-12 12.500-11.500 8 .3 12.300 4 11.800 12.300-.6 8-6 11-12.600 10.600C${x - 8} ${y + 11.500} ${x - 12} ${y + 7} ${x - 12} ${y}z"/><path d="M${x - 6} ${y - 10}l6-2.500 6.500 2.200-4 3.200-2.300-1-2.600 1.500z" fill="#2a2a20"/></g>`).join('');
  }
  function meter(who, v, hop) {                            // v = -4..6 or so; shown on five fruits
    const m = $('#meter'); if (!who) { m.hidden = true; return; } if (!m.dataset.d) { drawMeter(); m.dataset.d = 1; }
    m.hidden = false; $('#meterName').textContent = who === 'hana' ? T.trustHana : T.trustAki; const lv = Math.max(0, Math.min(5, 2 + v));
    m.querySelectorAll('.fruit').forEach((f, i) => { const k = Math.max(0, Math.min(1, lv - i)); f.style.opacity = k; f.style.transform = `scale(${.35 + .65 * k})`; });
    if (hop) { m.classList.remove('up', 'down'); void m.offsetWidth; m.classList.add(hop > 0 ? 'up' : 'down'); }
  }
  let toastT; function toast(x, good) { const t = $('#toast'); t.textContent = x; t.className = 'on ' + (good ? 'good' : 'bad'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2900); }
  /* ---- choices ---- */
  function options(id, pick) {
    const c = choice[id], o = $('#opts'); $('#prompt').textContent = c.prompt || ''; o.innerHTML = ''; o.className = 'n' + c.options.length;
    c.options.forEach((x, i) => { const b = el('button', 'opt'); b.append(el('span', 'k', String(i + 1)), el('span', 't', x.text)); b.dataset.k = 'ABC'[i]; b.onclick = e => { e.stopPropagation(); pick('ABC'[i], b); }; o.append(b); });
    $('#choice').hidden = false; $('#choice').classList.remove('done'); void $('#choice').offsetWidth; $('#choice').classList.add('on'); timer(1); return c;
  }
  const timer = k => { $('#timer i').style.transform = `scaleX(${Math.max(0, k)})`; $('#timer').classList.toggle('late', k < .33); };
  function endOptions(k) { const c = $('#choice'); c.classList.add('done'); c.querySelectorAll('.opt').forEach(b => { b.classList.toggle('chosen', b.dataset.k === k); b.disabled = true; }); return new Promise(r => setTimeout(() => { c.classList.remove('on'); setTimeout(() => { c.hidden = true; r(); }, 260); }, k === 'S' ? 120 : 520)); }
  /* ---- duel ---- */
  const ARW = { high: 'M0 34C-3 8 2 -12 0 -34M-17 -15C-9 -22 -3 -28 0 -36C5 -27 11 -21 18 -16', low: 'M0 -34C3 -8 -2 12 0 34M-17 15C-9 22 -3 28 0 36C5 27 11 21 18 16', middle: 'M-32 0C-10 -3 12 2 32 0M15 -17C22 -9 28 -4 36 0C28 5 22 11 16 18' };
  function duel(on, lives, rounds) { $('#duel').hidden = !on; document.body.classList.toggle('fighting', !!on); if (on) { $('#lives').innerHTML = Array.from({ length: 3 }, (_, i) => `<i class="${i < lives ? '' : 'out'}"></i>`).join(''); if (rounds) $('#rounds').innerHTML = Array.from({ length: rounds[1] }, (_, i) => `<i class="${i < rounds[0] ? 'won' : ''}"></i>`).join(''); } if (!on) { cue(null); teach(''); } }
  function cue(k, dir, show) {                            // k = share of time left; dir only drawn when teaching or slow duels are on
    const c = $('#cue'); if (k == null) { c.classList.remove('on'); return; } const s = c.firstElementChild, L = 2 * Math.PI * 50; let p = s.querySelector('.r');
    if (!p) { s.innerHTML = `<circle class="b" r="50"/><circle class="r" r="50" transform="rotate(-90)" stroke-dasharray="${L}"/><path class="a"/>`; p = s.querySelector('.r'); }
    p.style.strokeDashoffset = L * (1 - k); s.querySelector('.a').setAttribute('d', show ? ARW[dir] : ''); c.querySelector('span').textContent = show ? T[dir] : ''; c.classList.add('on'); c.classList.toggle('late', k < .35); c.classList.remove('ok', 'no');
  }
  const cueEnd = ok => { const c = $('#cue'); c.classList.add(ok ? 'ok' : 'no'); setTimeout(() => c.classList.remove('on'), 180); };
  const teach = x => { const t = $('#teach'); t.textContent = x || ''; t.classList.toggle('on', !!x); };
  /* ---- pages ---- */
  const btn = (x, f, c) => { const b = el('button', 'btn ' + (c || ''), x); b.onclick = e => { e.stopPropagation(); f(e); }; return b; };
  function found(box) { box.innerHTML = ''; box.append(el('span', '', T.endingsFound)); ['Obey', 'Escape', 'Together'].forEach(e => box.append(el('em', store.endings.includes(e) ? 'got' : '', store.endings.includes(e) ? T['ending' + e] : '?'))); }
  function title(on, go) {
    const t = $('#title'); t.classList.toggle('off', !on); if (!on) return; t.querySelector('h1').innerHTML = ''; T.title.split(' ').forEach(w => t.querySelector('h1').append(el('span', '', w), ' '));
    const b = t.querySelector('.btns'); b.innerHTML = ''; if (store.save) b.append(btn(T.continue, () => go(true), 'main'), btn(T.restart, () => go(false))); else b.append(btn(T.begin, () => go(false), 'main')); found($('#found'));
    b.append(tog('subs', T.subtitles), tog('sound', T.sound));
  }
  function tog(k, label) { const b = btn('', () => { store[k] = !store[k]; keep(); draw(); if (k === 'sound') Sound.setEnabled(store.sound); if (k === 'subs' && !store.subs) $('#sub').classList.remove('on'); document.dispatchEvent(new CustomEvent('setting', { detail: k })); }, 'tog'); const draw = () => { b.textContent = label + ' ' + (store[k] ? T.on : T.off); b.setAttribute('aria-pressed', store[k]); }; draw(); return b; }
  function menu(on, act) {
    const m = $('#menu'); m.hidden = !on; if (!on) return; const c = m.firstElementChild; c.innerHTML = '';
    c.append(tog('subs', T.subtitles), tog('sound', T.sound), tog('slow', T.slowDuels), btn(T.continue, () => act('close'), 'main'), btn(T.backToTitle, () => act('title')));
  }
  function ending(name, act) {
    const e = $('#end'); e.hidden = !name; if (!name) return; if (!store.endings.includes(name)) { store.endings.push(name); keep(); }
    e.querySelector('h2').textContent = T['ending' + name]; e.querySelector('p').textContent = T['ending' + name + 'Text']; const b = e.querySelector('.btns'); b.innerHTML = '';
    if (store.atChoice) b.append(btn(T.replayChoice, () => act('choice'), 'main')); b.append(btn(T.restart, () => act('restart')), btn(T.backToTitle, () => act('title'))); found(e.querySelector('.found'));
  }
  const loading = on => $('#load').classList.toggle('on', !!on);
  window.UI = { $, line, choice, store, keep, skin, subtitle, meter, toast, options, timer, endOptions, duel, cue, cueEnd, teach, title, menu, ending, loading };
})();

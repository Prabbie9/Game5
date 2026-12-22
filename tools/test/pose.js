// contact sheet of duel frames: node pose.js out.png rival "stance:high,wait:.4,exchange:high,..." W H  (steps time by hand)
const { chromium } = require('playwright'); const [,, out, rival, script, W, H, step] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: +W || 960, height: +H || 540 } });
  p.on('console', m => /error|warn/i.test(m.type()) && !/GPU stall/.test(m.text()) && console.log(m.type(), m.text().slice(0, 300))); p.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 400)));
  await p.addInitScript(() => { window.TESTING = true; }); await p.goto('file:///home/user/Game5/game/index.html'); await p.waitForFunction(() => window.Stage && Stage.cur, null, { timeout: 9000 });
  await p.evaluate(async ([r]) => { UI.title(false); document.body.classList.add('playing'); Stage.manual(); window.F = await Fighters.begin({ stage: r.split('@')[1] || 'd_village', rival: r.split('@')[0], rounds: 4 }); for (let i = 0; i < 60; i++) Stage.step(1 / 30); }, [rival]);
  const cmds = script.split(','), shots = []; let n = 0;
  for (const c of cmds) { const [k, v, v2] = c.split(':'); if (k === 'wait') { await p.evaluate(s => { const n = Math.round(s * 60); for (let i = 0; i < n; i++) Stage.step(1 / 60); }, +v); } else if (k === 'pose') await p.evaluate(([a, b]) => { Fighters.D.ren.go([[a, .3, 'io']]); Fighters.D.rival.go([[b, .3, 'io']]); for (let i = 0; i < 50; i++) Stage.step(1 / 60); }, [v, v2]); else await p.evaluate(([k, v, l]) => { F[k](v, l === 'last'); }, [k, v, v2]);
    if (k === 'wait' || k === 'pose') { const f = `/opt/art/shot/${process.pid}_${n++}.png`; await p.screenshot({ path: f }); shots.push(f); } }
  await b.close(); require('child_process').execFileSync('python3', ['/home/user/Game5/tools/art/sheet.py', out, '330', '3', ...shots]);
})();

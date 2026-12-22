// node ui.js W H out.png "js to run in page" [dpr]
const { chromium } = require('playwright'); const [,, W, H, out, js, dpr] = process.argv;
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: +dpr || 1 });
  p.on('pageerror', e => console.log('PAGEERROR', e.message.slice(0, 300))); p.on('console', m => m.type() === 'error' && console.log(m.text().slice(0, 300))); await p.addInitScript(() => { window.TESTING = true; });
  await p.goto('file:///home/user/Game5/game/index.html'); await p.waitForFunction(() => window.Stage && Stage.cur, null, { timeout: 9000 }); await p.evaluate(async j => { Stage.manual(); await (0, eval)('(async()=>{' + j + '})()'); for (let i = 0; i < 90; i++) Stage.step(1 / 30); }, js); await p.waitForTimeout(700); await p.screenshot({ path: out }); await b.close(); })();

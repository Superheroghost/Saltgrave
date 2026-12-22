// Loads the built game, then every room, and prints any error with the room it came from.
const { chromium } = require('F:/ViperSafe Site/node_modules/playwright');
(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }), errs = [];
  p.on('pageerror', e => errs.push(e.message + ' ' + e.stack.split('\n').slice(0, 4).join(' | '))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto('file:///F:/Test-Opus-5.6-Bossrush/Saltgrave.html'); await p.waitForTimeout(500); if (errs.length) { console.log(errs); process.exit(1); } await p.screenshot({ path: 'tests/out/title.png' });
  const r = await p.evaluate(() => {
    window.__nopause = window.__manual = true; const out = []; UI.begin(0, NEW());
    for (const id in ROOMS) { try { S.p = null; S.mode = 'play'; loadRoom(id); if (UI.cur) UI.close(); __game.step(40); render(); } catch (e) { out.push(id + ': ' + e.stack.split('\n').slice(0, 3).join(' | ')); } }
    return out;
  });
  const u = [...new Set(r.map(s => s.replace(/^\w+: /, '')))]; console.log(r.length, 'rooms failed'); u.slice(0, 12).forEach(s => console.log('-', r.find(q => q.endsWith(s)).split(':')[0], s.replace(/file:\/\/\/F:\/Test-Opus-5.6-Bossrush\/Saltgrave.html/g, ''))); console.log('page errors', [...new Set(errs)].slice(0, 8)); await b.close();
})();

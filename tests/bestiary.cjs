// Every foe side by side, resting and striking: node tests/bestiary.cjs [ids]. Writes tests/out/bestiary-*.png
const { chromium } = require('F:/ViperSafe Site/node_modules/playwright');
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 1000 } }); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 300)));
  await p.goto('file:///F:/Test-Opus-5.6-Bossrush/Saltgrave.html'); await p.evaluate(() => { window.__nopause = window.__manual = true; UI.begin(0, NEW()); UI.cur && UI.close(); return document.fonts.ready; });
  const ids = process.argv[2] ? process.argv[2].split(',') : await p.evaluate(() => Object.keys(FOES)), per = 28;
  for (let i = 0; i * per < ids.length; i++) {
    const url = await p.evaluate(ids => { const c = document.createElement('canvas'); c.width = 1680; c.height = 1120; const old = g; g = c.getContext('2d'); g.fillStyle = css(mix(PAL.sky1, PAL.bone, .35)); g.fillRect(0, 0, 1680, 1120); S.p = null; loadRoom('salt6');
      ids.forEach((id, n) => { const cx = n % 7 * 240, cy = (n / 7 | 0) * 280 + 230; for (const [q, dx] of [[0, 62], [1, 176]]) { const f = makeFoe(id, 0, 600, {}); f.hung = 0; f.face = 1; f.x = 0; f.y = 0; f.aggro = !!q; f.state = 'patrol'; if (q) { const A = Object.keys(f.def.atk)[0], L = f.def.atk[A].seq(0); const s = L.find(s => s.hit) || L.find(s => s.fn) || L[0]; f.pose = { ...f.def.idle, ...(s.p || {}) }; } g.save(); g.translate(cx + dx, cy); g.scale(1.25, 1.25); f.def.draw(f); g.restore(); } g.fillStyle = '#000'; g.font = '15px sans-serif'; g.fillText(id + ' ' + FOES[id].n, cx + 10, cy + 28); }); const u = c.toDataURL(); g = old; return u; }, ids.slice(i * per, (i + 1) * per));
    require('fs').writeFileSync(`tests/out/bestiary-${i}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(`tests/out/bestiary-${i}.png`);
  }
  await b.close();
})();

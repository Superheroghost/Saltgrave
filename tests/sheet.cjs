// Screenshots: node tests/sheet.cjs rooms|bosses|menus [ids]. Writes tests/out/*.png and one contact sheet per twelve.
const { chromium } = require('F:/ViperSafe Site/node_modules/playwright'), cp = require('node:child_process');
const [, , kind = 'rooms', arg = ''] = process.argv;
(async () => {
  const b = await chromium.launch(); const open = async () => { const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 300))); await p.goto('file:///F:/Test-Opus-5.6-Bossrush/Saltgrave.html'); await p.evaluate(() => { window.__nopause = window.__manual = true; UI.begin(0, NEW()); return document.fonts.ready; }); return p; };
  const p0 = await open(), ids = arg ? arg.split(',') : await p0.evaluate(k => k === 'bosses' ? Object.keys(ROOMS).filter(i => ROOMS[i].arena) : Object.keys(ROOMS).filter(i => !ROOMS[i].arena), kind);
  const pages = [p0, ...await Promise.all([1, 2, 3].map(open))], files = []; let n = 0;
  await Promise.all(pages.map(async p => { while (n < ids.length) { const i = n++, [id, fr = '.5'] = ids[i].split('@'), f = `tests/out/${kind}-${id}${ids[i].includes('@') ? '-' + fr : ''}.png`; files[i] = f;
    await p.evaluate(([id, fr, kind]) => { S.p = null; loadRoom(id); if (UI.cur) UI.close(); big = null; if (kind === 'bosses') { S.modeT = 2.4; __game.step(6); const b = S.boss, L = Object.keys(b.def.atk); S.p.hp = S.p.maxHp = 9999; b.x = 960; S.p.x = 700; __game.step(60); startAttack(L[0], b); __game.step(75); } else { const x = S.room.w * fr, s = surface(S.room, x, S.room.top + 200); S.p.x = x; S.p.y = s ? s.y : 600; cam.x = x; cam.y = S.p.y - 60; S.p.inv = 99; __game.step(50); big = null; } S.fadeIn = 0; render(); }, [id, +fr, kind]); await p.waitForTimeout(50); await p.screenshot({ path: f }); } }));
  for (let i = 0; i < files.length; i += 12) { const L = files.slice(i, i + 12), out = `tests/out/sheet-${kind}-${i / 12}.jpg`; cp.execFileSync('ffmpeg', ['-v', 'error', '-y', ...L.flatMap(f => ['-i', f]), '-filter_complex', L.map((f, j) => `[${j}]scale=640:-1[s${j}]`).join(';') + ';' + L.map((_, j) => `[s${j}]`).join('') + (L.length > 1 ? `xstack=inputs=${L.length}:layout=${L.map((_, j) => `${j % 3 * 640}_${(j / 3 | 0) * 360}`).join('|')}:fill=black` : 'null'), '-frames:v', '1', out]); console.log(out, ids.slice(i, i + 12).join(' ')); }
  await b.close();
})();

// Every character, whole body and portrait, in the colours of their own region: node tests/folk.cjs [ids]. Writes tests/out/folk-N.jpg, 12 to a sheet
const { chromium } = require('F:/ViperSafe Site/node_modules/playwright');
const want = (process.argv[2] || '').split(',').filter(Boolean);
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1480, height: 1130 } }); let bad = 0; p.on('pageerror', e => { bad++; console.log('ERR', e.stack.slice(0, 300)); }); p.on('console', m => { if (m.type() === 'warning' && /portrait/.test(m.text())) { bad++; console.log(m.text()); } });
  await p.goto('file:///F:/Test-Opus-5.6-Bossrush/Saltgrave.html');
  const all = await p.evaluate(() => { window.__nopause = window.__manual = true; UI.begin(0, NEW()); return Object.keys(TALK); }), ids = want.length ? want : all;
  for (let n = 0; n * 12 < ids.length; n++) {
    const html = await p.evaluate(L => L.map(id => {
      const T0 = TALK[id], R = REGIONS[homeOf['npc ' + id] || 'shore'], pal = R.pal[0], c = document.createElement('canvas'); c.width = 230; c.height = 340; const h = c.getContext('2d'), keep = [g, PAL, S.inv];
      PAL = pal; S.inv = R.inv ? 1 : 0; h.fillStyle = css(mix(pal.sky0, pal.sky1, .5)); h.fillRect(0, 0, 230, 340); h.fillStyle = css(pal.ink); h.fillRect(0, 318, 230, 22);
      const q = document.createElement('canvas'); q.width = 230; q.height = 340; g = q.getContext('2d'); const k = T0.small ? 2.7 : T0.big ? 1.75 : 2.35;
      g.translate(105, 318); g.scale(k, k); drawMan({ x: 0, y: 0, face: 1, rig: { H: T0.small ? 64 : T0.big ? 128 : 94, wl: 50 }, pose: folkPose(T0.look), home: 0, vx: 0, look: T0.look, def: { look: T0.look }, aggro: 0 });
      h.filter = 'brightness(0) invert(1)'; h.globalAlpha = .8; h.drawImage(q, -1.6, -1.6); h.filter = 'none'; h.globalAlpha = 1; h.drawImage(q, 0, 0); [g, PAL, S.inv] = keep;
      const f = document.createElement('canvas'); f.width = f.height = 120; portrait(f, 'npc', id); return `<div style="position:relative;width:360px;height:360px;color:#fff;font:14px sans-serif"><img src="${c.toDataURL()}"><img style="position:absolute;left:234px;top:0" src="${f.toDataURL()}"><b style="position:absolute;left:236px;top:130px;width:120px">${id}<br>${T0.n}<br><small>${T0.role}</small></b></div>`; }).join(''), ids.slice(n * 12, n * 12 + 12));
    const s = await b.newPage({ viewport: { width: 1460, height: 1080 } }); await s.setContent(`<body style="margin:6px;background:#222;display:flex;flex-wrap:wrap">${html}`); await s.screenshot({ path: `tests/out/folk-${n}.jpg`, type: 'jpeg', quality: 88 }); await s.close();
  } console.log(ids.length, 'drawn', bad, 'bad'); await b.close(); process.exit(bad ? 1 : 0); })();

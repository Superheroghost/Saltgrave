'use strict';
// Palettes and the four painted shores. Phase two swaps the whole palette.
const pal = o => { const r = {}; for (const k in o) r[k] = hex(o[k]); r.spray = mix(r.water, r.bone, .75); r.dim = mix(r.ink, r.sky1, .26); return r; };
const SHORES = [
  [pal({ sky0: '#c93a2b', sky1: '#f2955c', sun: '#ffe3b0', far: '#b0382d', mid: '#6f1f22', water: '#a4322b', ink: '#1f0a10', bone: '#fff0d2', acc: '#ffcf6b', cloth: '#fff0d2', txt: '#fff0d2' }),
   pal({ sky0: '#3d0a16', sky1: '#d6331f', sun: '#ffb14a', far: '#7c1519', mid: '#43090f', water: '#701218', ink: '#120408', bone: '#ffe9c4', acc: '#ffb13d', cloth: '#ffe9c4', txt: '#ffe9c4' })],
  [pal({ sky0: '#8fb3a0', sky1: '#e4ead0', sun: '#fbfbee', far: '#a3bfa8', mid: '#5d8375', water: '#86aa99', ink: '#12241f', bone: '#fbfbee', acc: '#d8331f', cloth: '#d8331f', txt: '#12241f' }),
   pal({ sky0: '#b2525a', sky1: '#f3c6ae', sun: '#fff5e4', far: '#c77f7b', mid: '#7a3a48', water: '#b0646a', ink: '#210d18', bone: '#fff5e4', acc: '#c3122f', cloth: '#fff5e4', txt: '#210d18' })],
  [pal({ sky0: '#cf8a1c', sky1: '#f8d873', sun: '#fff7d2', far: '#c99428', mid: '#7d5312', water: '#b77f20', ink: '#231304', bone: '#fff7d2', acc: '#c92d12', cloth: '#c92d12', txt: '#231304' }),
   pal({ sky0: '#0f3b40', sky1: '#5d9a8a', sun: '#d9f0c9', far: '#2b6a68', mid: '#14444a', water: '#1f565a', ink: '#04161a', bone: '#fff3bd', acc: '#ff7a3c', cloth: '#ff7a3c', txt: '#fff3bd' })],
  [pal({ sky0: '#c9c4b8', sky1: '#f4f0e4', sun: '#ffffff', far: '#cfc9bb', mid: '#97917f', water: '#bdb7a8', ink: '#15131a', bone: '#ffffff', acc: '#c8102e', cloth: '#c8102e', txt: '#15131a' }),
   pal({ sky0: '#060509', sky1: '#2a0a12', sun: '#c8102e', far: '#25101a', mid: '#120810', water: '#1a0a12', ink: '#f3ede0', bone: '#0b080d', acc: '#ff2b45', cloth: '#ff2b45', txt: '#f3ede0' })],
];
const cam = { x: 800, z: 1, shake: 0, sx: 0, sy: 0 };
const view = { w: 1280, h: 720, k: 1 };

function rough(seed) { let s = seed * 9301 + 49297; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
const shapes = SHORES.map((_, i) => paintShore(i));
function paintShore(i) {
  const far = new Path2D(), mid = new Path2D(), near = new Path2D(), r = rough(i + 3), Y = HORIZON + 2;
  const box = (p, x, y, w, h) => p.rect(x, y, w, h), tri = (p, a, b, c, d, e, f) => { p.moveTo(a, b); p.lineTo(c, d); p.lineTo(e, f); p.closePath(); };
  const arch = (p, x, w, h, t) => { p.moveTo(x, Y); p.lineTo(x, Y - h * .55); p.quadraticCurveTo(x, Y - h, x + w / 2, Y - h * 1.12); p.quadraticCurveTo(x + w, Y - h, x + w, Y - h * .55); p.lineTo(x + w, Y); p.lineTo(x + w - t, Y); p.lineTo(x + w - t, Y - h * .52); p.quadraticCurveTo(x + w - t, Y - h * .85, x + w / 2, Y - h * .95); p.quadraticCurveTo(x + t, Y - h * .85, x + t, Y - h * .52); p.lineTo(x + t, Y); p.closePath(); };
  if (i === 0) { // drowned cathedral town
    for (let x = -300; x < 1900; x += 60 + r() * 90) { const h = 40 + r() * 110, w = 34 + r() * 50; box(far, x, Y - h, w, h); if (r() > .35) tri(far, x - 4, Y - h, x + w / 2, Y - h - 50 - r() * 130, x + w + 4, Y - h); }
    for (const [x, h] of [[120, 260], [560, 330], [1180, 230], [1500, 300]]) { arch(mid, x, 120, h * .6, 16); box(mid, x + 128, Y - h, 44, h); tri(mid, x + 120, Y - h, x + 150, Y - h - 120, x + 180, Y - h); box(mid, x + 147, Y - h - 152, 5, 40); box(mid, x + 138, Y - h - 142, 23, 5); }
    for (let k = 0; k < 9; k++) { const x = r() * 1900 - 100, l = 40 + r() * 40; mid.moveTo(x, Y); mid.lineTo(x + 8, Y - l); mid.lineTo(x + 14, Y - l); mid.lineTo(x + 18, Y); mid.closePath(); }
  } else if (i === 1) { // reed marsh and drowned trees
    for (let x = -350; x < 1950; x += 170) far.ellipse(x + r() * 60, Y + 8, 150 + r() * 120, 40 + r() * 70, 0, PI, TAU);
    for (let k = 0; k < 7; k++) { const x = -100 + k * 270 + r() * 120, h = 190 + r() * 150, b = (x0, y0, a, l, w, n) => { const x1 = x0 + Math.cos(a) * l, y1 = y0 + Math.sin(a) * l, nx = Math.sin(a) * w, ny = -Math.cos(a) * w; mid.moveTo(x0 + nx, y0 + ny); mid.lineTo(x1 + nx * .5, y1 + ny * .5); mid.lineTo(x1 - nx * .5, y1 - ny * .5); mid.lineTo(x0 - nx, y0 - ny); mid.closePath(); if (n) { b(x1, y1, a - .3 - r() * .5, l * .72, w * .55, n - 1); b(x1, y1, a + .25 + r() * .5, l * .66, w * .55, n - 1); } }; b(x, Y, -PI / 2 + (r() - .5) * .3, h * .4, 9, 4); }
    for (let x = -300; x < 1900; x += 9) { const h = 14 + r() * 46, l = (r() - .5) * 18; tri(mid, x, Y, x + l, Y - h, x + 4, Y); }
  } else if (i === 2) { // ship graveyard
    for (let k = 0; k < 8; k++) { const x = -250 + k * 280 + r() * 90, w = 170 + r() * 90, t = (r() - .5) * 60; far.moveTo(x, Y); far.lineTo(x - 26, Y - 58); far.quadraticCurveTo(x + w / 2, Y - 34, x + w + 34, Y - 72); far.lineTo(x + w, Y); far.closePath(); for (const m of [.3, .62]) { const mx = x + w * m; tri(far, mx - 4, Y - 40, mx + t, Y - 230 - r() * 60, mx + 5, Y - 40); tri(far, mx - 40 + t * .6, Y - 158, mx + t * .75, Y - 170, mx + 44 + t * .6, Y - 150); } }
    for (const x of [40, 690, 1330]) { for (let q = 0; q < 8; q++) { const a = x + q * 34, h = 60 + Math.sin(q / 7 * PI) * 120; mid.moveTo(a, Y); mid.quadraticCurveTo(a - 34, Y - h * .7, a + 12, Y - h); mid.lineTo(a + 16, Y - h + 4); mid.quadraticCurveTo(a - 22, Y - h * .65, a + 12, Y); mid.closePath(); } box(mid, x - 20, Y - 14, 290, 16); }
  } else { // ribs of the leviathan, and the empty throne
    for (let k = 0; k < 13; k++) { const x = -260 + k * 180, h = 150 + r() * 90; tri(far, x, Y, x + 40 + r() * 30, Y - h, x + 110, Y); }
    for (let k = 0; k < 7; k++) for (const s of [-1, 1]) { const x = 800 + s * (150 + k * 128), h = 330 - k * 26; mid.moveTo(x, Y); mid.bezierCurveTo(x + s * 86, Y - h * .5, x + s * 40, Y - h, x - s * 62, Y - h * 1.06); mid.bezierCurveTo(x + s * 20, Y - h * .92, x + s * 52, Y - h * .5, x - s * 24, Y); mid.closePath(); }
    box(mid, 742, Y - 120, 116, 120); tri(mid, 742, Y - 120, 752, Y - 270, 778, Y - 120); tri(mid, 822, Y - 120, 848, Y - 270, 858, Y - 120); tri(mid, 776, Y - 120, 800, Y - 320, 824, Y - 120); box(mid, 700, Y - 34, 200, 34);
  }
  for (let k = 0; k < 16; k++) { const x = -200 + k * 130 + r() * 60, h = 26 + r() * 60; if (i === 1) for (let q = 0; q < 9; q++) tri(near, x + q * 7, 730, x + q * 7 + (r() - .5) * 60, 730 - h - r() * 80, x + q * 7 + 6, 730); else { near.moveTo(x, 730); near.lineTo(x + 6, 730 - h); near.lineTo(x + 30, 730 - h - 14); near.lineTo(x + 58, 730 - h * .5); near.lineTo(x + 74, 730); near.closePath(); } }
  return { far, mid, near };
}

function layer(depth, fn) { // parallax
  g.save(); const z = lerp(1, cam.z, depth);
  g.translate(view.w / 2 + cam.sx * depth, FLOOR + cam.sy * depth); g.scale(z, z); g.translate(-lerp(800, cam.x, depth), -FLOOR); fn(); g.restore();
}
const clouds = Array.from({ length: 11 }, (_, i) => ({ x: i * 190, y: 60 + (i * 97) % 270, w: 150 + (i * 71) % 210, h: 7 + (i * 13) % 15, s: 3 + i % 4 * 2 }));
function drawShore(i, t) {
  const P = PAL, s = shapes[i], sunY = [330, 210, 190, 200][i], sunR = [120, 78, 64, 165][i];
  let q = g.createLinearGradient(0, 0, 0, HORIZON); q.addColorStop(0, css(P.sky0)); q.addColorStop(1, css(P.sky1)); g.fillStyle = q; g.fillRect(0, 0, view.w, view.h);
  layer(.1, () => {
    g.fillStyle = css(P.sun, .13); for (const k of [1.9, 1.45]) { g.beginPath(); g.arc(800, sunY, sunR * k, 0, TAU); g.fill(); }
    g.fillStyle = css(P.sun); g.beginPath(); g.arc(800, sunY, sunR, 0, TAU); g.fill();
    if (i === 3) { g.fillStyle = css(mix(P.sun, P.sky0, .16)); for (const [x, y, r] of [[-60, -40, 34], [30, 40, 50], [70, -60, 20], [-30, 70, 18], [-95, 30, 16]]) { g.beginPath(); g.arc(800 + x, sunY + y, r, 0, TAU); g.fill(); } }
    g.fillStyle = css(mix(P.sky1, P.sun, .45), .5);
    for (const c of clouds) { const x = ((c.x + t * c.s) % 2100) - 250; g.beginPath(); g.ellipse(x, c.y, c.w, c.h, 0, 0, TAU); g.fill(); }
  });
  if (i === 1 || i === 0) layer(.2, () => { g.strokeStyle = css(P.mid, .8); g.lineWidth = 2.4; for (let k = 0; k < 9; k++) { const x = ((k * 230 + t * 26) % 2100) - 200, y = 120 + (k * 53) % 130 + Math.sin(t + k) * 8, w = 9 + 3 * Math.sin(t * 6 + k * 2); g.beginPath(); g.moveTo(x - 12, y - w * .5); g.quadraticCurveTo(x - 5, y - w, x, y); g.quadraticCurveTo(x + 5, y - w, x + 12, y - w * .5); g.stroke(); } });
  layer(.28, () => { g.fillStyle = css(P.far); g.fill(s.far); });
  layer(.5, () => {
    if (i === 2) { const a = t * .5; g.fillStyle = css(P.sun, .16); g.beginPath(); g.moveTo(1130, 250); for (const d of [-.09, .09]) g.lineTo(1130 + Math.cos(a + d) * 1500, 250 + Math.sin(a + d) * 240); g.fill(); }
    g.fillStyle = css(P.mid); g.fill(s.mid);
  });
  // the sea
  q = g.createLinearGradient(0, HORIZON - 8, 0, view.h); q.addColorStop(0, css(mix(P.water, P.sky1, .55))); q.addColorStop(.3, css(P.water)); q.addColorStop(1, css(mix(P.water, i === 3 && S.inv > .5 ? P.bone : P.ink, .55)));
  g.fillStyle = q; g.fillRect(0, HORIZON - 1, view.w, view.h - HORIZON + 1);
  layer(.35, () => { g.fillStyle = css(P.sun, .5); for (let k = 0; k < 22; k++) { const y = HORIZON + 4 + k * k * .55, w = (sunR * .9 + k * 5) * (.5 + .5 * Math.sin(t * 1.7 + k * 2.1)); g.fillRect(800 - w + Math.sin(t + k) * 14, y, w * 2, 1.5 + k * .16); } });
}
function drawRipples(t) {
  g.fillStyle = css(PAL.spray, .3);
  for (let k = 0; k < 46; k++) { const y = FLOOR + 10 + (k * 37 % 150), w = 24 + (k * 53 % 90), x = ((k * 173 + t * (8 + k % 5 * 5)) % 2300) - 350; g.fillRect(x + Math.sin(t * 1.3 + k) * 12, y, w * (.6 + .4 * Math.sin(t * 2 + k)), 1.6 + (y - FLOOR) / 80); }
}

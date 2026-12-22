'use strict';
// Where the lords are fought: hand-set dressing for every arena, and the drawings of lords that need their own.
/* ---------- arenas. 'thing@x,size' on the far floor; the arena is 1600 wide ---------- */
const STAGE = {
  verger: 'pew@250 pew@390 candles@500 window@620,1.5 window@980,1.5 candles@1110 pew@1220 pew@1350 statue@140,1.3 statue@1470,1.3',
  osk: 'rubble@210,1.4 grave@330 cross@430,1.2 hang@620,1.4 rubble@760 hang@1010,1.2 grave@1150 grave@1210 rubble@1330,1.6 statue@1480,1.3',
  toadmother: 'reeds@170,1.4 tree@300,1.2 boat@470 reeds@600 reeds@1010 flower@1090,1.3 tree@1260,1.3 reeds@1380,1.4 roots@1480',
  heron: 'reeds@150,1.6 cross@290 reeds@420,1.3 grave@520 reeds@700 reeds@930,1.2 grave@1080 cross@1200,1.3 reeds@1340,1.6 tree@1460',
  threnody: 'barrel@170,1.3 barrel@230 crate@320,1.4 net@460,1.3 cage@640,1.2 chain@800,1.4 cage@990 net@1130,1.2 mast@1290,1.1 crate@1420,1.3',
  pharos: 'boat@210,1.3 skull@380,1.3 mast@520,1.2 anchor@660,1.2 rib@900,1.5 mast@1060 skull@1190 boat@1330,1.4 post@1480,1.2',
  foreman: 'crystal@170,1.5 crate@300,1.3 trunk@410 cage@560,1.3 crystal@700 cage@980,1.1 barrel@1100,1.2 rubble@1230,1.4 crystal@1390,1.7',
  halloran: 'crystal@150,1.8 statue@300,1.4 candles@430 crystal@560 crystal@1010,1.2 candles@1140 statue@1290,1.4 crystal@1440,1.9',
  lantern: 'weed@160,1.5 skull@290,1.4 weed@420 boat@560,1.2 rib@760,1.4 weed@960,1.2 skull@1100 mast@1240,1.2 weed@1390,1.6',
  cinder: 'coal@190,1.5 chain@330,1.4 forge@460,1.3 coal@620 chain@800,1.2 coal@990 tub@1130,1.3 forge@1290,1.2 coal@1430,1.6',
  tallow: 'candles@170,1.6 tub@300,1.4 candles@430,1.2 candles@560,1.7 chain@760,1.4 candles@960,1.5 tub@1110,1.3 candles@1260,1.8 candles@1410,1.3',
  astronomer: 'scope@210,1.6 prism@360,1.4 books@470 prism@600 prism@980,1.3 clock@1110,1.2 scope@1280,1.4 prism@1430,1.6',
  gale: 'prism@180,1.6 banner@320,1.4 crystal@480,1.2 prism@640 crystal@950 prism@1090,1.2 banner@1260,1.5 crystal@1420,1.6',
  archivist: 'shelf@180,1.5 books@300,1.3 shelf@400,1.2 clock@520,1.3 books@640 books@960,1.2 shelf@1080,1.3 shelf@1200,1.5 books@1320 shelf@1430,1.4',
  whitestag: 'tree@170,1.5 ice@330,1.4 tree@460 cross@600 tree@980 ice@1110,1.2 tree@1250,1.3 statue@1360 tree@1470,1.6',
  ysolde: 'cross@170,1.3 ice@280,1.6 candles@400,1.2 pew@520,1.2 pew@640 pew@960 pew@1080,1.2 candles@1200,1.3 ice@1330,1.7 cross@1460,1.4',
  left: 'rib@180,1.9 skull@350,1.6 rib@500,1.5 candles@640 rib@930,1.4 skull@1090,1.3 rib@1240,1.7 rib@1420,2',
  rosewater: 'flower@160,1.6 statue@280,1.4 flower@390,1.3 tree@500,1.1 flower@640 flower@940,1.2 tree@1080,1.2 flower@1190,1.5 statue@1310,1.4 flower@1440,1.7',
  crownless: 'column@170,1.6 banner@300,1.5 column@430,1.3 candles@560 candles@1010 column@1140,1.3 banner@1280,1.5 column@1420,1.6',
  morrow: 'column@150,1.8 statue@290,1.6 column@430,1.5 candles@550,1.3 throne@800,1.9 candles@1050,1.3 column@1170,1.5 statue@1310,1.6 column@1450,1.8',
  oarne: 'post@180,1.5 boat@340,1.5 cross@520 weed@660 weed@960,1.2 boat@1140,1.2 grave@1280,1.3 post@1430,1.5',
  first: 'cross@170,1.5 grave@270 grave@350,1.2 cross@450 grave@560 grave@650 grave@940 grave@1030 cross@1140 grave@1250,1.2 grave@1330 cross@1440,1.5',
  moon: 'hang@200,1.6 hang@400,1.2 hang@600,1.5 hang@990,1.4 hang@1190,1.2 hang@1400,1.7',
  jubilee: 'festoon@230,1.5 tent@370,1.4 rocket@520,1.4 rocket@580 festoon@800,1.6 seats@1010,1.2 seats@1120,1.2 tent@1280,1.5 festoon@1420,1.4',
  sweep: 'chimney@180,1.8 vane@330,1.3 chimney@470,1.2 chimney@620 chimney@960,1.3 vane@1110 chimney@1260,1.6 chimney@1420,2',
  carillon: 'clock@200,1.8 festoon@380,1.4 post@520,1.3 clock@640,1.1 clock@970,1.2 festoon@1190,1.5 clock@1380,1.9',
  harvest: 'strawman@190,1.5 hay@330,1.4 fence@480,1.3 pumpkin@610,1.3 pumpkin@960 fence@1080,1.2 hay@1230,1.6 orchard@1410,1.4',
  windfall: 'orchard@180,1.6 barrel@330,1.5 barrel@400 basket@500,1.3 ladder@640,1.2 basket@960 barrel@1090,1.4 orchard@1260,1.4 orchard@1430,1.7',
  wicker: 'hay@170,1.7 crook@300,1.4 candles@400,1.5 strawman@530 candles@1000,1.4 strawman@1120,1.2 crook@1260,1.4 hay@1400,1.8',
  shepherd: 'menhir@180,1.6 fence@340,1.4 crook@480,1.3 cairn@620,1.2 cairn@960 fence@1110,1.4 trilith@1300,1.4 menhir@1460,1.7',
  barrow: 'trilith@200,1.7 skull@380,1.3 menhir@510,1.4 candles@640 candles@960 menhir@1090,1.4 skull@1210 trilith@1390,1.8',
  blackhare: 'menhir@170,1.4 cairn@310,1.5 flower@440,1.3 flower@620 flower@950,1.2 cairn@1090,1.4 menhir@1240,1.3 menhir@1410,1.7',
  spindle: 'webs@210,1.8 spool@360,1.7 dummy@490,1.3 webs@700,1.4 spool@960,1.2 webs@1130,1.7 dummy@1260,1.4 spool@1410,1.9',
  tailor: 'dummy@170,1.6 dummy@270,1.4 spool@390,1.5 needle@520,1.5 washing@700,1.4 needle@970,1.2 spool@1100,1.4 dummy@1240,1.6 dummy@1340,1.4 washing@1450,1.3',
  strings: 'dummy@180,1.7 curtain@330,1.5 bigmask@490,1.2 dummy@640 dummy@960 bigmask@1110,1.2 curtain@1280,1.5 dummy@1430,1.7',
  polyp: 'coral@160,1.8 fan@300,1.6 tubes@430,1.4 shell@560,1.4 coral@680 fan@960,1.2 throne@1090,1.3 tubes@1220,1.5 coral@1360,1.9 fan@1470,1.4',
  nurse: 'fan@180,1.8 shell@320,1.5 coral@450,1.3 jars@590,1.3 shell@950,1.2 coral@1090,1.5 tubes@1230,1.4 fan@1400,1.9',
  bellcrab: 'pew@190,1.5 coral@330,1.5 pew@470,1.3 window@610,1.6 window@980,1.6 pew@1110,1.3 coral@1250,1.6 pew@1400,1.5',
  diva: 'curtain@170,1.9 seats@320,1.4 chandelier@520,1.8 seats@620 seats@960 chandelier@1080,1.8 seats@1250,1.4 curtain@1430,1.9',
  prompter: 'curtain@180,1.8 bigmask@350,1.4 books@480,1.5 spot@640,1.6 spot@960,1.6 books@1100,1.4 bigmask@1240,1.4 curtain@1420,1.8',
  dragon: 'curtain@160,1.9 crate@300,1.6 trunk@410,1.5 spot@600,1.6 spot@1000,1.6 dummy@1140,1.4 crate@1260,1.7 curtain@1440,1.9',
  regulator: 'cogs@180,1.8 gauge@330,1.6 clock@460,1.6 cogs@620,1.2 cogs@960,1.2 clock@1110,1.6 gauge@1250,1.6 cogs@1420,1.9',
  boiler: 'valve@170,1.7 coal@310,1.7 gauge@440,1.6 cogs@600,1.3 cogs@980,1.4 gauge@1130,1.6 coal@1270,1.7 valve@1420,1.8',
  minute: 'clock@180,2 cogs@350,1.5 clock@500,1.4 clock@640 clock@950 clock@1090,1.4 cogs@1240,1.5 clock@1420,2',
  mirage: 'tent@190,1.8 jars@350,1.5 tent@480 hulk@640,1.1 cairn@960,1.3 jars@1090,1.4 tent@1240,1.4 hulk@1420,1.4',
  duneworm: 'rib@180,1.9 skull@340,1.7 cairn@490,1.4 rib@640,1.2 rib@950,1.3 cairn@1100,1.3 skull@1240,1.5 rib@1410,2',
  bleached: 'sundial@200,1.8 hulk@400,1.4 skull@560,1.3 cairn@680 cairn@940 skull@1060 hulk@1230,1.5 sundial@1410,1.7',
};
const AIR = new Set(['hang', 'chain', 'cage', 'net', 'banner', 'webs', 'washing', 'festoon', 'curtain', 'chandelier', 'spot']);
function stageArt(R) { // the big shapes at both ends, once per visit
  const r = rough(R.id.length * 31 + R.id.charCodeAt(2) * 7 + R.id.charCodeAt(R.id.length - 1)), rr = (a, b) => a + r() * (b - a), far = new Path2D(), near = new Path2D(), kit = SETS[R.d.r] || SETS.shore;
  for (const s of [-1, 1]) { for (let i = 0; i < 5; i++) { const x = s < 0 ? -420 + i * 150 : 1330 + i * 150; kit(far, r, x + rr(-30, 30), 0, rr(260, 470) * (s < 0 ? 1.15 - i * .12 : .67 + i * .12)); } for (let i = 0; i < 3; i++) kit(near, r, s < 0 ? -560 + i * 130 : 1660 + i * 130, 0, rr(520, 760)); }
  R.stage = { far, near, L: list(STAGE[R.d.arena] || '').map((q, i) => { const [k, a] = q.split('@'), [x, z] = nums(a); return PROPS[k] && { k, x, z: z || 1, i }; }).filter(Boolean) };
}
function drawStage(R) {
  if (!R.stage) stageArt(R); const A = R.stage, C = PAL, inv = S.inv, t = S.time, I = css(mix(C.mid, C.water, inv ? .1 : .22)), D = css(mix(C.acc, C.mid, .5)), keep = PAL, tone = {};
  layer(.84, () => { g.translate(0, -118); const h = g.createLinearGradient(0, -460, 0, 0); h.addColorStop(0, css(mix(C.mid, C.sky1, .22), .85)); h.addColorStop(1, css(mix(C.mid, C.water, .72), .8)); g.fillStyle = h; g.fill(A.far); });
  for (const k in C) tone[k] = mix(C[k], mix(C.mid, C.water, .3), k === 'bone' || k === 'sun' || k === 'fire' ? .5 : .62); PAL = tone;
  layer(.92, () => { for (const o of A.L) { const y = AIR.has(o.k) ? 30 : FLOOR - 62 - (o.i * 37 % 26); g.save(); g.translate(o.x, y); if (!AIR.has(o.k)) { g.fillStyle = css(mix(C.water, inv ? [0, 0, 0] : C.ink, .35), .4); g.beginPath(); g.ellipse(0, 2, 40 * o.z, 5 * o.z, 0, 0, TAU); g.fill(); } g.scale(o.z, o.z); PROPS[o.k](0, 0, I, D, t, o.i * 5 + 3, {}); g.restore(); } });
  PAL = keep;
}
function stageFront(R) { const A = R.stage; if (!A) return; layer(1.18, () => { g.translate(0, 150); g.fillStyle = css(mix(PAL.land, [0, 0, 0], .4), .96); g.fill(A.near); }); } // pillars the camera passes behind at either end

/* ---------- finery: worked into the body so big figures are not one flat shape ---------- */
const along = (J, k, o = 0) => [J.hx + (J.nx - J.hx) * k + o, J.hy + (J.ny - J.hy) * k];
const FINERY = {
  polyp(J, u, w, I, D, A, B) { for (const [k, o, r] of [[.95, -11, 5], [.82, -14, 3.6], [.98, 9, 4.4], [.7, -12, 2.8]]) { const [x, y] = along(J, k, o * w * .8); for (const a of [-2.5, -1.9, -1.2]) { line(x, y, x + Math.cos(a) * r * 2.6 * u, y + Math.sin(a) * r * 2.6 * u, r * .7 * u, A); ell(x + Math.cos(a) * r * 2.7 * u, y + Math.sin(a) * r * 2.7 * u, r * .62 * u, r * .62 * u, A); } } for (let i = 0; i < 9; i++) { const [x, y] = along(J, .1 + i * .09, ((i * 5) % 12 - 6) * w * .8); ell(x, y, (1.4 + i % 3 * .7) * u, (1.2 + i % 3 * .6) * u, i % 3 ? D : B); } },
  tallow(J, u, w, I, D, A, B, b) { for (let i = 0; i < 6; i++) { const [x, y] = along(J, 1.02, (i * 4.4 - 11) * w), l = (7 + (i * 7) % 9) * u; limb(x, y, 2.6 * u, x, y + l, 1.7 * u, B); ell(x, y + l + u, 2.1 * u, 2.7 * u, B); } const [cx, cy] = along(J, .45, 2 * w); g.save(); g.globalAlpha *= .5 + .2 * Math.sin(S.time * 7); ell(cx, cy, 7 * u, 8 * u, css(PAL.fire)); g.restore(); },
  foreman(J, u, w, I, D, A, B) { for (const s of [-5, 6]) line(...along(J, .02, s * w), ...along(J, .95, s * w * .9), 1.8 * u, D); const [x, y] = along(J, .5, 8 * w); line(x, y - 6 * u, x, y, 1.2 * u, B); ell(x, y + 3 * u, 3.4 * u, 4 * u, A); ell(x, y + 3 * u, 1.6 * u, 2 * u, B); },
  regulator(J, u, w, I, D, A, B) { const [x, y] = along(J, .55, 1 * w); ell(x, y, 8 * u, 8 * u, A); ell(x, y, 6.6 * u, 6.6 * u, B); const a = S.time * 1.4; line(x, y, x + Math.cos(a) * 5.4 * u, y + Math.sin(a) * 5.4 * u, 1.1 * u, I); line(x, y, x + Math.cos(a / 12) * 3.6 * u, y + Math.sin(a / 12) * 3.6 * u, 1.5 * u, I); for (let i = 0; i < 5; i++) ell(...along(J, .08 + i * .1, 8.6 * w), 1 * u, 1 * u, A); },
  barrow(J, u, w, I, D, A) { g.save(); g.globalAlpha *= .6 + .3 * Math.sin(S.time * 2); for (const [a, b, c, d] of [[.2, -6, .5, 0], [.5, 0, .7, -5], [.5, 0, .8, 7], [.15, 6, .4, 3]]) line(...along(J, a, b * w), ...along(J, c, d * w), 1.4 * u, A); g.restore(); for (let i = 0; i < 4; i++) line(...along(J, 1, (i * 6 - 10) * w), ...along(J, 1.1, (i * 6 - 12) * w), 2.6 * u, D); },
  ysolde(J, u, w, I, D, A, B) { for (let i = 0; i < 6; i++) { const [x, y] = along(J, .96 - i * .15, 7 * w); ell(x, y, 1.3 * u, 1.3 * u, B); } for (let i = 0; i < 7; i++) line(J.hx + (-12 + i * 4) * w, J.hy + 24 * u, J.hx + (-13 + i * 4.2) * w, J.hy + 32 * u, 1.2 * u, B); },
  archivist(J, u, w, I, D, A, B) { for (let i = 0; i < 5; i++) { const [x, y] = along(J, .9 - i * .2, (-4 + i * 2.6) * w); g.save(); g.translate(x, y); g.rotate(-.3 + Math.sin(S.time * 1.7 + i) * .12); g.fillStyle = B; g.fillRect(-3.4 * u, -4 * u, 7 * u, 9 * u); line(-2 * u, -1.4 * u, 2 * u, -1.4 * u, .8 * u, I); line(-2 * u, 1 * u, 1 * u, 1 * u, .8 * u, I); g.restore(); } },
  shepherd(J, u, w, I, D, A, B) { for (let i = 0; i < 6; i++) { const [x, y] = along(J, 1 - Math.sin(i / 5 * PI) * .3, (-9 + i * 4) * w); ell(x, y, 2 * u, 2.2 * u, i % 2 ? A : B); } },
  harvest(J, u, w, I, D, A, B) { for (let i = 0; i < 7; i++) { const [x, y] = along(J, 1, (-9 + i * 3) * w); line(x, y, x + (i - 3) * 1.6 * u, y + (8 + i % 3 * 3) * u, 1.5 * u, i % 2 ? A : B); } for (let i = 0; i < 3; i++) ell(...along(J, .2 + i * .2, 6 * w), 1.5 * u, 1.5 * u, B); },
  morrow(J, u, w, I, D, A, B) { for (let i = 0; i < 4; i++) { const [x, y] = along(J, 1.02, (-8 + i * 5.4) * w); poly([[x - 3 * u, y], [x, y + 9 * u], [x + 3 * u, y]], D); } const [x, y] = along(J, .62, 3 * w); ell(x, y, 3.4 * u, 3.4 * u, A); ell(x, y, 1.6 * u, 1.6 * u, B); },
  crownless(J, u, w, I, D, A, B) { line(...along(J, .98, -8 * w), ...along(J, .1, 8 * w), 2.6 * u, D); for (let i = 0; i < 3; i++) line(...along(J, .3 + i * .2, 0), ...along(J, .36 + i * .2, 8 * w), 1.2 * u, B); },
  jubilee(J, u, w, I, D, A, B) { for (let i = 0; i < 4; i++) ell(...along(J, .15 + i * .2, 5 * w), 1.6 * u, 1.6 * u, A); poly([along(J, .96, -1 * w), along(J, .62, 1 * w), along(J, .96, 7 * w)], B); const [x, y] = along(J, .9, 3 * w); poly([[x - 5 * u, y - 3 * u], [x, y], [x - 5 * u, y + 3 * u]], A); poly([[x + 5 * u, y - 3 * u], [x, y], [x + 5 * u, y + 3 * u]], A); },
  verger(J, u, w, I, D, A, B) { line(...along(J, .98, -3 * w), ...along(J, -.5, -1 * w), 3 * u, D); line(...along(J, .98, 5 * w), ...along(J, -.5, 6 * w), 3 * u, D); for (const k of [.1, -.35]) for (const o of [-1.5, 5.8]) { const [x, y] = along(J, k, o * w); line(x - 1.6 * u, y, x + 1.6 * u, y, .9 * u, A); line(x, y - 2.4 * u, x, y + 2.4 * u, .9 * u, A); } },
};
for (const k in FINERY) if (BOSSES[k]) BOSSES[k].look = { ...BOSSES[k].look, fin: FINERY[k] };

/* ---------- La Sommersa: a crinoline the size of a stage curtain, singing under water ---------- */
BOSSES.diva.draw = b => {
  const [I, D, A, B] = hues(), q = b.pose.z, t = S.time, open = clamp(.25 + q * .8, .1, 1), sway = Math.sin(t * 1.1) * 7 - b.vx * b.face * .05; enter(b); g.translate(0, -16 + Math.sin(t * 1.7) * 5); g.lineCap = 'round';
  const hx = 12 + q * 5, hy = -190 - q * 7;
  for (let i = 0; i < 13; i++) { const a = -PI / 2 - 1.15 + i * .17, L = 78 + (i * 29) % 46, w = Math.sin(t * 1.3 + i * .8) * 13; g.strokeStyle = i % 4 === 1 ? A : i % 2 ? D : I; g.lineWidth = 17 - Math.abs(i - 6) * 1.5; g.beginPath(); g.moveTo(hx - 5, hy - 4); g.bezierCurveTo(hx - 12 + Math.cos(a) * L * .55, hy + Math.sin(a) * L * .7, hx - 22 + Math.cos(a) * L + w, hy + Math.sin(a) * L * .75, hx - 30 + Math.cos(a) * L * 1.3 + w * 1.7, hy + Math.sin(a) * L * 1.1 + 8); g.stroke(); }
  g.fillStyle = D; g.beginPath(); g.moveTo(-14, -142); g.bezierCurveTo(-70, -120, -96 + sway, -60, -168 + sway * 2, -6); g.lineTo(-128 + sway * 1.6, -14); g.lineTo(-138 + sway * 1.8, 14); g.lineTo(-96 + sway, -6); g.lineTo(-92 + sway, 12); g.lineTo(-20, -40); g.fill();
  for (let k = 3; k >= 0; k--) { const y0 = -116 + k * 22, y1 = -74 + k * 27, w0 = 20 + k * 17, w1 = 40 + k * 23, n = 5 + k, s = sway * (k + 1) * .3; g.fillStyle = k % 2 ? A : I; g.beginPath(); g.moveTo(-w0, y0); g.quadraticCurveTo(-w1 * .95, y0 + 10, -w1 + s, y1); for (let i = 0; i < n; i++) { const x = -w1 + (i + 1) * w1 * 2 / n + s; g.quadraticCurveTo(x - w1 / n, y1 + 17 + Math.sin(t * 2 + i + k) * 4, x, y1); } g.quadraticCurveTo(w1 * .95, y0 + 10, w0, y0); g.closePath(); g.fill(); g.strokeStyle = k % 2 ? I : A; g.lineWidth = 2.4; g.beginPath(); g.moveTo(-w1 + s, y1 - 7); for (let i = 0; i < n; i++) { const x = -w1 + (i + 1) * w1 * 2 / n + s; g.quadraticCurveTo(x - w1 / n, y1 + 10, x, y1 - 7); ell(x, y1 - 5, 3.4, 3.4, B); } g.stroke(); }
  for (let i = 0; i < 5; i++) { const x = -52 + i * 26 + sway, w = Math.sin(t * 2.3 + i * 1.4) * 9; g.strokeStyle = I; g.lineWidth = 7 - i % 2 * 2; g.beginPath(); g.moveTo(x * .8, 2); g.quadraticCurveTo(x + w, 14, x + w * 1.8 - 6, 24); g.stroke(); } // she stopped having feet some time ago
  const gx = 74 + Math.max(0, -q) * 46, gy = -152 - q * 66, ex = 48, ey = -136 - q * 24, bx = -62 + q * 6, by = -156 - q * 62; limb(-12, -150, 8, -40, -132 - q * 22, 6, D); limb(-40, -132 - q * 22, 7, bx, by, 5, B); for (let i = 0; i < 4; i++) line(bx, by, bx - 10 + i * 5, by - 15 - i % 2 * 4, 2.6, B);
  poly([[-19, -112], [-22, -128], [-15, -156], [2, -150], [19, -157], [22, -130], [20, -112]], I); for (let i = 0; i < 4; i++) { line(-5, -118 - i * 8, 9, -122 - i * 8, 1.8, A); line(9, -118 - i * 8, -5, -122 - i * 8, 1.8, A); } ell(-15, -153, 12, 9, A, -.4); ell(20, -153, 12, 9, A, .4);
  limb(18, -150, 8, ex, ey, 6, D); limb(ex, ey, 7, gx, gy, 5, B); for (let i = 0; i < 4; i++) line(gx, gy, gx + 15 - i * 4, gy - 12 + i * 6 - q * 6, 2.6, B); ell(ex, ey, 7.5, 7.5, A);
  limb(3, -152, 7, hx - 2, hy + 16, 6, B); for (let i = 0; i < 6; i++) ell(-7 + i * 4.4, -156 + Math.sin(i / 5 * PI) * 7, 2.8, 2.8, i % 2 ? A : B); ell(4, -144, 4, 5, A);
  ell(hx, hy, 19, 24, B, .08); g.strokeStyle = I; g.lineWidth = 2.6; for (const s of [-1, 9]) { g.beginPath(); g.arc(hx + s, hy - 5, 5.4, .15, PI - .15); g.stroke(); for (let i = 0; i < 3; i++) line(hx + s - 4 + i * 4, hy - .5, hx + s - 5 + i * 5, hy + 3.5, 1.4, I); line(hx + s - 5, hy - 14 - q * 2, hx + s + 5, hy - 15 - q * 3, 1.8, I); } ell(hx - 4, hy + 7, 4, 3, A); line(hx + 10, hy + 4, hx + 10, hy + 14, 1.6, A); ell(hx + 6, hy + 13, 3 + open * 3.4, 2 + open * 8, I); if (open > .5) ell(hx + 6, hy + 17, 3.4, 3, A);
  for (let i = 0; i < 5; i++) { const x = hx - 14 + i * 7, h = 11 + (i === 2 ? 11 : i % 2 ? 6 : 2); poly([[x - 4, hy - 19], [x, hy - 20 - h], [x + 4, hy - 19]], A); ell(x, hy - 21 - h, 2.4, 2.4, B); }
  if (q > .5) for (let i = 0; i < 3; i++) { const u = (t * .9 + i / 3) % 1; g.strokeStyle = css(PAL.acc, (1 - u) * .7); g.lineWidth = 3; g.beginPath(); g.arc(hx + 14, hy + 13, 16 + u * 60, -.7, .7); g.stroke(); }
  g.restore();
};

/* ---------- The White Stag: winter fur, a year of ribbons, and a king's arrow still in it ---------- */
BOSSES.whitestag.draw = b => {
  const [I, D, A, B] = hues(), q = b.pose.z, t = S.time, mv = Math.abs(b.vx) > 20 ? 1 : 0, s = Math.sin(b.ph * 2) * 34 * mv, F = css(mix(PAL.bone, PAL.sky0, .3)), F2 = css(mix(PAL.bone, PAL.mid, .5)), low = Math.max(0, -q), hi = Math.max(0, q); enter(b); g.lineCap = 'round';
  const leg = (x, k, c, h, back) => { const kx = x + k * .5 + (back ? -9 : 6), ky = -62; limb(x, -118, back ? 21 : 15, kx, ky, 8.5, c); limb(kx, ky, 8, x + k + (back ? 3 : -2), -12, 5.4, c); poly([[x + k - 8 + (back ? 3 : -2), -13], [x + k + 7 + (back ? 3 : -2), -13], [x + k + 12 + (back ? 3 : -2), 0], [x + k - 9 + (back ? 3 : -2), 0]], h); };
  leg(-62, s, F2, D, 1); leg(52, -s, F2, D);
  g.fillStyle = B; g.beginPath(); g.moveTo(-88, -146); g.bezierCurveTo(-72, -176, -10, -160, 34, -172); g.bezierCurveTo(70, -176, 84, -150, 78, -122); g.bezierCurveTo(70, -84, 30, -92, -14, -98); g.bezierCurveTo(-44, -88, -84, -84, -92, -112); g.closePath(); g.fill();
  g.fillStyle = F; g.beginPath(); g.moveTo(-90, -120); g.bezierCurveTo(-60, -104, 20, -118, 78, -124); g.bezierCurveTo(68, -86, 30, -92, -14, -98); g.bezierCurveTo(-44, -88, -84, -84, -90, -120); g.fill(); for (let i = 0; i < 8; i++) ell(-68 + i * 14, -148 - (i * 7) % 11, 3.4, 2.4, F);
  poly([[-86, -150], [-104, -140 + Math.sin(t * 3) * 3], [-98, -118], [-84, -128]], B); leg(-76, -s, B, I, 1); leg(64, s, B, I);
  const hx = 122 + low * 34, hy = -226 + low * 116 - hi * 14, nx = 62, ny = -150; limb(nx, ny, 31, hx - 14, hy + 10, 15, B); // neck, then the ruff
  for (let i = 0; i < 9; i++) { const k = i / 8, x = nx + 22 + (hx - nx - 26) * k, y = ny + 24 + (hy - ny) * k, l = 30 * (1 - k * .6), w = Math.sin(t * 2 + i) * 3; poly([[x - 9, y - 8], [x + 9, y - 10], [x + 4 + w, y + l]], i % 2 ? F : B); }
  g.save(); g.translate(hx, hy); g.rotate(.12 + low * .5 - hi * .25); limb(-6, 0, 17, 30, 9, 9, B); poly([[24, 0], [42, 5], [41, 16], [22, 18]], F); ell(41, 8, 4, 3.4, I); ell(9, -3, 4.6, 5.4, I); ell(10.4, -4.4, 1.6, 1.8, A); poly([[-12, -12], [-36, -20], [-30, -6], [-10, -2]], B); poly([[-14, -11], [-29, -16], [-26, -9]], A); line(26, 13, 37, 13, 1.6, I);
  for (const [o, c, z] of [[-4, F2, .92], [4, I, 1]]) { g.strokeStyle = c; const p = (w, ...L) => { g.lineWidth = w; g.beginPath(); g.moveTo(L[0] * z + o, L[1] * z); g.quadraticCurveTo(L[2] * z + o, L[3] * z, L[4] * z + o, L[5] * z); g.stroke(); }; p(8, 0, -14, -32, -44, -20, -92); p(6, -20, -90, -14, -112, 8, -128); p(5.4, -12, -36, 20, -46, 30, -78); p(4.6, -24, -62, -52, -70, -58, -104); p(4.4, -22, -78, 8, -84, 18, -104); p(3.6, -52, -84, -72, -88, -80, -104); p(3.4, 25, -62, 42, -66, 48, -84); }
  for (let i = 0; i < 4; i++) { const x = [-54, -20, 22, 40][i], y = [-88, -100, -66, -72][i], w = Math.sin(t * 2.4 + i * 1.7) * 6 - b.vx * b.face * .02; g.strokeStyle = A; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x - 8 + w, y + 18, x - 2 + w * 1.6, y + 38 + i % 2 * 12); g.stroke(); } g.restore();
  line(-26, -166, -52, -206, 3.4, I); poly([[-52, -206], [-64, -212], [-58, -222], [-47, -212]], A); line(-26, -160, -30, -140, 3, A); // the year and a day
  g.restore();
};

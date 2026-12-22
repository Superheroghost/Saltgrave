'use strict';
// The Revenant: a small hooded swordsman. Stamina, commitment, i-frames, parry, flask.
const RELICS = {
  ring: ['Barnacle Ring', '+25 maximum health'],
  whelk: ['Whelk Flask', 'One more healing flask'],
  eel: ['Eel Tendon', 'Stamina returns 35% faster'],
  clam: ['Razor Clam', 'Third light attack deals 60% more'],
  anchor: ['Anchor Shard', 'Heavy attacks deal 35% more damage and stagger'],
  gull: ['Gull Feather', 'Rolls cost a third less stamina'],
  mirror: ['Mirror Scale', 'Parry window is 40% longer'],
  coin: ['Drowned Coin', 'Survive one killing blow each fight'],
  leech: ['Leech Kiss', 'Critical hits restore 25 health'],
  pearl: ['Moon Pearl', 'Undertow charges 50% faster'],
};
const has = r => S.relics.includes(r);
const p0 = { // poses
  idle: pose({ ln: .12, hy: .02, ax: .5, ay: .62, bx: -.2, by: .75, w: .75 }),
  jump: pose({ ln: .2, fx: .16, fy: .16, gx: -.12, gy: .05, w: .3, bx: -.6, by: .2 }),
  fall: pose({ ln: .05, fx: .14, fy: .06, gx: -.18, gy: .12, w: 1.2, bx: -.7, by: -.1 }),
  tuck: pose({ ln: .95, hy: .2, hd: .5, ax: .5, ay: .5, bx: .4, by: .5, fx: .12, fy: .16, gx: .02, gy: .18, w: 2.4 }),
  up: pose({ ln: -.12, ax: -.15, ay: -.75, w: 3.8, fx: .16, gx: -.16 }),
  down: pose({ ln: .42, hy: .05, hx: .05, ax: .9, ay: .35, w: 1.05, fx: .3, gx: -.18, bx: -.6, by: .3 }),
  low: pose({ ln: .3, hy: .06, ax: -.45, ay: .7, w: -.7, fx: .2, gx: -.2 }),
  rise: pose({ ln: .1, ax: .8, ay: -.45, w: 2.3, fx: .24, gx: -.22, bx: -.7, by: .4 }),
  cock: pose({ ln: -.05, hy: .08, ax: -.5, ay: .1, w: 1.55, fx: .22, gx: -.24, bx: .6, by: .1 }),
  stab: pose({ ln: .5, hy: .09, hx: .08, ax: 1, ay: .05, w: 1.57, fx: .42, gx: -.3, bx: -.8, by: .1 }),
  high: pose({ ln: -.25, hy: .07, ax: -.25, ay: -.85, w: 4.15, fx: .22, gx: -.2, bx: .5, by: -.3 }),
  smash: pose({ ln: .7, hy: .14, hx: .08, ax: .9, ay: .55, w: .95, fx: .4, gx: -.26, bx: -.7, by: .1 }),
  guard: pose({ ln: -.05, hy: .04, ax: .62, ay: -.15, w: 2.75, bx: .5, by: .1, fx: .2, gx: -.2 }),
  drink: pose({ ln: -.12, hd: -.35, ax: .3, ay: .8, w: .5, bx: .42, by: -.12 }),
  hurt: pose({ ln: -.45, hd: -.3, hy: .06, ax: .3, ay: .4, w: .4, bx: .5, by: .3, fx: .26, gx: -.1 }),
  dead: pose({ ln: 1.35, hy: .4, hd: .3, ax: .8, ay: .2, w: 1.45, bx: .5, by: .5, fx: -.1, gx: -.36 }),
  plunge: pose({ ln: .3, hy: .02, ax: .4, ay: .5, w: .12, fx: .1, fy: .2, gx: -.14, gy: .16, bx: .3, by: .4 }),
};
const swing = (o) => ({ k: 48, ...o });
const PL = {
  light: [
    [{ d: .1, p: p0.up, k: 30, v: 60 }, swing({ d: .09, p: p0.down, v: 260, hit: [0, 104, 10, 120], dmg: 11, poi: 6, snd: 'swing' }), { d: .24, p: p0.down, canc: .06, k: 10 }],
    [{ d: .09, p: p0.low, k: 30, v: 60 }, swing({ d: .09, p: p0.rise, v: 260, hit: [0, 100, 0, 140], dmg: 12, poi: 6, snd: 'swing' }), { d: .25, p: p0.rise, canc: .07, k: 10 }],
    [{ d: .16, p: p0.cock, k: 26 }, swing({ d: .1, p: p0.stab, v: 560, hit: [0, 122, 20, 100], dmg: 18, poi: 12, fin: 1, snd: 'heavy', vol: .8 }), { d: .34, p: p0.stab, canc: .2, k: 9 }],
  ],
  heavy: [{ d: .3, p: p0.high, k: 18 }, { d: .7, p: p0.high, k: 18, charge: 1 }, swing({ d: .11, p: p0.smash, v: 420, hit: [-10, 118, 0, 130], dmg: 28, poi: 22, hv: 1, snd: 'heavy', fn: e => { if (e.charge > .5) sfx('crit', .4, 1.5); } }), { d: .42, p: p0.smash, canc: .24, k: 9, fn: e => { splash(e.x + e.face * 80, 8); } }],
  air: [{ d: .06, p: p0.up, k: 34 }, swing({ d: .12, p: p0.down, hit: [-10, 100, -30, 110], dmg: 12, poi: 6, snd: 'swing' }), { d: .2, p: p0.fall, k: 12 }],
  plunge: [{ d: .16, p: p0.plunge, k: 26, fn: e => { e.vy = -160; } }, { d: 1.2, p: p0.plunge, k: 20, plunge: 1, hit: [-26, 46, -20, 80], dmg: 30, poi: 20, hv: 1, snd: 'heavy', fn: e => { e.vy = 1100; } }, { d: .34, p: p0.smash, k: 24, canc: .22 }],
  parry: [{ d: .19, p: p0.guard, k: 60, parry: 1, snd: 'cast', vol: .35 }, { d: .26, p: p0.guard, k: 14 }],
  heal: [{ d: .5, p: p0.drink, k: 14, snd: 'cork', vol: .7 }, { d: .5, p: p0.drink, k: 14, fn: e => { e.flasks--; const n = Math.round(48 * Math.sqrt(e.maxHp / 100)); e.hp = Math.min(e.maxHp, e.hp + n); sfx('heal', .45); emit(22, { x: e.x, y: e.y - 40, a: -PI / 2, sp: .8, g: -200, v: 160, c: 'acc', w: 20, h: 30, l: .9 }); } }],
  art: [{ d: .34, p: p0.low, k: 16, inv: 1, snd: 'blink' }, swing({ d: .14, p: p0.rise, inv: 1, hit: [0, 130, 0, 170], dmg: 30, poi: 20, hv: 1, snd: 'splash', fn: e => { S.shots.push({ kind: 'tide', mine: 1, x: e.x + e.face * 50, y: FLOOR, vx: e.face * 860, dmg: 42, l: 1.6, r: 40, h: 130, t: 0 }); splash(e.x + e.face * 60, 26, 640); shake(9); } }), { d: .36, p: p0.rise, inv: 1, k: 10 }],
  crit: [{ d: .26, p: p0.cock, k: 26, inv: 1, snd: 'crit', vol: .7 }, { d: .5, p: p0.stab, k: 60, inv: 1, fn: e => critLand(e) }, { d: .3, p: p0.up, k: 20, inv: 1, fn: e => { sfx('swing', .8); emit(20, { x: e.x + e.face * 80, y: e.y - 60, a: e.face > 0 ? PI : 0, sp: .8, v: 420, c: 'acc', r: 5 }); } }],
  hurt: [{ d: .32, p: p0.hurt, k: 40 }],
  floor: [{ d: .2, p: p0.hurt, k: 30, r: -1.2 }, { d: .5, p: pose({ ...p0.dead, r: 0 }), k: 16 }, { d: .15, p: p0.idle, k: 16 }],
};
PL.roll = [{ d: .4, p: p0.tuck, k: 40, roll: 1, snd: 'roll', vol: .5 }, { d: .1, p: p0.idle, k: 22 }];

function makePlayer() {
  const p = { rig: { H: 90, wl: 62 }, x: 420, y: FLOOR, vx: 0, vy: 0, face: 1, pose: { ...p0.idle }, trail: [], state: 'free', ph: 0, inv: 0, delay: 0, art: 0, combo: 0, charge: 0, seq: null, st: 0, stepT: 0 };
  p.maxHp = 100 + (has('ring') ? 25 : 0); p.hp = p.shown = p.maxHp; p.st = 0; p.sta = 100; p.flasks = p.maxFl = 3 + (has('whelk') ? 1 : 0); p.coin = has('coin');
  p.scarf = [new Rope(9, 9, 420, .955), new Rope(8, 8, 500, .95)]; p.coat = [new Rope(5, 9, 900, .93), new Rope(5, 10, 900, .93), new Rope(5, 9, 900, .93)];
  return p;
}
const spend = (p, n) => { p.sta = Math.max(0, p.sta - n); p.delay = p.sta <= 0 ? .85 : .42; };
function act(p, name, seq) { p.state = name; play(p, seq, name); }

function tryActions(p, late) { // late = cancelling the end of a swing
  const B = S.boss, tired = p.sta < 1, dir = (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0), air = p.y < FLOOR - 2;
  const aim = () => { if (!dir || Math.sign(B.x - p.x) === dir || Math.abs(B.x - p.x) < 160) p.face = Math.sign(B.x - p.x) || p.face; else p.face = dir; };
  if (!air && !tired && input.take('roll')) { spend(p, has('gull') ? 14 : 21); p.face = dir || p.face; if (!dir && Math.abs(B.x - p.x) < 260) p.rollDir = -Math.sign(B.x - p.x) || -p.face; else p.rollDir = dir || p.face; p.face = p.rollDir; act(p, 'roll', PL.roll); p.dodged = false; splash(p.x, 5, 200); return true; }
  if (p.art >= 100 && !air && input.take('art')) { aim(); p.art = 0; act(p, 'art', PL.art); return true; }
  if (!air && B.state === 'stag' && Math.abs(B.x - p.x) < B.bw + 100 && (input.peek('light') || input.peek('heavy'))) { input.take('light'); input.take('heavy'); p.face = Math.sign(B.x - p.x) || 1; p.x = B.x - p.face * (B.bw + 38); act(p, 'crit', PL.crit); B.state = 'crit'; return true; }
  if (!tired && input.take('light')) {
    aim(); spend(p, 13);
    if (air) act(p, 'air', PL.air);
    else { p.combo = late && p.act === 'light' ? (p.combo + 1) % 3 : 0; act(p, 'light', PL.light[p.combo]); }
    return true;
  }
  if (!tired && input.take('heavy')) { aim(); spend(p, 24); p.charge = 0; if (air) act(p, 'plunge', PL.plunge); else act(p, 'heavy', PL.heavy); return true; }
  if (!air && !tired && input.take('parry')) { aim(); spend(p, 9); act(p, 'parry', has('mirror') ? PL.parry2 : PL.parry); return true; }
  if (!air && !late && input.peek('heal')) { input.take('heal'); if (p.flasks > 0) { act(p, 'heal', PL.heal); return true; } toast('Flasks empty'); }
  if (!air && !late && input.take('jump')) { p.vy = -760; p.y -= 3; splash(p.x, 6, 220); sfx('step', .5); }
  return false;
}
function tickPlayer(dt) {
  const p = S.p, B = S.boss; let want = p0.idle, k = 14, vx = 0, r = 0;
  p.inv -= dt; p.delay -= dt; p.shown += (p.hp - p.shown) * Math.min(1, dt * 3);
  if (p.delay <= 0 && p.state !== 'heavy') p.sta = Math.min(100, p.sta + dt * 46 * (has('eel') ? 1.35 : 1));
  const air = p.y < FLOOR;
  if (p.state === 'dead') { want = p0.dead; k = 7; vx = p.vx * .96; }
  else if (p.state === 'free') {
    if (S.mode === 'fight') tryActions(p);
    if (p.state === 'free') {
      const dir = S.mode === 'fight' || S.mode === 'won' ? (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0) : 0;
      vx = dir * 292;
      if (Math.abs(B.x - p.x) < 520 && B.state !== 'dead') { if (Math.abs(B.x - p.x) > 12) p.face = Math.sign(B.x - p.x); if (dir && dir !== p.face) vx *= .82; } else if (dir) p.face = dir;
      if (air) { want = p.vy < 60 ? p0.jump : p0.fall; if (p.vy < -300 && !input.held.jump) p.vy += 2200 * dt; }
      else if (dir) {
        p.ph += dt * 11.5 * dir * p.face; const s = Math.sin(p.ph), c = Math.cos(p.ph);
        want = { ...p0.idle, ln: .26 * dir * p.face + .06, hy: .03 + .015 * Math.cos(p.ph * 2), fx: s * .26, fy: Math.max(0, c) * .13, gx: -s * .26, gy: Math.max(0, -c) * .13, bx: s * .5, by: .7, ax: .4, w: .55 }; k = 26;
        p.stepT -= dt; if (p.stepT < 0) { p.stepT = .27; sfx('step', .22, 1.1); splash(p.x, 3, 130); }
      } else { p.ph = 0; want = { ...p0.idle, hy: .02 + .008 * Math.sin(S.time * 2.4), ay: .62 + .03 * Math.sin(S.time * 2.4) }; }
    }
  }
  if (p.step) {
    const s = p.step; want = s.p; k = s.k || 14; vx = (s.v || 0) * p.face;
    if (s.roll) { const q = clamp(p.st / s.d, 0, 1); vx = p.rollDir * lerp(620, 250, q); r = q * TAU; }
    if (s.r) r = s.r * clamp(p.st / s.d, 0, 1);
    if (p.state === 'hurt') vx = p.vx * Math.max(0, 1 - p.st / .3);
    if (air && (p.state === 'air' || p.state === 'plunge')) vx = p.state === 'air' ? ((input.held.right ? 1 : 0) - (input.held.left ? 1 : 0)) * 240 : p.face * 120;
    if (s.charge) { p.charge = p.st / s.d; if (!input.held.heavy || p.charge >= 1) { p.charge = Math.min(1, p.charge); nextStep(p); } else if (Math.random() < .3) emit(1, { x: p.x - p.face * 20, y: p.y - 130, v: 80, c: 'acc', g: -100, w: 26, h: 20 }); }
    if (p.step === s) {
      if (s.hit && !p.done && p.state !== 'crit') tryHitBoss(p, s);
      if (s.canc !== undefined && p.st >= s.canc && tryActions(p, true)) { /* chained */ }
      else { runStep(p, dt); if (!p.step) { p.state = 'free'; p.pose.r = 0; } }
    }
  }
  p.vy += 2150 * dt; p.y += p.vy * dt;
  if (p.y >= FLOOR) { if (air && p.vy > 250) { splash(p.x, 8, 260); sfx('step', .5, .8); if (p.step?.plunge) { shake(7); splash(p.x, 24, 520); sfx('slam', .7); nextStep(p); } else if (p.state === 'air') { p.seq = p.step = null; p.state = 'free'; } } p.y = FLOOR; p.vy = 0; }
  p.vx = p.state === 'hurt' || p.state === 'dead' ? p.vx : vx; p.x += vx * dt;
  if (B.state !== 'dead' && B.alpha > .3 && p.state !== 'roll' && p.state !== 'crit' && p.y > FLOOR - B.rig.H * .6 && B.y > FLOOR - 60) { const m = B.bw + 14, d = p.x - B.x; if (Math.abs(d) < m) p.x += (Math.sign(d) || -B.face) * Math.min(m - Math.abs(d), 420 * dt); }
  p.x = clamp(p.x, 40, ARENA - 40);
  blend(p.pose, want, k, dt); p.pose.r = r; sampleTrail(p);
  const J = solve(p.rig, p.pose), n = toWorld(p, J.nx, J.ny), h = toWorld(p, J.hx, J.hy - 6), w = -p.face * 260 - vx * 2.4;
  p.scarf[0].tick(n[0], n[1], w, dt); p.scarf[1].tick(n[0], n[1] + 2, w * .8, dt); p.coat.forEach((c, i) => c.tick(h[0] + (i - 1) * 7, h[1], w * .5, dt));
}
const invulnerable = p => p.inv > 0 || p.state === 'dead' || p.step?.inv || (p.step?.roll && p.st > .02 && p.st < .36);

function drawPlayer() {
  const p = S.p, J = solve(p.rig, p.pose), I = css(PAL.ink), D = css(PAL.dim), B = css(PAL.bone), C = css(PAL.cloth), H = p.rig.H;
  if (p.inv > 0 && p.state !== 'dead' && Math.floor(S.time * 22) % 2) g.globalAlpha = .55;
  p.scarf[1].draw(8, 3, css(mix(PAL.cloth, PAL.ink, .3)));
  enter(p);
  limb(J.sx - 3, J.sy, 4, J.b.mx, J.b.my, 3.4, D); limb(J.b.mx, J.b.my, 3.4, J.b.x, J.b.y, 3, D);
  limb(J.hx, J.hy, 6, J.k.mx, J.k.my, 4.4, D); limb(J.k.mx, J.k.my, 4.4, J.k.x, J.k.y - 3, 3, D); limb(J.k.x, J.k.y - 3, 3, J.k.x + 9, J.k.y - 2, 2.4, D);
  if (p.state === 'heal') { g.fillStyle = css(PAL.acc); g.beginPath(); g.arc(J.b.x + 4, J.b.y - 4, 5, 0, TAU); g.fill(); }
  g.restore();
  sheet(p.coat, I, 6);
  enter(p);
  limb(J.hx, J.hy, 6.4, J.f.mx, J.f.my, 4.8, I); limb(J.f.mx, J.f.my, 4.8, J.f.x, J.f.y - 3, 3.2, I); limb(J.f.x, J.f.y - 3, 3.2, J.f.x + 10, J.f.y - 2, 2.4, I);
  limb(J.hx, J.hy, 8, J.nx, J.ny + 7, 9.5, I);
  // sword
  const gx = J.a.x, gy = J.a.y, ch = p.state === 'heavy' && p.charge > .1;
  poly([[gx - J.wy * 2.6, gy + J.wx * 2.6], [J.tx - J.wx * 9 - J.wy * 2, J.ty - J.wy * 9 + J.wx * 2], [J.tx, J.ty], [J.tx - J.wx * 9 + J.wy * 2, J.ty - J.wy * 9 - J.wx * 2], [gx + J.wy * 2.6, gy - J.wx * 2.6]], ch ? css(PAL.acc) : p.art >= 100 ? css(mix(PAL.bone, PAL.acc, .5 + .5 * Math.sin(S.time * 7))) : B);
  line(gx - J.wx * 11, gy - J.wy * 11, gx, gy, 4, I); line(gx - J.wy * 7, gy + J.wx * 7, gx + J.wy * 7, gy - J.wx * 7, 3.4, I);
  limb(J.sx, J.sy, 5, J.a.mx, J.a.my, 4, I); limb(J.a.mx, J.a.my, 4, J.a.x, J.a.y, 3.6, I);
  // hood and mask
  g.translate(J.nx, J.ny); g.rotate(J.head);
  g.fillStyle = I; g.beginPath(); g.moveTo(-9, 6); g.quadraticCurveTo(-19, -12, -7, -21); g.quadraticCurveTo(4, -28, 12, -15); g.quadraticCurveTo(14, -4, 8, 6); g.closePath(); g.fill();
  g.fillStyle = B; g.beginPath(); g.moveTo(5, -17); g.quadraticCurveTo(15, -13, 12, -3); g.lineTo(6, 2); g.quadraticCurveTo(3, -7, 5, -17); g.fill();
  g.fillStyle = I; g.fillRect(7.6, -11, 4.4, 2.6);
  g.restore();
  p.scarf[0].draw(10, 4, C); g.globalAlpha = 1;
  drawTrail(p, css(p.state === 'heavy' || p.state === 'art' ? PAL.acc : PAL.bone));
}

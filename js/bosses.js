'use strict';
// Four bosses. Each attack is a list of steps: wind-up, strike, recovery.
const stride = (base, ph, s = .2, lift = .09) => { const a = Math.sin(ph), c = Math.cos(ph); return { ...base, fx: a * s, fy: Math.max(0, c) * lift, gx: -a * s, gy: Math.max(0, -c) * lift, hy: base.hy + .012 * Math.cos(ph * 2) }; };
const spawnShocks = (b, v, off = 120, both = false) => { const x = b.x + b.face * off; shock(x, b.face, v); if (both) shock(b.x - b.face * off, -b.face, v); };
const thud = (b, off, n = 8) => { shake(n); splash(b.x + b.face * off, 26, 620); sfx('slam', 1, .9, b.x); sfx('splash', .45, .9, b.x); };
const ph2 = (n, a, b = []) => n > 1 ? a : b;

/* 1 ─ Brother Osk: a drowned bell-ringer whose head is the bell */
const O = {
  idle: pose({ ln: .3, hy: .05, ax: .55, ay: .5, w: 2.5, fx: .16, gx: -.16 }),
  high: pose({ ln: -.12, hy: .02, ax: -.1, ay: -.9, w: 3.95, fx: .2, gx: -.2 }),
  slam: pose({ ln: .72, hy: .12, hx: .08, ax: .95, ay: .5, w: 1.0, fx: .32, gx: -.2 }),
  back: pose({ ln: .1, hy: .1, ax: -.7, ay: .5, w: -1.35, fx: .14, gx: -.24 }),
  wide: pose({ ln: .5, hy: .1, hx: .06, ax: .95, ay: .2, w: 1.62, fx: .32, gx: -.2 }),
  over: pose({ ln: .1, ax: .5, ay: -.75, w: 3.1, fx: .2, gx: -.2 }),
  rear: pose({ ln: -.42, hd: -.5, hy: .05, ax: .3, ay: .7, w: 2.7, fx: .2, gx: -.2 }),
  butt: pose({ ln: 1.0, hd: .55, hy: .16, ax: .3, ay: .9, w: 2.1, fx: .24, gx: -.24 }),
  squat: pose({ ln: .6, hy: .24, ax: -.3, ay: .6, w: -2.2, fx: .16, gx: -.16 }),
  fly: pose({ ln: .35, hy: .06, ax: .1, ay: -.9, w: 3.7, fx: .14, fy: .1, gx: -.16, gy: .16 }),
};
const OSK = { boss: 1,
  name: 'Brother Osk', title: 'The Drowned Bell', rig: { H: 262, wl: 150, two: true }, bw: 56, hp: 820, poise: 100, near: 165, speed: 112, rest: [.45, .95], tread: 2.5, metal: true, voice: .55,
  idle: O.idle, walk: ph => stride(O.idle, ph, .18), stag: pose({ ln: .85, hd: .5, hy: .24, ax: .5, ay: .9, w: 1.5, fx: .24, gx: -.22 }), roar: O.rear, intro: pose({ ln: .8, hd: .5, hy: .2, ax: .5, ay: .7, w: 2.9 }), dead: pose({ ln: 1.2, hd: .6, hy: .38, ax: .9, ay: .8, w: 1.4 }),
  song: { root: 49, bpm: 92, scale: [0, 1, 5, 7, 8], kick: 'X..x..X...X.x...', bass: '0...0..1..0...3.', lead: '0..3..2.....1...' },
  init(b) { b.ropes = [new Rope(6, 15, 900, .94), new Rope(7, 15, 900, .94), new Rope(7, 16, 900, .94), new Rope(6, 15, 900, .94)]; b.chain = new Rope(8, 13, 1100, .96); },
  cloth(b, dt) { const J = solve(b.rig, b.pose), H = b.rig.H; b.ropes.forEach((r, i) => { const u = i / 3; const [x, y] = toWorld(b, lerp(J.hx - H * .15, J.hx + H * .13, u), J.hy - H * .03); r.tick(x, y, -b.vx * 1.4, dt); }); const c = toWorld(b, J.a.x - J.wx * 26, J.a.y - J.wy * 26); b.chain.tick(c[0], c[1], 0, dt); },
  eye(b) { const J = solve(b.rig, b.pose); return toWorld(b, J.nx + 26, J.ny - 40); },
  atk: {
    slam: { r: [0, 340], w: 3, seq: n => [{ d: .8, p: O.high, k: 8, tr: 1, gl: 'w', v: 50 }, { d: .13, p: O.slam, k: 34, v: 260, hit: [10, 285, 0, 210], dmg: 27, snd: 'boss_swing' }, { d: .75, p: O.slam, k: 8, fn: b => { thud(b, 210, 10); if (b.phase > 1) spawnShocks(b, 560, 230); } }] },
    sweep: { r: [0, 360], w: 3, seq: n => [{ d: .62, p: O.back, k: 9, tr: 1, gl: 'w', snd: 'chain', vol: .25 }, { d: .17, p: O.wide, k: 26, v: 420, hit: [-20, 290, 0, 150], dmg: 20, snd: 'boss_swing' }, { d: .4, p: O.over, k: 9, tr: 1, gl: 'w' }, { d: .13, p: O.slam, k: 34, v: 240, hit: [10, 285, 0, 210], dmg: 24, snd: 'boss_swing' }, { d: n > 1 ? .3 : .7, p: O.slam, k: 8, fn: b => thud(b, 210) }, ...ph2(n, [{ d: .5, p: O.back, k: 10, tr: 1, gl: 'w' }, { d: .16, p: O.wide, k: 28, v: 480, hit: [-20, 290, 0, 150], dmg: 20, snd: 'boss_swing' }, { d: .7, p: O.wide, k: 8 }])] },
    toll: { r: [0, 700], w: 1.6, seq: n => [{ d: .85, p: O.rear, k: 7, gl: 'r' }, { d: .12, p: O.butt, k: 36, hit: [-60, 170, 0, 230], dmg: 22, np: 1, noTrail: 1 }, ...Array.from({ length: n > 1 ? 3 : 2 }, () => ({ d: .52, p: O.butt, k: 10, fn: b => { sfx('bell', .8, .36, b.x); shake(8); ring(b.x + b.face * 80, b.y - 130, 420, 'bone', .7, 9); splash(b.x + b.face * 80, 20, 480); spawnShocks(b, 480, 60, true); } })), { d: .55, p: O.butt, k: 6 }] },
    leap: { r: [300, 1600], w: 3, seq: n => [{ d: .5, p: O.squat, k: 10, tr: 1, gl: 'r' }, { d: .62, p: O.fly, k: 12, up: 270, toX: 1, fn: b => { b.tx = clamp(S.p.x - b.face * 90, 90, ARENA - 90); splash(b.x, 26, 520); sfx('splash', .5); } }, { d: .13, p: O.slam, k: 40, hit: [-110, 250, 0, 120], dmg: 28, np: 1, fn: b => { thud(b, 120, 14); spawnShocks(b, 540, 130, true); } }, { d: .95, p: O.slam, k: 6 }] },
    drag: { r: [260, 1100], w: 2, seq: n => [{ d: .45, p: O.back, k: 9, tr: 1, snd: 'chain', vol: .4 }, { d: .75, p: O.back, k: 9, v: 560, gl: 'w', each: b => { if (Math.random() < .4) emit(2, { x: b.x - b.face * 90, y: FLOOR, a: -PI / 2, v: 300, c: 'spray' }); } }, { d: .16, p: O.over, k: 30, v: 420, hit: [-10, 250, 0, 260], dmg: 25, snd: 'boss_swing' }, { d: .7, p: O.over, k: 6 }] },
    peal: { r: [0, 1600], w: 2.2, ph: 2, seq: n => [{ d: .7, p: O.rear, k: 7, gl: 'r' }, { d: 1.5, p: O.rear, k: 5, fn: b => { sfx('bell', .7, .5); const x = S.p.x; for (let i = 0; i < 6; i++) pillar(i % 2 ? x + rnd(-330, 330) : x + S.p.vx * .3 * i + rnd(-50, 50), .75 + i * .24, 'bell'); } }, { d: .5, p: O.idle, k: 6 }] },
  },
  draw(b) {
    const J = solve(b.rig, b.pose), H = b.rig.H, I = css(PAL.ink), D = css(PAL.dim), A = css(PAL.acc), B = css(PAL.bone);
    enter(b);
    limb(J.sx - 16, J.sy + 6, 22, J.b.mx, J.b.my, 17, D); limb(J.b.mx, J.b.my, 17, J.b.x, J.b.y, 13, D);
    limb(J.hx - 8, J.hy, 24, J.k.mx, J.k.my, 17, D); limb(J.k.mx, J.k.my, 17, J.k.x, J.k.y - 10, 12, D); limb(J.k.x, J.k.y - 8, 10, J.k.x + 26, J.k.y - 6, 7, D);
    limb(J.hx + 8, J.hy, 24, J.f.mx, J.f.my, 18, I); limb(J.f.mx, J.f.my, 18, J.f.x, J.f.y - 10, 13, I); limb(J.f.x, J.f.y - 8, 11, J.f.x + 28, J.f.y - 6, 7, I);
    g.restore(); sheet(b.ropes, I, 16); enter(b);
    // hunched back
    g.fillStyle = I; g.beginPath(); g.moveTo(J.hx - H * .16, J.hy + 14); g.quadraticCurveTo(J.nx - H * .34, J.ny + H * .08, J.nx - H * .08, J.ny - H * .06); g.quadraticCurveTo(J.nx + H * .1, J.ny - H * .04, J.nx + H * .1, J.ny + H * .1); g.quadraticCurveTo(J.hx + H * .2, J.hy - H * .1, J.hx + H * .14, J.hy + 14); g.closePath(); g.fill();
    for (let i = 0; i < 3; i++) line(J.hx - H * .13 + i * 3, J.hy - 4 - i * 9, J.hx + H * .13, J.hy + 4 - i * 9, 3, i === 1 ? A : D);
    // anchor
    const w = [J.wx, J.wy], n = [-J.wy, J.wx], at = (l, s) => [J.a.x + w[0] * l + n[0] * s, J.a.y + w[1] * l + n[1] * s];
    line(...at(-44, 0), ...at(140, 0), 11, I); g.strokeStyle = I; g.lineWidth = 7; g.beginPath(); g.arc(...at(-54, 0), 12, 0, TAU); g.stroke(); line(...at(-24, -24), ...at(-24, 24), 8, I);
    g.fillStyle = I; g.beginPath(); g.moveTo(...at(156, 0)); g.quadraticCurveTo(...at(146, 46), ...at(98, 66)); g.lineTo(...at(80, 58)); g.lineTo(...at(104, 44)); g.quadraticCurveTo(...at(128, 26), ...at(128, 0)); g.quadraticCurveTo(...at(128, -26), ...at(104, -44)); g.lineTo(...at(80, -58)); g.lineTo(...at(98, -66)); g.quadraticCurveTo(...at(146, -46), ...at(156, 0)); g.fill();
    line(...at(150, 8), ...at(108, 56), 2.5, B); line(...at(10, 3), ...at(120, 3), 2, D);
    limb(J.sx, J.sy + 6, 26, J.a.mx, J.a.my, 19, I); limb(J.a.mx, J.a.my, 18, J.a.x, J.a.y, 15, I);
    for (let i = 0; i < 3; i++) { const q = .35 + i * .2, x = lerp(J.a.mx, J.a.x, q), y = lerp(J.a.my, J.a.y, q); line(x - 11, y - 9, x + 11, y + 9, 3, A); }
    // bell head
    g.translate(J.nx + 14, J.ny + 14); g.rotate(J.head * .9 + .1); const cl = Math.sin(S.time * 5) * 7;
    line(0, -20, cl, 14, 5, D); g.fillStyle = b.phase > 1 ? A : B; g.beginPath(); g.arc(cl, 16, 8, 0, TAU); g.fill();
    bellShape(0, 6, 54, I, A, b.phase > 1); g.fillStyle = I; g.beginPath(); g.arc(0, -96, 9, 0, TAU); g.fill();
    g.fillStyle = b.phase > 1 ? A : B; g.fillRect(17, -46, 13, 5); if (b.phase > 1) { g.fillRect(-4, -46, 10, 5); }
    g.restore();
    g.setLineDash([9, 6]); g.strokeStyle = I; g.lineWidth = 6; g.beginPath(); b.chain.p.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.stroke(); g.setLineDash([]);
  },
};

/* 2 ─ Sister Heron: fast, thin, patient */
const E = {
  idle: pose({ ln: .1, hy: .02, ax: .45, ay: .35, w: 1.9, fx: .1, gx: -.12 }),
  cock: pose({ ln: -.12, hy: .1, ax: -.75, ay: .05, w: 1.57, fx: .24, gx: -.22 }),
  stab: pose({ ln: .62, hy: .13, hx: .1, ax: 1, ay: 0, w: 1.57, fx: .46, gx: -.34 }),
  low: pose({ ln: .72, hy: .2, hx: .1, ax: .95, ay: .3, w: 1.45, fx: .44, gx: -.32 }),
  wind: pose({ ln: .2, hy: .08, ax: -.6, ay: .3, w: -1.5, fx: .2, gx: -.2 }),
  fan: pose({ ln: .1, hy: .06, ax: .9, ay: -.1, w: 1.8, fx: .24, gx: -.24 }),
  round: pose({ ln: -.1, hy: .05, ax: .3, ay: -.8, w: 4.9, fx: .24, gx: -.24 }),
  crouch: pose({ ln: .5, hy: .26, ax: .2, ay: .6, w: .4, fx: .14, gx: -.14 }),
  hang: pose({ ln: .35, hy: .04, ax: .1, ay: -.7, w: .25, fx: .08, fy: .2, gx: -.1, gy: .08 }),
  drop: pose({ ln: .2, hy: .02, ax: .3, ay: .3, w: 0, fx: .06, fy: .24, gx: -.06, gy: .3 }),
  stuck: pose({ ln: .55, hy: .2, ax: .5, ay: .35, w: .06, fx: .2, gx: -.22 }),
  toss: pose({ ln: -.25, hy: .06, ax: -.3, ay: -.85, w: 3.7, fx: .2, gx: -.24 }),
};
const quills = (b, n, sp = .16) => { sfx('cast', .8, .9, b.x); const y = b.y - 120, a0 = Math.atan2(S.p.y - 48 - y, S.p.x - b.x); for (let i = 0; i < n; i++) { const a = a0 + (i - (n - 1) / 2) * sp; shot({ kind: 'feather', x: b.x + b.face * 40, y, vx: Math.cos(a) * 780, vy: Math.sin(a) * 780, r: 14, dmg: 14 }); } };
const poke = (d, gl, dmg = 17, v = 700) => [{ d, p: E.cock, k: 18, tr: 1, gl }, { d: .11, p: E.stab, k: 50, v, hit: [10, 265, 30, 125], dmg, snd: 'boss_swing' }];
const HERON = { boss: 1,
  name: 'Sister Heron', title: 'Patience of the Marsh', rig: { H: 212, wl: 158, two: true }, bw: 34, hp: 860, poise: 92, near: 250, speed: 215, rest: [.3, .7], voice: 1.7,
  idle: E.idle, walk: ph => stride(E.idle, ph, .2, .16), stag: pose({ ln: .7, hd: .4, hy: .22, ax: .6, ay: .8, w: 1.1, fx: .22, gx: -.22 }), roar: E.toss, intro: pose({ ln: .5, hd: .5, hy: .02, gx: -.02, gy: .2, ax: .3, ay: .4, w: 3.1 }), dead: pose({ ln: 1.3, hd: .4, hy: .4, ax: .8, ay: .7, w: 1.5 }),
  song: { root: 55, bpm: 126, scale: [0, 2, 3, 7, 9], kick: 'X...x..X..x.X...', bass: '0.2.0..3.0.4.2..', lead: '4.3.2.0...3.1...' },
  init(b) { b.plume = [new Rope(6, 11, 260, .95), new Rope(5, 10, 300, .95)]; b.cape = Array.from({ length: 6 }, (_, i) => new Rope(6, 13 + i % 2 * 5, 700, .94)); },
  cloth(b, dt) { const J = solve(b.rig, b.pose), H = b.rig.H; b.cape.forEach((r, i) => { const u = i / 5; const [x, y] = toWorld(b, lerp(J.nx - 24, J.nx + 14, u), J.ny + 14 + 10 * Math.sin(u * PI)); r.tick(x, y, (-b.face * 60 - b.vx * 1.6) * (1.3 - u), dt); }); const h = toWorld(b, J.nx - 10, J.ny - 32); b.plume.forEach((r, i) => r.tick(h[0], h[1] + i * 5, -b.face * 420 - b.vx * 2, dt)); },
  eye(b) { const J = solve(b.rig, b.pose); return toWorld(b, J.nx + 14, J.ny - 26); },
  atk: {
    thrust: { r: [0, 430], w: 3, seq: n => [...poke(.5, 'w', 20, 1050), { d: .6, p: E.stab, k: 7 }] },
    flurry: { r: [0, 380], w: 2.6, seq: n => [...poke(.48, 'w', 13, 560), ...poke(.24, null, 13, 560), ...poke(n > 1 ? .24 : .42, 'w', 17, 900), ...ph2(n, poke(.52, 'w', 20, 1100)), { d: .72, p: E.stab, k: 6 }] },
    whirl: { r: [0, 260], w: 2.4, seq: n => [{ d: .42, p: E.wind, k: 13, tr: 1, gl: 'w' }, { d: .2, p: E.fan, k: 24, v: 300, hit: [-60, 230, 0, 130], dmg: 18, snd: 'boss_swing' }, { d: .22, p: E.round, k: 24, v: 200, hit: [-150, 230, 0, 190], dmg: 18, snd: 'boss_swing' }, { d: .6, p: E.idle, k: 7 }] },
    dive: { r: [140, 1600], w: 2.6, seq: n => [{ d: .3, p: E.crouch, k: 16, tr: 1 }, { d: .32, p: E.hang, k: 14, yTo: 330, toX: 1, a: .9, fn: b => { b.tx = clamp(S.p.x, 80, ARENA - 80); splash(b.x, 18, 460); sfx('boss_swing', .7, .8); } }, { d: n > 1 ? .5 : .55, p: E.hang, k: 14, air: 1, chase: 250, gl: 'w' }, { d: .15, p: E.drop, k: 30, yTo: 0, hit: [-60, 60, -20, 170], dmg: 25, snd: 'boss_swing' }, { d: .85, p: E.stuck, k: 20, fn: b => { thud(b, 10, 8); if (b.phase > 1) spawnShocks(b, 520, 30, true); } }] },
    quills: { r: [150, 1100], w: 2, seq: n => [{ d: .26, p: E.crouch, k: 16, v: -620, up: 60, tr: 1 }, { d: .4, p: E.toss, k: 14, tr: 1, gl: 'w' }, { d: .3, p: E.fan, k: 24, fn: b => quills(b, b.phase > 1 ? 5 : 3) }, ...ph2(n, [{ d: .36, p: E.toss, k: 16, tr: 1, gl: 'w' }, { d: .3, p: E.fan, k: 24, fn: b => quills(b, 4, .2) }]), { d: .35, p: E.idle, k: 8 }] },
    patience: { r: [0, 380], w: 1.8, ph: 2, seq: n => [{ d: 1.05, p: E.cock, k: 12, tr: 1, gl: 'w' }, { d: .1, p: E.low, k: 55, v: 1250, hit: [10, 265, 0, 110], dmg: 25, snd: 'boss_swing' }, { d: .34, p: E.wind, k: 16, tr: 1, gl: 'w' }, { d: .18, p: E.fan, k: 26, v: 300, hit: [-60, 230, 0, 130], dmg: 18, snd: 'boss_swing' }, { d: .7, p: E.fan, k: 6 }] },
    mirror: {
      r: [0, 1600], w: 2.2, ph: 2, seq: n => [{ d: .4, p: E.crouch, k: 14, a: 0, snd: 'blink' }, ...[0, 1, 2].flatMap(i => [
        { d: i ? .44 : .6, p: E.cock, k: 40, a: .95, gl: 'w', fn: b => { const s = Math.random() < .5 ? -1 : 1; b.x = clamp(S.p.x + s * 470, 80, ARENA - 80); if (Math.abs(b.x - S.p.x) < 300) b.x = clamp(S.p.x - s * 470, 80, ARENA - 80); b.face = Math.sign(S.p.x - b.x) || 1; b.alpha = 0; b.plume.forEach(r => r.fresh = true); b.cape.forEach(r => r.fresh = true); emit(12, { x: b.x, y: b.y - 90, h: 70, w: 24, v: 120, c: 'ink', g: 100 }); } },
        { d: .24, p: E.stab, k: 60, v: 2500, hit: [-20, 200, 0, 130], dmg: 18, snd: 'boss_swing' }, { d: .16, p: E.stab, k: 20, a: i < 2 ? 0 : 1 }]), { d: .85, p: E.stuck, k: 8 }],
    },
  },
  draw(b) {
    const J = solve(b.rig, b.pose), I = css(PAL.ink), D = css(PAL.dim), A = css(PAL.acc), B = css(PAL.bone);
    b.plume.forEach((r, i) => r.draw(6 - i, 1.5, i ? D : A));
    for (let i = 0; i < 3; i++) b.cape[i].draw(26, 3, D);
    enter(b);
    const leg = (q, c) => { limb(J.hx, J.hy, 8, q.mx, q.my, 4.4, c); limb(q.mx, q.my, 4.8, q.x, q.y - 4, 3, c); line(q.x, q.y - 3, q.x + 17, q.y - 1, 3.4, c); line(q.x, q.y - 3, q.x - 9, q.y - 1, 3, c); };
    leg(J.k, D); limb(J.sx - 4, J.sy, 7, J.b.mx, J.b.my, 5, D); limb(J.b.mx, J.b.my, 5, J.b.x, J.b.y, 4, D);
    leg(J.f, I); limb(J.hx, J.hy, 12, J.nx, J.ny + 12, 15, I);
    // spear, held a third along
    const at = (l, s = 0) => [J.a.x + J.wx * l - J.wy * s, J.a.y + J.wy * l + J.wx * s];
    line(...at(-96), ...at(128), 4.6, I); poly([at(158), at(126, 8), at(112, 3), at(112, -3), at(126, -8)], B); poly([at(112, 0), at(96, 13), at(104, 0), at(96, -13)], A); line(...at(-96), ...at(-84), 8, A);
    // neck, mask, beak
    const hx = J.nx + 9 + Math.sin(J.head) * 12, hy = J.ny - 28; limb(J.nx, J.ny + 8, 10, hx - 5, hy + 4, 6, I);
    g.save(); g.translate(hx, hy); g.rotate(J.head * .8 + .12); g.fillStyle = I; g.beginPath(); g.ellipse(-2, 0, 15, 12, 0, 0, TAU); g.fill();
    g.fillStyle = B; g.beginPath(); g.moveTo(-2, -10); g.quadraticCurveTo(14, -10, 20, -4); g.lineTo(66, 7); g.lineTo(18, 7); g.quadraticCurveTo(4, 10, -2, 6); g.closePath(); g.fill(); line(20, 2, 60, 6.4, 1.4, I); g.fillStyle = b.phase > 1 ? A : I; g.beginPath(); g.arc(8, -2.5, 3, 0, TAU); g.fill();
    g.restore();
    g.restore(); for (let i = 3; i < 6; i++) b.cape[i].draw(25, 3, I);
    enter(b); limb(J.sx, J.sy, 8, J.a.mx, J.a.my, 6, I); limb(J.a.mx, J.a.my, 6, J.a.x, J.a.y, 4.6, I); g.restore();
  },
};

/* 3 ─ Old Pharos: a hermit crab that wears a lighthouse */
const cp = o => pose({ ln: 0, hy: 0, ax: .5, ay: .02, bx: .3, by: -.02, o: .35, q: .35, lamp: .25, ...o });
const C = {
  idle: cp({}), wind: cp({ ln: -.1, ax: .2, ay: -.2, o: .95 }), snap: cp({ ln: .12, ax: 1.05, ay: .08, o: 0 }), windB: cp({ ln: -.06, bx: .05, by: -.28, q: .95 }), snapB: cp({ ln: .14, bx: 1.05, by: .04, q: 0 }),
  up: cp({ ln: -.2, hy: -.06, ax: .42, ay: -.62, bx: .24, by: -.6, o: .1, q: .1 }), pound: cp({ ln: .2, hy: .14, ax: .85, ay: .26, bx: .62, by: .24, o: .1, q: .1 }),
  duck: cp({ hy: .2, ax: .36, ay: .1, bx: -.3, by: .1, o: .1, q: .1 }), rush: cp({ hy: .06, ln: .08, ax: .62, ay: .12, bx: .5, by: .08, o: .8, q: .8 }), lob: cp({ ln: -.24, ax: .1, ay: -.5, bx: -.1, by: -.45 }), throw: cp({ ln: .1, ax: .8, ay: -.4, bx: .6, by: -.42, o: 1, q: 1 }), light: cp({ hy: .08, ln: -.04, ax: .44, ay: .12, bx: .3, by: .1, lamp: 1 }), sink: cp({ hy: .4, ax: .3, ay: .2, bx: -.2, by: .2 }),
};
const clawStep = (o) => ({ noTrail: 1, snd: 'boss_swing', rate: .8, ...o });
const PHAROS = { boss: 1,
  name: 'Old Pharos', title: 'The Light That Lies', rig: { H: 250, wl: 10 }, bw: 112, hp: 1000, poise: 125, near: 250, speed: 130, rest: [.4, .85], tread: 1.6, metal: true, noTrail: true, voice: .42,
  idle: C.idle, walk: () => C.idle, stag: cp({ hy: .22, ln: .14, ax: .6, ay: .3, bx: .2, by: .3, o: .7, q: .7, lamp: 0 }), roar: cp({ ln: -.22, hy: -.08, ax: .7, ay: -.55, bx: .3, by: -.6, o: 1, q: 1, lamp: 1 }), intro: C.sink, dead: cp({ hy: .3, ln: .3, ax: .6, ay: .34, bx: .1, by: .34, lamp: 0 }),
  song: { root: 41, bpm: 104, scale: [0, 1, 4, 5, 7], kick: 'X..X..x.X.xX..x.', bass: '0..0..2.0..0.1..', lead: '0...4..3...2..1.' },
  init(b) { b.leg = 0; },
  cloth(b, dt) { b.leg += dt * Math.abs(b.vx) / 26; const c = Math.cos(b.pose.ln), s = Math.sin(b.pose.ln), lx = -44, ly = -272; b.lamp = [b.face * (lx * c - ly * s), b.y - 105 + b.pose.hy * 250 + (lx * s + ly * c) + 0]; },
  eye(b) { return b.act === 'beam' ? [b.x + b.lamp[0], b.lamp[1]] : [b.x + b.face * 96, b.y - 165 + b.pose.hy * 250]; },
  atk: {
    clamp: { r: [0, 380], w: 3, seq: n => [{ d: .6, p: C.wind, k: 10, tr: 1, gl: 'w' }, clawStep({ d: .12, p: C.snap, k: 40, v: 480, hit: [60, 330, 20, 170], dmg: 21 }), { d: .36, p: C.windB, k: 13, tr: 1, gl: 'w', fn: () => sfx('chain', .15, 1.6) }, clawStep({ d: .12, p: C.snapB, k: 40, v: 480, hit: [60, 330, 10, 160], dmg: 21 }), ...ph2(n, [{ d: .5, p: C.wind, k: 13, tr: 1, gl: 'w' }, clawStep({ d: .12, p: C.snap, k: 40, v: 700, hit: [60, 330, 20, 170], dmg: 23 })]), { d: .75, p: C.snapB, k: 5 }] },
    pound: { r: [0, 360], w: 2.4, seq: n => [{ d: .85, p: C.up, k: 8, tr: 1, gl: 'w', v: 40 }, clawStep({ d: .12, p: C.pound, k: 42, v: 200, hit: [30, 310, 0, 260], dmg: 28 }), { d: n > 1 ? .5 : .85, p: C.pound, k: 8, fn: b => { thud(b, 230, 12); spawnShocks(b, 540, 250); } }, ...ph2(n, [{ d: .5, p: C.up, k: 12, tr: 1, gl: 'w' }, clawStep({ d: .12, p: C.pound, k: 42, v: 260, hit: [30, 310, 0, 260], dmg: 28 }), { d: .85, p: C.pound, k: 7, fn: b => { thud(b, 230, 12); spawnShocks(b, 600, 250); } }])] },
    sidle: { r: [200, 1600], w: 2.2, seq: n => [{ d: .6, p: C.duck, k: 9, tr: 1, gl: 'r', snd: 'roar', vol: .4, rate: .8 }, { d: .8, p: C.rush, k: 12, v: 980, noTrail: 1, hit: [-120, 170, 0, 150], dmg: 26, np: 1, each: b => { if (Math.random() < .5) emit(3, { x: b.x + b.face * 100, y: FLOOR, a: -PI / 2, v: 420, c: 'spray' }); } }, { d: .8, p: C.duck, k: 6, fn: b => { shake(8); splash(b.x, 24, 520); } }] },
    lob: { r: [260, 1600], w: 2, seq: n => [{ d: .6, p: C.lob, k: 9, tr: 1, gl: 'r' }, ...Array.from({ length: n > 1 ? 6 : 4 }, (_, i) => ({ d: .2, p: i % 2 ? C.lob : C.throw, k: 22, fn: b => { sfx('heavy', .6, .7, b.x); const x0 = b.x + b.face * 90, y0 = b.y - 250, T = 1.05, tx = S.p.x + S.p.vx * .35 + rnd(-110, 110); shot({ kind: 'rock', x: x0, y: y0, vx: (tx - x0) / T, vy: (FLOOR - 10 - y0 - 550 * T * T) / T, r: 20, dmg: 17, np: 1, l: 3 }); } })), { d: .6, p: C.idle, k: 7 }] },
    beam: { r: [160, 1600], w: 2.4, seq: n => [{ d: .3, p: C.light, k: 8, tr: 1 }, { d: 2.35, p: C.light, k: 8, gl2: 1, fn: b => { sfx('blink', .8, .6); b.glint = { t: 0, kind: 'r' }; sfx('tell', .5, .7); const f = b.face, near = PI / 2 - f * .1, far = f > 0 ? .16 : PI - .16; shot({ kind: 'beam', a0: near, a1: far, a: near, wait0: .8, l: b.phase > 1 ? 2.7 : 2.1, dmg: 20, np: 1, back: b.phase > 1 }); } }, { d: n > 1 ? .95 : .5, p: C.idle, k: 6 }] },
    burrow: { r: [0, 1600], w: 2, ph: 2, seq: n => [{ d: .5, p: C.sink, k: 8, gl: 'r' }, { d: .35, p: C.sink, k: 8, a: 0, fn: b => { splash(b.x, 34, 520); sfx('splash', .7, .7); } }, { d: 1, p: C.sink, k: 9, a: 0, toX: 1, fn: b => { b.tx = clamp(S.p.x, 130, ARENA - 130); shot({ kind: 'geyser', x: b.tx, wait: 1, w: 120, dmg: 26, np: 1, l: 1.5 }); } }, { d: .3, p: C.up, k: 20, a: 1, fn: b => { b.x = b.tx; b.face = Math.sign(S.p.x - b.x) || b.face; } }, { d: .85, p: C.idle, k: 6 }] },
  },
  draw(b) {
    const P = b.pose, H = 250, I = css(PAL.ink), D = css(PAL.dim), A = css(PAL.acc), B = css(PAL.bone), M = css(mix(PAL.ink, PAL.sky1, .14));
    const by = -105 + P.hy * H; g.save(); g.translate(b.x, b.y); g.scale(b.face, 1);
    for (const s of [0, 1]) for (let i = 0; i < 4; i++) { const ph = b.leg + i * 1.7 + s * PI, base = -100 + i * 58 + s * 14, x = base + Math.sin(ph) * 20, y = -Math.max(0, Math.cos(ph)) * 14 * (Math.abs(b.vx) > 5 ? 1 : 0), q = ik(-60 + i * 36, by + 12, x * 1.45, y, 78, 92, i < 2 ? 1 : -1), c = s ? I : D; limb(-60 + i * 36, by + 12, 11, q.mx, q.my, 9, c); limb(q.mx, q.my, 9, x * 1.45, y, 2.5, c); }
    g.save(); g.translate(0, by); g.rotate(P.ln);
    const claw = (ax, ay, open, sz, c, sx) => { const X = sx + ax * H * .86, Y = -10 + ay * H * .86, q = ik(sx, 0, X, Y, 100, 105, -1); limb(sx, 0, 17, q.mx, q.my, 13, c); limb(q.mx, q.my, 13, q.x, q.y, 16, c); g.save(); g.translate(q.x, q.y); g.rotate(Math.atan2(q.y - q.my, q.x - q.mx) * .55); g.scale(sz, sz); g.fillStyle = c; g.beginPath(); g.ellipse(18, 0, 36, 27, 0, 0, TAU); g.fill(); g.save(); g.rotate(-open * .62); g.beginPath(); g.moveTo(16, -24); g.quadraticCurveTo(74, -42, 98, -2); g.quadraticCurveTo(62, -14, 26, 4); g.closePath(); g.fill(); g.restore(); g.save(); g.rotate(open * .4); g.beginPath(); g.moveTo(16, 22); g.quadraticCurveTo(66, 34, 94, 4); g.quadraticCurveTo(58, 8, 26, -4); g.closePath(); g.fill(); g.restore(); g.strokeStyle = A; g.lineWidth = 3; g.beginPath(); g.arc(8, 0, 17, 2.2, 4.1); g.stroke(); g.restore(); };
    claw(P.bx, P.by, P.q, .82, D, 56);
    // the lighthouse shell
    g.save(); g.translate(-44, 0); g.rotate(-.05);
    if (P.lamp > .5) { g.fillStyle = css(PAL.bone, .22 * P.lamp); for (const r of [70, 46]) { g.beginPath(); g.arc(0, -272, r + 5 * Math.sin(S.time * 20), 0, TAU); g.fill(); } }
    poly([[-66, 8], [-36, -236], [36, -236], [66, 8]], I);
    for (let i = 0; i < 3; i++) { const y0 = -24 - i * 74, w0 = lerp(62, 36, -y0 / 236), w1 = lerp(62, 36, (-y0 + 30) / 236); poly([[-w0, y0], [w0, y0 - 14], [w1, y0 - 46], [-w1, y0 - 32]], i === 1 ? A : M); }
    g.fillStyle = B; g.fillRect(-7, -92, 13, 22); g.fillRect(-6, -168, 11, 18);
    poly([[-50, -232], [50, -232], [46, -246], [-46, -246]], I); for (let i = -2; i < 3; i++) line(i * 21, -246, i * 21, -262, 3, I); line(-46, -262, 46, -262, 3, I);
    g.fillStyle = css(mix(PAL.ink, PAL.bone, .25 + .75 * P.lamp)); g.fillRect(-21, -292, 42, 44); line(-21, -292, -21, -248, 4, I); line(21, -292, 21, -248, 4, I); line(0, -292, 0, -248, 2.5, I); poly([[-32, -290], [0, -330], [32, -290]], I); line(0, -330, 0, -352, 3.5, I);
    g.restore();
    // carapace, barnacles, eyes
    g.fillStyle = I; g.beginPath(); g.moveTo(-118, 6); g.quadraticCurveTo(-104, -52, -10, -50); g.quadraticCurveTo(84, -50, 118, -8); g.quadraticCurveTo(110, 32, 40, 38); g.quadraticCurveTo(-70, 44, -118, 6); g.fill();
    g.strokeStyle = M; g.lineWidth = 5; g.beginPath(); g.moveTo(-90, 2); g.quadraticCurveTo(0, -30, 98, -6); g.stroke(); for (const [x, y, r] of [[-70, -18, 8], [-50, -30, 6], [20, -32, 9], [44, -26, 6], [-86, -4, 5]]) { g.fillStyle = M; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = I; g.beginPath(); g.arc(x, y, r * .45, 0, TAU); g.fill(); }
    for (const [x, h] of [[78, 44], [98, 36]]) { const w = Math.sin(S.time * 3 + x) * 3; line(x, -18, x + 9 + w, -18 - h, 6, I); g.fillStyle = I; g.beginPath(); g.arc(x + 10 + w, -20 - h, 10, 0, TAU); g.fill(); g.fillStyle = b.phase > 1 ? A : B; g.beginPath(); g.arc(x + 13 + w, -20 - h, 5.4, 0, TAU); g.fill(); }
    for (let i = 0; i < 4; i++) line(92 + i * 5, 12, 98 + i * 6 + Math.sin(S.time * 9 + i) * 3, 32, 3.4, I);
    claw(P.ax, P.ay, P.o, 1.08, I, 72);
    g.restore(); g.restore();
  },
};

/* 4 ─ Morrow, the king the sea is waiting for */
const K = {
  idle: pose({ ln: .06, hy: .01, ax: .5, ay: .75, w: .9, fx: .13, gx: -.15 }), high: pose({ ln: -.18, hy: .03, ax: -.15, ay: -.9, w: 3.9, fx: .2, gx: -.2 }), cut: pose({ ln: .55, hy: .1, hx: .07, ax: .95, ay: .45, w: 1.05, fx: .36, gx: -.24 }),
  back: pose({ ln: .16, hy: .08, ax: -.65, ay: .5, w: -1.2, fx: .18, gx: -.24 }), wide: pose({ ln: .38, hy: .08, ax: .95, ay: .1, w: 1.75, fx: .34, gx: -.22 }), rise: pose({ ln: -.08, hy: .02, ax: .75, ay: -.7, w: 2.7, fx: .26, gx: -.24 }),
  cock: pose({ ln: -.05, hy: .1, ax: -.7, ay: -.05, w: 1.57, fx: .24, gx: -.26 }), stab: pose({ ln: .6, hy: .13, hx: .1, ax: 1, ay: .02, w: 1.57, fx: .46, gx: -.34 }), knee: pose({ ln: .3, hy: .2, ax: .55, ay: .1, w: .02, fx: .2, gx: -.24 }), lift: pose({ ln: -.2, hd: -.25, ax: .5, ay: -.9, w: 3.1, fx: .14, gx: -.14 }),
  fly: pose({ ln: .2, hy: .05, ax: -.05, ay: -.9, w: 3.8, fx: .14, fy: .12, gx: -.16, gy: .18 }),
};
const kcut = (from, to, d, o = {}) => [{ d, p: from, k: 12, tr: 1, gl: 'w', v: 60, ...o.w }, { d: .13, p: to, k: 36, v: 460, hit: [-10, 275, 0, 210], dmg: 21, snd: 'boss_swing', vol: 1, ...o.s }];
const crescent = b => { sfx('heavy', .8, .8, b.x); shot({ kind: 'crescent', x: b.x + b.face * 120, y: FLOOR - 62, vx: b.face * 640, r: 30, dmg: 19 }); };
const blink = (b, off) => { const s = Math.sign(S.p.x - b.x) || 1; b.x = clamp(S.p.x + s * off, 70, ARENA - 70); b.face = Math.sign(S.p.x - b.x) || 1; b.alpha = 0; b.cape.forEach(r => r.fresh = true); emit(20, { x: b.x, y: b.y - 100, h: 90, w: 30, v: 200, c: 'acc', g: 0 }); };
const MORROW = { boss: 1,
  name: 'Morrow', title: 'King of Low Tide', title2: 'King of the Red Moon', rig: { H: 226, wl: 168, two: true }, bw: 44, hp: 880, second: 980, poise: 125, near: 200, speed: 165, rest: [.35, .75], tread: 1, metal: true, voice: .75,
  idle: K.idle, walk: ph => stride(K.idle, ph, .19), stag: K.knee, roar: K.lift, intro: K.knee, dead: pose({ ln: .7, hd: .5, hy: .3, ax: .5, ay: .4, w: .1, fx: .16, gx: -.3 }),
  song: { root: 46.25, bpm: 112, scale: [0, 2, 3, 7, 8], kick: 'X..xX.x.X..x.xX.', bass: '0.0.3.0.2.0.4.1.', lead: '4...2.3.0...1.2.' },
  init(b) { b.cape = Array.from({ length: 5 }, (_, i) => new Rope(9, 17 + i % 2 * 3, 760, .95)); },
  cloth(b, dt) { const J = solve(b.rig, b.pose); b.cape.forEach((r, i) => { const u = i / 4; const [x, y] = toWorld(b, lerp(J.nx - 26, J.nx + 8, u), J.ny + 12); r.tick(x, y, (-b.face * 230 - b.vx * 2) * (1.35 - u), dt); }); },
  eye(b) { const J = solve(b.rig, b.pose); return toWorld(b, J.nx + 10, J.ny - 22); },
  atk: {
    decree: { r: [0, 380], w: 3, seq: n => [...kcut(K.high, K.cut, .62), ...kcut(K.back, K.wide, .36), ...kcut(K.high, K.cut, n > 1 ? .4 : .72, { s: { dmg: 27, v: 560 } }), { d: .75, p: K.cut, k: 6, fn: b => { thud(b, 220, 8); if (b.phase > 1) spawnShocks(b, 600, 240); } }] },
    lance: { r: [180, 620], w: 2.4, seq: n => [{ d: .6, p: K.cock, k: 11, tr: 1, gl: 'w' }, { d: .16, p: K.stab, k: 50, v: 1700, hit: [10, 280, 30, 130], dmg: 25, snd: 'boss_swing' }, ...ph2(n, kcut(K.back, K.rise, .34), []), { d: .72, p: n > 1 ? K.rise : K.stab, k: 6 }] },
    crescents: { r: [260, 1600], w: 2.2, seq: n => [{ d: .55, p: K.back, k: 11, tr: 1, gl: 'w' }, { d: .14, p: K.rise, k: 34, hit: [0, 240, 0, 220], dmg: 20, fn: crescent }, { d: .4, p: K.high, k: 12, tr: 1, gl: 'w' }, { d: .14, p: K.cut, k: 34, hit: [0, 260, 0, 210], dmg: 20, fn: crescent }, ...ph2(n, [{ d: .4, p: K.back, k: 13, tr: 1, gl: 'w' }, { d: .14, p: K.rise, k: 34, hit: [0, 240, 0, 220], dmg: 20, fn: crescent }]), { d: .6, p: K.cut, k: 6 }] },
    kneel: { r: [0, 480], w: 1.6, seq: n => [{ d: .75, p: K.lift, k: 9, gl: 'r' }, { d: .14, p: K.knee, k: 40, hit: [-130, 130, 0, 200], dmg: 24, np: 1, fn: b => { thud(b, 40, 14); spawnShocks(b, 560, 60, true); } }, { d: .45, p: K.knee, k: 8 }, ...ph2(n, [{ d: .3, p: K.knee, k: 8, fn: b => { spawnShocks(b, 420, 60, true); splash(b.x, 24, 520); sfx('splash', .5); } }]), { d: .65, p: K.knee, k: 6 }] },
    fall: { r: [280, 1600], w: 2.2, seq: n => [{ d: .4, p: K.knee, k: 12, tr: 1, gl: 'r' }, { d: .6, p: K.fly, k: 12, up: 290, toX: 1, fn: b => { b.tx = clamp(S.p.x - b.face * 100, 80, ARENA - 80); splash(b.x, 24, 500); sfx('heavy', 1, .6); } }, { d: .13, p: K.cut, k: 42, hit: [-60, 260, 0, 160], dmg: 28, np: 1, snd: 'boss_swing', fn: b => { thud(b, 170, 13); spawnShocks(b, 560, 190, b.phase > 1); } }, { d: .8, p: K.cut, k: 6 }] },
    moonfall: { r: [0, 1600], w: 2.2, ph: 2, seq: n => [{ d: .7, p: K.lift, k: 8, gl: 'r', snd: 'blink', rate: .6 }, { d: 1.7, p: K.lift, k: 6, fn: b => { for (let i = 0; i < 7; i++) pillar(i % 2 ? S.p.x + (i - 3) * 130 : S.p.x + rnd(-60, 60), .7 + i * .26, 'moon', 40, 22); } }, { d: .5, p: K.idle, k: 6 }] },
    tidewall: { r: [240, 1600], w: 2, ph: 2, seq: n => [{ d: .8, p: K.back, k: 8, tr: 1, gl: 'r' }, { d: .16, p: K.rise, k: 30, hit: [0, 240, 0, 220], dmg: 22, np: 1, fn: b => { sfx('splash', 1, .6); shake(12); splash(b.x + b.face * 100, 40, 760); shot({ kind: 'wall', x: b.x + b.face * 120, y: FLOOR, vx: b.face * 520, h: 84, r: 44, dmg: 25, np: 1, l: 3.2 }); } }, { d: .7, p: K.rise, k: 7 }, { d: .14, p: K.cut, k: 34, fn: b => { sfx('splash', .8, .8); shot({ kind: 'wall', x: b.x + b.face * 120, y: FLOOR, vx: b.face * 640, h: 84, r: 44, dmg: 25, np: 1, l: 3.2 }); } }, { d: .7, p: K.cut, k: 6 }] },
    eclipse: { r: [0, 1600], w: 2.6, ph: 2, seq: n => [{ d: .28, p: K.knee, k: 14, a: 0, snd: 'blink' }, ...[[K.high, K.cut, 130, .56], [K.back, K.wide, 130, .5], [K.cock, K.stab, 260, .6]].flatMap(([a, z, off, d], i) => [{ d, p: a, k: 30, gl: 'w', fn: b => { blink(b, off); sfx('blink', .5, 1.3, b.x); } }, { d: .14, p: z, k: 40, v: i > 1 ? 1500 : 360, hit: [-20, 280, 0, 200], dmg: i > 1 ? 26 : 20, snd: 'boss_swing' }, { d: i > 1 ? .1 : .2, p: z, k: 10, a: i > 1 ? 1 : 0 }]), { d: .95, p: K.stab, k: 6 }] },
  },
  draw(b) {
    const J = solve(b.rig, b.pose), I = css(PAL.ink), D = css(PAL.dim), A = css(PAL.acc), B = css(PAL.bone), two = b.phase > 1;
    sheet(b.cape, A, 20); sheet(b.cape.slice(2), css(mix(PAL.acc, [20, 0, 8], .4)), 16);
    enter(b);
    const leg = (q, c) => { limb(J.hx, J.hy, 17, q.mx, q.my, 11, c); limb(q.mx, q.my, 12, q.x, q.y - 8, 8, c); limb(q.x, q.y - 6, 7, q.x + 20, q.y - 4, 4, c); };
    leg(J.k, D); limb(J.sx - 10, J.sy + 4, 14, J.b.mx, J.b.my, 10, D); limb(J.b.mx, J.b.my, 10, J.b.x, J.b.y, 8, D); leg(J.f, I);
    limb(J.hx, J.hy, 19, J.nx, J.ny + 16, 26, I); poly([[J.hx - 21, J.hy - 5], [J.hx + 21, J.hy - 5], [J.hx + 27, J.hy + 46], [J.hx + 8, J.hy + 34], [J.hx, J.hy + 58], [J.hx - 10, J.hy + 34], [J.hx - 26, J.hy + 42]], I); line(J.hx - 18, J.hy - 6, J.hx + 18, J.hy - 6, 4, A);
    for (let i = 0; i < 3; i++) line(J.hx + 4 + (J.nx - J.hx) * (.3 + i * .2), J.hy + (J.ny - J.hy) * (.3 + i * .2), J.hx + 20 + (J.nx - J.hx) * (.3 + i * .2), J.hy - 5 + (J.ny - J.hy) * (.3 + i * .2), 2.4, B);
    const at = (l, s = 0) => [J.a.x + J.wx * l - J.wy * s, J.a.y + J.wy * l + J.wx * s];
    if (two) { g.globalAlpha *= .4; poly([at(8, 17), at(150, 21), at(200, 0), at(150, -21), at(8, -17)], A); g.globalAlpha = b.alpha; }
    poly([at(6, 9), at(142, 12), at(172, 0), at(142, -12), at(6, -9)], I); poly([at(14, 2), at(150, 2.6), at(166, 0), at(150, -2.6), at(14, -2)], two ? A : B); line(...at(6, 24), ...at(6, -24), 7, I); line(...at(-32), ...at(4), 6.5, I); g.fillStyle = A; g.beginPath(); g.arc(...at(-34), 6, 0, TAU); g.fill();
    limb(J.sx, J.sy + 4, 17, J.a.mx, J.a.my, 12, I); limb(J.a.mx, J.a.my, 12, J.a.x, J.a.y, 9, I); poly([[J.sx - 25, J.sy + 6], [J.sx - 12, J.sy - 23], [J.sx + 14, J.sy - 21], [J.sx + 27, J.sy + 10], [J.sx, J.sy + 2]], I); line(J.sx - 17, J.sy - 1, J.sx + 19, J.sy + 2, 2.4, B);
    // coral crown
    g.translate(J.nx + 4, J.ny - 16); g.rotate(J.head); poly([[-15, 14], [-16, -12], [0, -20], [16, -13], [19, 4], [8, 17]], I); g.fillStyle = two ? A : B; poly([[4, -5], [19, -7], [18, -1], [5, -.5]], two ? A : B);
    const br = (x, y, a, l, w, n) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; line(x, y, X, Y, w, A); if (n) { br(X, Y, a - .45, l * .7, w * .7, n - 1); br(X, Y, a + .4, l * .66, w * .7, n - 1); } }; for (const [x, a, l] of [[-12, -2.1, 17], [-3, -1.75, 22], [6, -1.4, 21], [14, -1.05, 15]]) br(x, -15, a, l, 5, 2);
    g.restore();
  },
};
const BOSSES = { osk: OSK, heron: HERON, pharos: PHAROS, morrow: MORROW };

'use strict';
// Poses, two-bone limbs, cloth ropes, step sequences, particles.
let PAL = null;                      // palette used by every draw call this frame
let g = null;                        // 2D context
const BASE = { hx: 0, hy: 0, ln: .08, hd: 0, ax: .45, ay: .6, bx: -.1, by: .8, fx: .13, fy: 0, gx: -.14, gy: 0, w: 1, r: 0 };
const pose = o => ({ ...BASE, ...o });
function blend(cur, to, k, dt) { const t = 1 - Math.exp(-k * dt); for (const i in to) cur[i] = (cur[i] ?? to[i]) + (to[i] - (cur[i] ?? to[i])) * t; }

function ik(ax, ay, bx, by, l1, l2, bend) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .001; const m = l1 + l2 - .5;
  if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
  const a = clamp((l1 * l1 - l2 * l2 + d * d) / (2 * d), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * bend;
  return { mx: ax + dx / d * a - dy / d * h, my: ay + dy / d * a + dx / d * h, x: bx, y: by };
}
// Solve a humanoid in local space (forward is +x, up is -y, feet on 0)
function solve(rig, p) {
  const H = rig.H, A = H * .36, hx = p.hx * H, hy = -(.47 - p.hy) * H;
  const nx = hx + Math.sin(p.ln) * H * .33, ny = hy - Math.cos(p.ln) * H * .33;
  const sx = nx - Math.sin(p.ln) * H * .04, sy = ny + H * .045;
  const a = ik(sx, sy, sx + p.ax * A, sy + p.ay * A, A * .5, A * .52, -1);
  const wx = Math.sin(p.w), wy = Math.cos(p.w), L = rig.wl;
  const b = rig.two ? ik(sx - H * .03, sy, a.x - wx * H * .1, a.y - wy * H * .1, A * .5, A * .52, -1) : ik(sx - H * .03, sy, sx + p.bx * A, sy + p.by * A, A * .5, A * .52, -1);
  const f = ik(hx, hy, p.fx * H, -p.fy * H, H * .245, H * .245, -1), k = ik(hx, hy, p.gx * H, -p.gy * H, H * .245, H * .245, -1);
  return { hx, hy, nx, ny, sx, sy, a, b, f, k, wx, wy, tx: a.x + wx * L, ty: a.y + wy * L, head: p.ln * .5 + p.hd };
}
function toWorld(e, x, y) {
  if (e.pose.r) { const cy = -e.rig.H * .27, c = Math.cos(e.pose.r), s = Math.sin(e.pose.r), yy = y - cy; [x, y] = [x * c - yy * s, x * s + yy * c + cy]; }
  return [e.x + e.face * x, e.y + y];
}
function enter(e) { g.save(); g.translate(e.x, e.y); g.scale(e.face, 1); if (e.pose.r) { const cy = -e.rig.H * .27; g.translate(0, cy); g.rotate(e.pose.r); g.translate(0, -cy); } }

function limb(x1, y1, r1, x2, y2, r2, c) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  g.fillStyle = c; g.beginPath(); g.arc(x1, y1, r1, a + PI / 2, a - PI / 2); g.arc(x2, y2, r2, a - PI / 2, a + PI / 2); g.closePath(); g.fill();
}
function poly(pts, c) { g.fillStyle = c; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); g.fill(); }
function line(x1, y1, x2, y2, w, c) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }

class Rope {
  constructor(n, seg, grav = 900, drag = .97) { this.p = Array.from({ length: n }, () => ({ x: 0, y: 0, a: 0, b: 0 })); this.seg = seg; this.gr = grav; this.dr = drag; this.fresh = true; }
  tick(x, y, wind, dt, fl = FLOOR) {
    const p = this.p;
    if (this.fresh || Math.hypot(p[0].x - x, p[0].y - y) > 260) { p.forEach((q, i) => { q.x = q.a = x; q.y = q.b = y + i * this.seg; }); this.fresh = false; }
    for (let i = 1; i < p.length; i++) {
      const q = p[i], vx = (q.x - q.a) * this.dr, vy = (q.y - q.b) * this.dr; q.a = q.x; q.b = q.y;
      q.x += vx + (wind + Math.sin(S.time * 3 + i * .8 + this.seg) * 120) * dt * dt; q.y += vy + this.gr * dt * dt;
    }
    p[0].x = x; p[0].y = y;
    for (let k = 0; k < 3; k++) for (let i = 1; i < p.length; i++) {
      const q = p[i - 1], r = p[i], dx = r.x - q.x, dy = r.y - q.y, d = Math.hypot(dx, dy) || .01, e = (d - this.seg) / d;
      if (i === 1) { r.x -= dx * e; r.y -= dy * e; } else { q.x += dx * e / 2; q.y += dy * e / 2; r.x -= dx * e / 2; r.y -= dy * e / 2; }
      if (r.y > fl + 4) r.y = fl + 4;
    }
  }
  draw(w0, w1, c) {
    const p = this.p, n = p.length, L = [], R = [];
    for (let i = 0; i < n; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], d = Math.hypot(b.x - a.x, b.y - a.y) || 1, w = lerp(w0, w1, i / (n - 1)) / 2, nx = -(b.y - a.y) / d * w, ny = (b.x - a.x) / d * w; L.push([p[i].x + nx, p[i].y + ny]); R.unshift([p[i].x - nx, p[i].y - ny]); }
    poly([...L, ...R], c);
  }
}
// A cape: the cloth between several ropes
function sheet(ropes, c, notch = 10) {
  const a = ropes[0].p, z = ropes[ropes.length - 1].p, hem = [];
  ropes.forEach((r, i) => { const e = r.p[r.p.length - 1], m = ropes[i + 1]?.p; hem.push([e.x, e.y]); if (m) { const f = m[m.length - 1]; hem.push([(e.x + f.x) / 2, (e.y + f.y) / 2 - notch]); } });
  poly([...a.map(q => [q.x, q.y]), ...hem, ...z.map(q => [q.x, q.y]).reverse()], c);
}

/* ---------- step sequences: both the player and the bosses run on these ----------
   d duration, p pose, k blend rate, v forward speed, hit [x0,x1,y0,y1], dmg, np unparryable,
   gl warning before the next step ('w' parry it, 'r' avoid it), tr turn to face, fn on start, up jump arc */
function play(e, seq, name) { e.seq = seq; e.si = -1; e.act = name; e.trail.length = 0; e.struck = false; return nextStep(e); }
function nextStep(e) {
  const s = e.seq?.[++e.si];
  if (!s) { e.seq = e.step = e.act = null; return false; }
  e.step = s; e.st = 0; e.done = false; e.lit = false; e.fired = false; e.tok = (e.tok || 0) + 1; e.x0 = e.x; e.y0 = e.y;
  if (e.def) { // a foe's blow is always announced, and the first of a string always leaves time to answer, however fast the foe has become
    const n = e.seq[e.si + 1]; e.warn = s.gl || (n?.hit && !s.hit ? (n.np ? 'r' : 'w') : 0); if (s.hit) e.struck = true; e.pace = e.warn && n?.hit && !e.struck ? Math.min(e.spd || 1, s.d / .34) : 0;
  }
  if (s.snd) sfx(s.snd, s.vol ?? .8, s.rate ?? 1, e.x);
  if (s.fn) s.fn(e);
  return true;
}
function runStep(e, dt) {
  const s = e.step; if (!s) return;
  const v = e.pace || e.spd || 1, w = e.def ? e.warn : s.gl; e.st += dt * v;
  if (w && !e.lit && e.st >= s.d - .34 * Math.max(1, v)) { e.lit = true; e.glint = { t: 0, kind: w }; sfx('tell', w === 'r' ? .55 : .3, w === 'r' ? .8 : 1.5, e.x); }
  if (e.st >= s.d) nextStep(e);
}
function sampleTrail(e) {
  const J = solve(e.rig, e.pose), t = e.trail;
  if (e.step?.hit && !e.step.noTrail) { const k = .35; t.push([...toWorld(e, lerp(J.a.x, J.tx, k), lerp(J.a.y, J.ty, k)), ...toWorld(e, J.tx, J.ty)]); if (t.length > 16) t.shift(); } else if (t.length) t.splice(0, 2);
  const m = e.def?.shed; if (m && e.step?.hit && (e.shedT = (e.shedT || 0) + 1) % 3 === 0) { const [x, y] = toWorld(e, J.tx, J.ty), [k, c, gr] = m; emit(1, { x, y, w: 14, h: 14, v: 150, g: gr, c: c, k, r: e.def.boss ? 8 : 5, r0: 4, l: .95, l0: .5 }); }
}
function drawTrail(e, c) {
  const t = e.trail, n = t.length; if (n < 2) return;
  for (let i = 1; i < n; i++) { const a = t[i - 1], b = t[i], q = i / n; g.globalAlpha = q * q * .8; poly([[lerp(a[2], a[0], q), lerp(a[3], a[1], q)], [a[2], a[3]], [b[2], b[3]], [lerp(b[2], b[0], q), lerp(b[3], b[1], q)]], c); }
  g.lineCap = 'round'; g.strokeStyle = '#fff'; for (let i = Math.max(1, n - 9); i < n; i++) { const q = i / n; g.globalAlpha = q ** 3 * .9; g.lineWidth = (e.def?.boss ? 5 : 3) * q; g.beginPath(); g.moveTo(t[i - 1][2], t[i - 1][3]); g.lineTo(t[i][2], t[i][3]); g.stroke(); } // the edge itself is the brightest part of the sweep
  g.globalAlpha = 1;
}

/* ---------- particles ---------- */
const fx = [];
function emit(n, o) {
  for (let i = 0; i < n && fx.length < 420; i++) {
    const a = o.a !== undefined ? o.a + rnd(-1, 1) * (o.sp ?? .5) : rnd(TAU), v = rnd(o.v0 ?? 60, o.v ?? 260);
    fx.push({ x: o.x + rnd(-1, 1) * (o.w ?? 4), y: o.y + rnd(-1, 1) * (o.h ?? 4), vx: Math.cos(a) * v, vy: Math.sin(a) * v, gr: o.g ?? 900, t: 0, l: rnd(o.l0 ?? .25, o.l ?? .6), r: rnd(o.r0 ?? 1.5, o.r ?? 4), c: o.c || 'bone', k: o.k || 'dot' });
  }
}
const ring = (x, y, r, c = 'bone', l = .35, w = 6) => fx.push({ x, y, r, c, l, t: 0, k: 'ring', w, vx: 0, vy: 0, gr: 0 });
const KICK = { squelch: ['spray', 1.5, 900], step: ['spray', 1.3, 900], snow: ['bone', 1, 260], leaf: ['fire', 1.1, 160], grass: ['dust', .8, 500] }; // what a footfall throws up: colour, how much, how fast it falls
const splash = (x, n = 14, v = 420, y = FLOOR) => { if (!S.arena) { const [c, k, q] = KICK[S.step] || ['dust', 1, 500]; emit(n * .6 * k, { x, y: y - 3, a: -PI / 2, sp: 1.3, v: v * (q > 800 ? .75 : .5), v0: 20, w: 20, g: q, c, l: .6, r: q > 800 ? 3.6 : 5 }); return; } emit(n, { x, y: FLOOR, a: -PI / 2, sp: .9, v, v0: 90, w: 26, c: 'spray', l: .75, r: 5 }); fx.push({ x, y: FLOOR + 2, r: 70 + n * 3, c: 'spray', l: .6, t: 0, k: 'ripple', w: 3, vx: 0, vy: 0, gr: 0 }); };
function tickFx(dt) {
  for (let i = fx.length - 1; i >= 0; i--) { const p = fx[i]; p.t += dt; if (p.t > p.l) { fx.splice(i, 1); continue; } p.vy += p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (S.arena && p.k === 'dot' && p.y > FLOOR + 8 && p.vy > 0) p.t = p.l; }
}
const SHAPES = { // bits that turn as they fall, one unit across
  leaf() { g.moveTo(-1.3, 0); g.quadraticCurveTo(0, -1, 1.3, 0); g.quadraticCurveTo(0, 1, -1.3, 0); }, page() { g.rect(-1, -1.25, 2, 2.5); }, shard() { g.moveTo(-1.1, .5); g.lineTo(.1, -1.3); g.lineTo(1, .8); }, coin() { g.arc(0, 0, 1, 0, TAU); },
  star() { for (let i = 0; i < 8; i++) { const a = i * PI / 4, m = i % 2 ? .38 : 1.4; g.lineTo(Math.cos(a) * m, Math.sin(a) * m); } }, cog() { for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, m = i % 4 < 2 ? 1.2 : .84; g.lineTo(Math.cos(a) * m, Math.sin(a) * m); } }, chip() { g.rect(-1.5, -.45, 3, .9); },
};
function drawFx() {
  for (const p of fx) {
    const q = p.t / p.l, c = PAL[p.c] || PAL.bone;
    if (p.k === 'ring' || p.k === 'ripple') { g.strokeStyle = css(c, 1 - q); g.lineWidth = p.w * (1 - q) + .5; const r = p.r * (1 - (1 - q) ** 3); g.beginPath(); g.ellipse(p.x, p.y, r, p.k === 'ring' ? r : r * .16, 0, 0, TAU); g.stroke(); }
    else if (p.k === 'spark') line(p.x, p.y, p.x - p.vx * .035, p.y - p.vy * .035, p.r * (1 - q), css(c));
    else if (SHAPES[p.k]) { const z = p.r * (1 - q * .55), a = p.x * .03 + p.t * (p.vx > 0 ? 7 : -7); g.save(); g.translate(p.x, p.y); g.rotate(a); g.scale(z, z * (p.k === 'shard' || p.k === 'cog' ? 1 : .45 + .55 * Math.abs(Math.cos(p.t * 9 + p.y)))); g.fillStyle = css(c); g.beginPath(); SHAPES[p.k](); g.closePath(); g.strokeStyle = css(PAL.ink, .85); g.lineWidth = .5; g.stroke(); g.fill(); g.restore(); }
    else { g.fillStyle = css(c); g.beginPath(); g.arc(p.x, p.y, p.r * (1 - q * .7), 0, TAU); g.fill(); }
  }
}

'use strict';
// Reads the hand-written rooms and turns them into walls, ledges, hazards and doors.
// Units in the room files are tiles of 40 px; heights count up from the waterline (0 = y 600).
const T = 40, BODY = 13, TALL = 72;
const hy = h => FLOOR - h * T;
const list = s => (s || '').trim().split(/\s+/).filter(Boolean);
const nums = s => s.split(',').map(Number);
function buildRoom(id) {
  const d = ROOMS[id], W = d.w * T, R = { id, d, w: W, solids: [], planks: [], pits: [], cracks: [], exits: {}, objs: [], reg: REGIONS[d.r] };
  let x = 0, lo = 0, hi = 0; const runs = list(d.g || `${d.w}:0`).map(s => { const [w, h] = s.split(':'); const r = { x, w: +w, pit: h[0] === '~', h: +h.replace('~', '') || 0 }; x += r.w; lo = Math.min(lo, r.h); hi = Math.max(hi, r.h); return r; });
  R.sum = x; R.runs = runs; R.lo = lo; R.top = hy(Math.max(d.t || hi + 14, ...list(d.roof).map(s => +s.split(':')[1] + 3))); R.bot = hy(lo) + 150;
  const S0 = (x, y, w, h, o) => { const s = { x, y, w, h, ...o }; R.solids.push(s); return s; }, deep = R.bot + 900;
  for (const r of runs) { const X = r.x * T, Y = hy(r.h); if (r.pit) { R.pits.push({ x: X, w: r.w * T, y: Y }); S0(X, Y + 60, r.w * T, deep); } else S0(X, Y, r.w * T, deep - Y); }
  for (const s of list(d.b)) { const [a, b, w, h] = nums(s); if (h) S0(a * T, hy(b + h), w * T, h * T, { b: 1 }); }
  for (const s of [...list(d.p), ...list(d.p2)]) { const [a, b, w] = nums(s); R.planks.push({ x: a * T, y: hy(b), w: w * T }); }
  for (const s of list(d.mv)) { const [a, b, w, dx, dh, t] = nums(s); R.planks.push({ x: a * T, y: hy(b), w: w * T, mv: { x: a * T, y: hy(b), dx: dx * T, dy: -dh * T, t } }); } // carriages and lifts
  for (const s of list(d.sp)) { const [a, b, w] = nums(s); R.planks.push({ x: a * T, y: hy(b), w: w * T, sp: 1 }); } // things that throw you
  for (const s of list(d.cr)) { const [a, b, w] = nums(s); R.planks.push({ x: a * T, y: hy(b), w: w * T, cr: 1, n: 0 }); } // ledges that will not wait for you
  R.ups = list(d.up).map(s => { const [a, b, w, h] = nums(s); return { x: a * T, y: hy(b + h), w: w * T, h: h * T }; }); // rising air
  for (const s of list(d.k)) { const [a, b, w, h] = nums(s); R.cracks.push(S0(a * T, hy(b + h), w * T, h * T, { crack: `${id}:${a},${b}` })); }
  const open = { L: [], R: [] };
  for (const [, k, side, at, to, ek, need] of (d.x || '').matchAll(/(\w+) ([LRD])([\d.,-]+) (\w+)\.(\w+)(?: !(\w+))?/g)) { const [a, b] = nums(at), o = { k, side, to, ek, need }; if (side === 'D') { o.x = a * T + 20; o.y = hy(b); R.objs.push({ k: 'arch', x: o.x, y: o.y, e: o, v: [] }); } else { o.y = hy(a); o.x = side === 'L' ? 34 : W - 34; open[side].push(a); } R.exits[k] = o; }
  for (const side of 'LR') { // walls at both ends, open where there is an exit
    const X = side === 'L' ? -320 : W, L = open[side].sort((a, b) => a - b); let y = deep;
    for (const h of L) { S0(X, hy(h), 320, y - hy(h)); y = hy(h + 4); }
    S0(X, R.top - 700, 320, y - R.top + 700);
  }
  for (const k in R.exits) { const e = R.exits[k]; if (e.side === 'D' || d.arena) continue; const L = e.side === 'L', x = L ? 0 : W - 3 * T; if (![...R.solids, ...R.planks].some(s => Math.abs(s.y - e.y) < 2 && s.x <= (L ? 60 : W - 60) && s.x + s.w >= (L ? 60 : W - 60) && !s.crack)) R.planks.push({ x, y: e.y, w: 3 * T }); } // a sill under any doorway in the air
  if (d.roof) for (const s of list(d.roof)) { const [w, h, at] = s.split(':').map(Number); S0(at * T, R.top - 700, w * T, hy(h) - R.top + 700, { roof: 1 }); }
  for (const s of list(d.v)) { const [a, b, w, h] = nums(s); S0(a * T, hy(b + h), w * T, h * T, { veil: 1 }); }
  const groundAt = a => { const r = runs.find(q => a >= q.x && a < q.x + q.w) || runs[runs.length - 1]; return r.h; };
  const place = s => { const [, head, el, a, b] = s.match(/^([\w:]+?)(\*?)@([\d.]+)(?:,(-?[\d.]+))?$/) || (() => { throw Error(id + ': cannot read "' + s + '"'); })(); return { head: head.split(':'), el: !!el, a: +a, x: +a * T + 20, y: hy(b === undefined ? groundAt(+a) : +b) }; };
  R.foes = list(d.e).map((s, i) => { const q = place(s); return { id: q.head[0], x: q.x, y: q.y, elite: q.el, key: id + ':' + i }; });
  for (const s of list(d.o)) { const q = place(s), k = q.head[0], v = q.head.slice(1); if (k === 'bench') continue; if (k === 'cat') R.objs.push({ k: 'item', x: q.x, y: q.y, v: ['cat'], f: 'cat:' + id }); else R.objs.push({ k: k === 'bell' ? 'statue' : k, x: q.x, y: q.y, v, f: k === 'item' ? `it:${id}:${q.a}` : '' }); }
  const HANGS = new Set(['washing', 'webs', 'chandelier', 'spot', 'curtain', 'chain', 'cage', 'hang', 'vine', 'festoon', 'net', 'banner']); for (const o of R.objs) if (HANGS.has(o.k)) { let low = -1e9; for (const s of R.solids) if (s.roof && o.x > s.x && o.x < s.x + s.w) low = Math.max(low, s.y + s.h); o.up = 1; if (o.y < low + 4) o.y = low + 4; } // nothing hangs from inside a ceiling
  if (id === 'warren2') for (const p of R.planks.slice(0, 3)) { p.flag = 'sluice'; p.y0 = p.y; } // rafts on the sluice
  return R;
}
const live = s => !(s.crack && gone(s.crack)) && !(s.gate && gone(s.gate)) && !(s.veil && pw('lung'));
const gone = f => S.run === 'story' && !!SV.fl[f];
function surface(R, x, y) { // the flat stretch of ground under a point
  let best = null; for (const s of R.solids) if (live(s) && x >= s.x && x < s.x + s.w && s.y >= y - 24 && (!best || s.y < best.y)) best = s;
  for (const s of R.planks) if (x >= s.x && x < s.x + s.w && s.y >= y - 24 && !s.mv && !s.cr && !s.sp && (!best || s.y < best.y)) best = s;
  if (!best) return null; let a = best.x, b = best.x + best.w, go = true;
  while (go) { go = false; for (const s of [...R.solids, ...R.planks]) if (Math.abs(s.y - best.y) < 2) { if (s.x < a && s.x + s.w >= a - 1) { a = s.x; go = true; } if (s.x + s.w > b && s.x <= b + 1) { b = s.x + s.w; go = true; } } }
  for (const s of R.solids) if (live(s) && s.y < best.y - 6 && s.y + s.h > best.y - 50) { if (s.x >= x) b = Math.min(b, s.x); else if (s.x + s.w <= x) a = Math.max(a, s.x + s.w); }
  return { y: best.y, a: Math.max(0, a), b: Math.min(R.w, b) };
}
const inUp = (R, e) => R.ups.some(u => e.x > u.x && e.x < u.x + u.w && e.y > u.y && e.y - 60 < u.y + u.h);
const moverAt = (m, t) => { const c = (t / m.t) % 1, u = c < .1 ? 0 : c < .5 ? (c - .1) / .4 : c < .6 ? 1 : 1 - (c - .6) / .4, q = u * u * (3 - 2 * u); return [m.x + m.dx * q, m.y + m.dy * q]; };
function tickRoom(dt) { // the parts of a room that move
  const R = S.room, p = S.p; if (!R?.planks) return;
  if (window.__still) return;
  for (const s of R.planks) {
    if (s.mv) { const [x, y] = moverAt(s.mv, S.time + s.mv.x * .01), on = p && p.ground && p.floor === s; if (on) { p.x += x - s.x; p.y = y; } s.x = x; s.y = y; }
    else if (s.cr) { if (s.off > 0) { s.off -= dt; if (s.off <= 0) s.n = 0; } else if (p.ground && p.floor === s) { if (!s.n) sfx('crumble', .4, 1, s.x); s.n += dt; if (Math.random() < .4) emit(1, { x: s.x + rnd(s.w), y: s.y + 10, v: 40, c: 'dust' }); if (s.n > .7) { s.off = 2.8; sfx('crumble', .8, .8, s.x); emit(16, { x: s.x + s.w / 2, y: s.y + 8, w: s.w / 2, v: 120, c: 'ink', r: 7, l: .8 }); } } else if (s.n) s.n = Math.max(.01, s.n - dt * .5); }
    if (s.pop > 0) s.pop -= dt * 3;
  }
}
const inSolid = (x, y) => !S.arena && S.room.solids.some(s => x > s.x && x < s.x + s.w && y > s.y && y < s.y + s.h && live(s));
function moveBody(e, dx, dy) { // walls, then floors and ceilings
  const R = S.room; e.wall = 0;
  if (S.arena) { e.x = clamp(e.x + dx, 40, ARENA - 40); e.y += dy; e.ground = e.y >= FLOOR; if (e.ground) e.y = FLOOR; return; }
  e.x += dx;
  for (const s of R.solids) if (e.y > s.y + 3 && e.y - TALL < s.y + s.h && e.x + BODY > s.x && e.x - BODY < s.x + s.w && live(s)) { if (e.x < s.x + s.w / 2) { e.x = s.x - BODY; e.wall = 1; } else { e.x = s.x + s.w + BODY; e.wall = -1; } }
  const y0 = e.y; e.y += dy; e.ground = false; e.floor = null;
  if (dy >= 0) {
    for (const s of R.solids) if (e.x + BODY - 2 > s.x && e.x - BODY + 2 < s.x + s.w && y0 <= s.y + 4 && e.y >= s.y && live(s)) { e.y = s.y; e.ground = true; e.floor = s; }
    if (!(e.drop > 0)) for (const s of R.planks) if (!(s.off > 0) && e.x + BODY - 3 > s.x && e.x - BODY + 3 < s.x + s.w && y0 <= s.y + 3 && e.y >= s.y) { e.y = s.y; e.ground = true; e.floor = s; e.plank = true; }
  } else for (const s of R.solids) if (e.x + BODY - 2 > s.x && e.x - BODY + 2 < s.x + s.w && e.y - TALL < s.y + s.h && y0 - TALL >= s.y + s.h - 4 && live(s)) { e.y = s.y + s.h + TALL; e.bump = true; }
}

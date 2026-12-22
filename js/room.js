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
  if (id === 'warren2') for (const p of R.planks.slice(0, 3)) { p.flag = 'sluice'; p.y0 = p.y; } // rafts on the sluice
  return R;
}
const live = s => !(s.crack && gone(s.crack)) && !(s.gate && gone(s.gate)) && !(s.veil && pw('lung'));
const gone = f => S.run === 'story' && !!SV.fl[f];
function surface(R, x, y) { // the flat stretch of ground under a point
  let best = null; for (const s of R.solids) if (live(s) && x >= s.x && x < s.x + s.w && s.y >= y - 24 && (!best || s.y < best.y)) best = s;
  for (const s of R.planks) if (x >= s.x && x < s.x + s.w && s.y >= y - 24 && (!best || s.y < best.y)) best = s;
  if (!best) return null; let a = best.x, b = best.x + best.w, go = true;
  while (go) { go = false; for (const s of [...R.solids, ...R.planks]) if (Math.abs(s.y - best.y) < 2) { if (s.x < a && s.x + s.w >= a - 1) { a = s.x; go = true; } if (s.x + s.w > b && s.x <= b + 1) { b = s.x + s.w; go = true; } } }
  for (const s of R.solids) if (live(s) && s.y < best.y - 6 && s.y + s.h > best.y - 50) { if (s.x >= x) b = Math.min(b, s.x); else if (s.x + s.w <= x) a = Math.max(a, s.x + s.w); }
  return { y: best.y, a: Math.max(0, a), b: Math.min(R.w, b) };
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
    if (!(e.drop > 0)) for (const s of R.planks) if (e.x + BODY - 3 > s.x && e.x - BODY + 3 < s.x + s.w && y0 <= s.y + 3 && e.y >= s.y) { e.y = s.y; e.ground = true; e.floor = s; e.plank = true; }
  } else for (const s of R.solids) if (e.x + BODY - 2 > s.x && e.x - BODY + 2 < s.x + s.w && e.y - TALL < s.y + s.h && y0 - TALL >= s.y + s.h - 4 && live(s)) { e.y = s.y + s.h + TALL; e.bump = true; }
}

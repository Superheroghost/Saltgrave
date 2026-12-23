'use strict';
// Damage both ways, status effects, projectiles, and the state machine shared by every foe and boss.
const DIFF = { calm: { name: 'Neap tide', note: 'Gentler: 45% less damage taken', d: .55, s: .94 }, true: { name: 'Low tide', note: 'The intended fight', d: 1, s: 1 }, storm: { name: 'Storm surge', note: 'Faster, crueller: 40% more damage', d: 1.4, s: 1.12 } };
const shake = n => { cam.shake = Math.max(cam.shake, (S.calmFx ? n * .25 : n) * (SET.shake ?? 1)); };
const stop = t => { S.stop = Math.max(S.stop, t); };
const gain = n => { S.p.art = Math.min(100, S.p.art + n * stat('artGain')); };

function tryHit(p, s) { // the player's blade against foes, breakable walls and scenery
  if (S.mode !== 'fight' && S.mode !== 'play') return;
  const R = wep().reach, [a, f, lo, hi] = s.hit, x0 = Math.min(p.x + p.face * a, p.x + p.face * f * R), x1 = Math.max(p.x + p.face * a, p.x + p.face * f * R);
  for (const b of S.foes) {
    if (b.state === 'dead' || b.alpha < .3 || b.tokHit === p.tok || x1 < b.x - b.bw || x0 > b.x + b.bw || p.y - lo < b.y - b.rig.H * .95 || p.y - hi > b.y) continue;
    b.tokHit = p.tok; let d = s.raw ? s.raw() : s.dmg * power(); if (!s.raw) { if (s.fin) d *= stat('fin'); if (s.hv) d *= stat('heavy'); if (p.state === 'heavy') d *= 1 + p.charge * .7; if (p.state === 'air' || p.state === 'plunge') d *= stat('air') * airK(); if ((b.x - p.x) * b.face > 0 && b.state !== 'stag') d *= stat('back'); }
    const poi = s.poi * stat('poi') * (wep().poi || 1) * (s.hv ? stat('heavy') : 1) * (p.state === 'heavy' ? 1 + p.charge * .6 : 1);
    if (b.def.guard && guards(b, p, s)) continue;
    p.streak = (p.streak || 0) + 1; hurtFoe(b, d, poi, clamp(p.x + p.face * R * .68, b.x - b.bw, b.x + b.bw), p.y - 58, s.hv || s.fin); if (wep().on) afflict(b, wep().on); hook2(b); hook('hit', b);
  }
  if (!S.arena) { if (s.hv || s.fin || p.state === 'heavy') for (const c of S.room.cracks) if (pw('weight') && live(c) && c.h >= c.w && x1 > c.x && x0 < c.x + c.w && p.y - hi < c.y + c.h && p.y - lo > c.y) breakWall(c); for (const o of S.room.objs) if (BRITTLE[o.k] && !o.gone && o.x > x0 - BRITTLE[o.k].w && o.x < x1 + BRITTLE[o.k].w && Math.abs(o.y - p.y) < 90) { o.gone = 1; S.slain.add(`${S.room.id}:o${S.room.objs.indexOf(o)}`); const q = BRITTLE[o.k]; // stays broken until you rest, as foes stay dead
 sfx(q.snd, q.vol, q.rate * rnd(.92, 1.1), o.x); emit(9, { x: o.x, y: o.y - 16, v: 240, c: 'ink' }); shatter(o, Math.sign(o.x - p.x) || p.face); getSalt((o.k === 'pot' ? 3 : 2) + S.tier * (o.k === 'pot' ? 2 : 1)); } }
}
const airK = () => { const L = MOVES[wep().f].light.flat().filter(s => s.dmg); return clamp(L.reduce((a, s) => a + s.dmg, 0) / L.length / 13, .8, 1.9); }; // heavier weapons fall harder
const hook2 = b => { for (const c of owned()) if (CHARMS[c].on) afflict(b, CHARMS[c].on); };
function guards(b, p, s) { // shield-bearers turn blows from the front unless they are committed
  if ((b.def.boss && b.phase > 1) || (b.state !== 'wait' && b.state !== 'patrol') || (p.x - b.x) * b.face < 0) return false;
  b.poise -= s.poi * (s.hv ? 2.4 : .8); b.poiseT = 3; sfx('hit_metal', .7, 1.2, b.x); emit(8, { x: b.x + b.face * b.bw, y: b.y - 60, v: 360, c: 'bone', k: 'spark' }); stop(.05); if (b.poise <= 0) stagger(b); return true;
}
function afflict(b, o) {
  if (b.state === 'dead') return; const m = stat('status') * (b.def.boss ? .6 : 1);
  if (o.bleed && !b.def.bloodless) { b.bleed = (b.bleed || 0) + o.bleed * m; if (b.bleed >= 100) { b.bleed = 0; const d = Math.min(b.maxHp * .14, 30 + 60 * power()); emit(30, { x: b.x, y: b.y - b.rig.H * .5, v: 460, c: 'blood', r: 6, l: .8 }); sfx('hurt', .8, .7, b.x); hurtFoe(b, d, 12, b.x, b.y - b.rig.H * .5, true); } }
  if (o.burn) b.burn = Math.min(10, (b.burn || 0) + o.burn * m); if (o.frost) { b.frost = Math.min(200, (b.frost || 0) + o.frost * m); if (b.frost >= 60 && !(b.cold > 0)) { b.cold = 4.5; b.frost = 0; sfx('break', .4, 1.6, b.x); emit(20, { x: b.x, y: b.y - b.rig.H * .5, v: 300, c: 'bone' }); } }
}
function hurtFoe(b, d, poi, x, y, big) {
  const p = S.p; if (b.state === 'dead' || b.state === 'phase' || b.state === 'intro') return;
  if (b.state === 'stag') d *= 1.2; if (b.def.armour && b.state !== 'stag' && b.state !== 'crit') d *= b.def.armour;
  d = Math.max(1, Math.round(d)); b.hp -= d; b.tally = (b.tallyT > 0 ? b.tally : 0) + d; b.tallyT = 1.6; b.flash = 1; b.aggro = true; b.seen = 6; gain(Math.min(9, d * .42 / (S.pf || 1)));
  stop(big ? .085 : .045); shake(big ? 6 : 2.5); struck(b, big, x);
  emit(big ? 18 : 9, { x, y, a: p.face > 0 ? -.4 : PI + .4, sp: .8, v: big ? 620 : 420, c: 'acc', k: 'spark', g: 500, r: 5 }); emit(5, { x, y, a: p.face > 0 ? -.6 : PI + .6, sp: .7, v: 260, c: 'ink', r: 6 }); { const q = CHIPS[b.def.stuff || (b.metal ? 'metal' : '')]; if (q) emit(big ? 9 : 5, { x: x - p.face * 6, y: y - 14, a: -PI / 2 - p.face * .35, sp: 1, v: big ? 620 : 480, v0: 240, k: q[0], c: q[1], g: 1250, r: b.def.boss ? 9 : 6.5, r0: 4.5, l: .95, l0: .6 }); }
  if (b.def.boss && b.phase === 1 && b.hp <= (b.second ? 0 : b.maxHp / 2)) return phaseTwo(b);
  if (b.hp <= 0) return b.def.boss ? killBoss(b) : killFoe(b);
  if (b.state !== 'stag' && b.state !== 'crit') { b.poise -= poi; b.poiseT = 3.5; if (b.poise <= 0) stagger(b); else if (b.def.light && b.state !== 'act') { b.vk = p.face * 160; b.wait = Math.max(b.wait, .25); } }
}
function stagger(b) {
  b.state = 'stag'; b.stagT = b.def.boss ? 3.1 : 1.7; b.seq = b.step = null; b.trail.length = 0; b.poise = 0; b.glint = null; b.alpha = 1; S.shots = S.shots.filter(s => s.kind !== 'beam' || s.own !== b);
  sfx('break', b.def.boss ? .8 : .4, .75); if (b.def.boss) cry(b, .6, 1.2); stop(.1); shake(b.def.boss ? 9 : 4); ring(b.x, b.y - b.rig.H * .5, b.def.boss ? 220 : 110, 'acc', .5, 9); emit(b.def.boss ? 26 : 10, { x: b.x, y: b.y - b.rig.H * .5, v: 520, c: 'bone', k: 'spark', r: 5 });
}
function critLand(p) {
  const b = p.victim; if (!b || b.state !== 'crit') return; b.state = 'wait'; b.wait = 1.15; b.poise = b.def.poise; const x = b.x - p.face * b.bw * .4; hook('crit');
  hurtFoe(b, (b.def.boss ? 92 : 60) * power() * stat('crit'), 0, x, p.y - 60, true); stop(.2); shake(12); S.slow = .35; ring(x, p.y - 60, 170, 'acc', .5, 10); sfx('slam', .9);
}
function killFoe(b) {
  b.hp = 0; b.state = 'dead'; b.deadT = 0; b.seq = b.step = null; b.trail.length = 0; b.glint = null; hook('kill', b); S.kills++; b.def.die?.(b);
  emit(22, { x: b.x, y: b.y - b.rig.H * .45, w: b.bw, h: b.rig.H * .3, v: 320, c: 'ink', r: 7, l: .8 }); felled(b);
  if (S.run === 'story') { S.slain.add(b.key); SV.beast[b.id] = (SV.beast[b.id] || 0) + 1; const n = Math.round(b.def.salt * S.saltK * (b.elite ? 4 : 1)); for (let i = 0; i < Math.min(14, 4 + n / 12); i++) S.motes.push({ x: b.x, y: b.y - 40, vx: rnd(-260, 260), vy: rnd(-420, -120), t: 0, n: 0 }); getSalt(n, true); if (b.elite) { const k = 'elite:' + b.key; if (!SV.fl[k]) { SV.fl[k] = 1; getOre(1); } } if (b.drop && !SV.fl[b.key]) { SV.fl[b.key] = 1; give(...b.drop); } else if (Math.random() < .05) give(pick(['knife', 'oil', 'bread']), 1, true); checkFeats(); }
}
function hitPlayer(d, np, sx, heavy, shot, src) {
  const p = S.p, B = src; if (S.mode !== 'fight' && S.mode !== 'play') return null;
  if (invulnerable(p)) { if ((p.step?.roll || p.step?.dash) && !p.dodged) { p.dodged = true; gain(7); hook('dodge'); emit(6, { x: p.x, y: p.y - 40, v: 160, c: 'bone', k: 'spark' }); } return 'dodge'; }
  if (p.step?.parry && !np && (sx - p.x) * p.face > -30) {
    const x = p.x + p.face * 34, y = p.y - 62; sfx('parry', .85, 1, x); if (!shot) sfx('clash', .35, 1.1, x); stop(.1); shake(5); ring(x, y, 90, 'bone', .3, 7); emit(18, { x, y, v: 620, c: 'bone', k: 'spark', r: 4, g: 700 });
    gain(15); p.seq = p.step = null; p.state = 'free'; p.inv = .22; S.parries++; SV.parries++; p.sta = Math.min(p.maxSta, p.sta + 12); hook('parry', shot ? null : B);
    if (!shot && B?.state === 'act') { B.poise -= 27 * (wep().parry || 1) * (B.def.boss ? 1 : 1.6); B.poiseT = 3.5; if (B.poise <= 0) stagger(B); else if (!B.seq.slice(B.si + 1).some(s => s.hit)) play(B, [{ d: .62, p: { ...B.def.stag, ln: -.3 }, k: 22, v: -110 }], 'recoil'); }
    return 'parry';
  }
  if (S.mods?.onehit) d = 1e6;
  d = Math.max(1, Math.round(d * DIFF[S.diff].d * stat('taken') * (S.dmgIn || 1) * (p.bark > 0 ? .8 : 1) * (p.shell > 0 ? .3 : 1) * (Math.abs(p.vx) < 8 && has('shade') ? .75 : 1) * (B?.phase === 2 ? 1.08 : 1))); p.hp -= d; S.hitsTaken++; p.streak = 0;
  if (p.hp <= 0 && p.coin) { p.hp = 1; p.coin = false; toast('The Drowned Coin breaks'); sfx('break', .7, 1.4); }
  p.inv = .85; p.face = Math.sign(sx - p.x) || p.face; p.vx = -p.face * (heavy ? 520 : 300); p.trail.length = 0; if (!p.ground) p.vy = -160;
  sfx('hurt', 1, 1, p.x); stop(.09); shake(heavy ? 13 : 8); S.red = 1; emit(16, { x: p.x, y: p.y - 55, a: p.face > 0 ? PI : 0, sp: 1, v: 420, c: 'cloth', r: 5 });
  if (p.hp <= 0) { p.hp = 0; p.state = 'dead'; p.seq = p.step = null; playerDied(B?.def.name); } else { act(p, heavy ? 'floor' : 'hurt', heavy ? PL.floor : PL.hurt); hook('hurt', d); if (heavy) p.inv = 1.15; p.state = 'hurt'; }
  return 'hit';
}

/* ---------- projectiles and hazards; fy is the ground they live on ---------- */
const shot = o => { S.shots.push({ t: 0, l: 2.4, dmg: 16, vx: 0, vy: 0, r: 20, fy: FLOOR, ...o }); };
const shock = (x, dir, v = 520, dmg = 17, fy = FLOOR, l = 1.7) => shot({ kind: 'shock', x, y: fy, fy, vx: dir * v, h: 48, r: 24, dmg, np: 1, l });
const pillar = (x, wait, kind = 'bell', w = 46, dmg = 22, fy = FLOOR) => shot({ kind, x: S.arena ? clamp(x, 50, ARENA - 50) : x, y: fy, fy, wait, w, dmg, np: 1, l: wait + .5 });
const TRAVEL = new Set(['shock', 'wall', 'tide']), FLY = new Set(['feather', 'crescent', 'rock', 'orb', 'pot', 'spit']);
function mineHits(s, dt) {
  for (const b of S.foes) {
    if (b.state === 'dead' || b.alpha < .3 || s.hits?.has(b)) continue; const H = b.rig.H; let ok = false;
    if (s.kind === 'tide') ok = Math.abs(s.x - b.x) < b.bw + s.r && b.y > s.fy - s.h && b.y - H < s.fy;
    else if (s.wait !== undefined) ok = s.t > s.wait && s.t < s.wait + .18 && Math.abs(s.x - b.x) < b.bw + s.w && Math.abs(b.y - s.fy) < 260;
    else if (s.kind === 'ray') { ok = (b.x - s.x) * s.face > -20 && b.y > s.y - 20 && b.y - H < s.y + 20; if (ok && (s.tick = (s.tick || 0) - dt) > 0) continue; if (ok) { s.tick = .11; hurtFoe(b, s.dmg, s.poi, b.x - s.face * b.bw, s.y); continue; } }
    else ok = Math.abs(s.x - b.x) < b.bw + s.r && s.y > b.y - H - s.r && s.y < b.y + s.r;
    if (!ok) continue; (s.hits ??= new Set()).add(b); if (s.kind === 'pot') return true; hurtFoe(b, s.dmg, s.poi ?? 24, s.x, Math.min(s.y, b.y - H * .4), s.dmg > 30); if (s.kind === 'feather' || (s.kind === 'orb' && !s.still)) return true;
  } return false;
}
function tickShots(dt) {
  const p = S.p;
  for (let i = S.shots.length - 1; i >= 0; i--) {
    const s = S.shots[i]; if (!s) continue; s.t += dt; if (s.t < 0) continue; s.x += s.vx * dt || 0; s.y += s.vy * dt || 0; let dead = s.t > s.l, res = null; const fy = s.fy ??= FLOOR, B = s.own || S.boss;
    if (s.kind === 'rock' || s.kind === 'spit' || s.kind === 'pot') { s.vy += 1100 * dt; if (s.y > fy - 8 || inSolid(s.x, s.y)) { dead = true; splash(s.x, 16, 480, s.y); if (s.kind === 'pot') { sfx('break', .4); near2(s.x, s.y, 110).forEach(b => { hurtFoe(b, s.dmg, s.poi, b.x, b.y - 40, true); afflict(b, { burn: 4 }); }); emit(30, { x: s.x, y: s.y, v: 420, c: 'fire', g: -200, r: 7 }); } else { sfx('splash', .4, 1.2, s.x); if (s.kind === 'rock') shake(3); if (Math.hypot(p.x - s.x, p.y - s.y) < 62) hitPlayer(s.dmg, 1, s.x, false, true, B); if (s.fire) shot({ kind: 'fire', x: s.x, y: s.y, fy: s.y, w: 44, dmg: 10, l: 3, np: 1 }); } } }
    if (TRAVEL.has(s.kind) && !S.arena && (inSolid(s.x, fy - 20) || !inSolid(s.x, fy + 10))) dead = true;
    if (!dead && FLY.has(s.kind) && !s.still && s.kind !== 'orb' && inSolid(s.x, s.y)) { dead = true; emit(5, { x: s.x, y: s.y, v: 160, c: 'dust' }); }
    if (s.kind === 'orb' && !s.still) { const q = s.mine ? foe(700) : p, tx = q ? q.x : s.x, ty = q ? q.y - (s.mine ? q.rig.H * .5 : 45) : s.y, a = Math.atan2(ty - s.y, tx - s.x), v = s.v || (s.mine ? 460 : 230); s.vx += (Math.cos(a) * v - s.vx) * dt * (s.turn || 2.6); s.vy += (Math.sin(a) * v - s.vy) * dt * (s.turn || 2.6); }
    if (s.track && s.t < s.wait - .38) s.x += clamp(p.x - s.x, -s.track * dt, s.track * dt);
    if (s.wait !== undefined) { if (s.home && s.t < s.wait * .8) { const q = foe(800); if (q) { s.x = q.x; s.fy = q.y; } } if (s.t > s.wait && !s.hot) { s.hot = 1; shake(5); splash(s.x, 14, 560, fy); sfx(s.kind === 'bell' ? 'bell' : 'splash', s.kind === 'bell' ? .22 : .4, s.kind === 'bell' ? rnd(.5, .7) : .9, s.x); sfx('slam', .4, 1.2, s.x); } }
    if (s.mine) { if (s.kind === 'tide' && Math.random() < .5) emit(1, { x: s.x, y: fy - rnd(90), a: -PI / 2, v: 200, c: 'spray' }); if (!dead && mineHits(s, dt)) { if (s.kind === 'pot') { s.fy = s.y; continue; } dead = true; } }
    else if (s.kind === 'shock' || s.kind === 'wall') { if (!s.done && s.t > .27 && Math.abs(p.x - s.x) < s.r + 10 && p.y > fy - s.h && p.y < fy + 30) res = hitPlayer(s.dmg, 1, s.x - Math.sign(s.vx) * 40, s.kind === 'wall', true, B); if (Math.random() < .4) emit(1, { x: s.x, y: fy - rnd(s.h), a: -PI / 2, v: 160, c: 'spray' }); }
    else if (s.kind === 'fire') { if (Math.random() < .5) emit(1, { x: s.x + rnd(-s.w, s.w), y: fy, a: -PI / 2, v: 150, g: -200, c: 'fire', r: 6 }); if (s.t > .4 && Math.abs(p.x - s.x) < s.w && Math.abs(p.y - fy) < 26) hitPlayer(s.dmg, 1, s.x, false, true, B); }
    else if (FLY.has(s.kind)) { if (!s.done && (s.kind !== 'orb' || s.t > .27) && Math.hypot(p.x - s.x, (p.y - 45 - s.y) * .8) < s.r + 20) res = hitPlayer(s.dmg, s.np, s.x - Math.sign(s.vx) * 40, false, true, B); if ((s.kind === 'feather' || s.kind === 'orb') && s.y > fy) { dead = true; splash(s.x, 4, 180, fy); } }
    else if (s.kind === 'disc') { const lo = S.arena ? 40 : s.a ?? s.x - 400, hi = S.arena ? ARENA - 40 : s.b ?? s.x + 400; if (s.x < lo || s.x > hi) { s.x = clamp(s.x, lo, hi); if ((s.n = (s.n ?? 1) - 1) < 0) dead = true; s.vx *= -1; s.done = false; sfx('metal', .5, 1, s.x); shake(3); } if (s.hop) { s.vy = (s.vy || 0) + 1700 * dt; if (s.y >= fy - s.r) { s.y = fy - s.r; s.vy = -s.hop; sfx('metal', .25, 1.3, s.x); } } else s.y = fy - s.r; if (Math.random() < .5) emit(1, { x: s.x, y: s.y + s.r, a: -PI / 2, v: 200, c: 'fire', k: 'spark' }); if (!s.done && Math.hypot(p.x - s.x, p.y - 34 - s.y) < s.r + 16) res = hitPlayer(s.dmg, 1, s.x - Math.sign(s.vx) * 40, false, true, B); }
    else if (s.kind === 'thread') { if (s.t > s.wait0 && !s.hot) { s.hot = 1; sfx('snip', .5, .8, p.x); shake(3); } if (s.hot && s.t < s.wait0 + .14 && !s.done && s.y < p.y + 2 && s.y > p.y - 66) res = hitPlayer(s.dmg, 1, p.x - p.face * 30, false, true, B); }
    else if (s.wait !== undefined) { if (s.t > s.wait && s.t < s.wait + .16 && Math.abs(p.x - s.x) < s.w + 6 && p.y > fy - 330 && p.y < fy + 30 && !s.done) res = hitPlayer(s.dmg, 1, s.x, true, true, B); }
    else if (s.kind === 'beam') {
      if (!B || B.state === 'dead') { dead = true; } else { const q = clamp((s.t - s.wait0) / (s.l - s.wait0), 0, 1); s.a = lerp(s.a0, s.a1, s.back ? 1 - Math.abs(1 - q * 2) : q); s.x = B.x + B.lamp[0]; s.y = B.lamp[1];
        s.live = s.t > s.wait0; if (s.live) { const dx = Math.cos(s.a), dy = Math.sin(s.a), px = p.x - s.x, py = p.y - 42 - s.y; const along = px * dx + py * dy, off = Math.abs(px * dy - py * dx); if (along > 0 && off < 30) hitPlayer(s.dmg, 1, s.x, false, true, B); const fxx = s.x + dx / dy * (fy - s.y); if (dy > .03 && Math.random() < .5) emit(2, { x: fxx, y: fy, a: -PI / 2, v: 260, c: 'spray' }); } }
    }
    if (res === 'parry' && (s.kind === 'feather' || s.kind === 'crescent' || s.kind === 'orb')) { const q = B || foe(); s.mine = 1; s.kind = s.kind === 'orb' ? 'feather' : s.kind; const a = q ? Math.atan2(q.y - q.rig.H * .5 - s.y, q.x - s.x) : 0; s.vx = Math.cos(a) * 900; s.vy = s.kind === 'crescent' ? 0 : Math.sin(a) * 900; s.dmg = 26 * power(); s.t = 0; s.l = 1.4; s.done = false; s.r = 26; s.fy = fy + 200; } else if (res) { s.done = true; if (s.kind === 'feather' || s.kind === 'orb') dead = true; }
    if (s.x < -300 || s.x > ARENA + 300) dead = true;
    const at = dead ? S.shots.indexOf(s) : -1; if (at >= 0) S.shots.splice(at, 1); // a phase change can empty the list mid-loop
  }
}
const near2 = (x, y, r) => S.foes.filter(b => b.state !== 'dead' && Math.abs(b.x - x) < r + b.bw && Math.abs(b.y - y) < r + 60);
function drawShots() {
  const I = css(PAL.ink), A = css(PAL.acc), B = css(PAL.bone), t = S.time;
  for (const s of S.shots) {
    if (s.t < 0) continue; const FLOOR = s.fy ?? 600; if (drawArm(s, FLOOR)) continue;
    if (s.kind === 'shock' || s.kind === 'tide' || s.kind === 'wall') {
      const d = Math.sign(s.vx), h = s.h * (s.kind === 'shock' ? .95 + .15 * Math.sin(t * 30) : 1) * Math.min(1, s.kind === 'tide' ? s.t * 8 : .25 + s.t * 2.8, (s.l - s.t) * 6), w = s.kind === 'shock' ? 34 : s.kind === 'wall' ? 70 : 90;
      for (const [k, c] of [[1, s.mine ? A : css(PAL.spray)], [.68, s.mine ? B : I]]) { g.fillStyle = c; g.beginPath(); g.moveTo(s.x - d * w * 1.5, FLOOR + 3); g.quadraticCurveTo(s.x - d * w * .2, FLOOR - h * .3 * k, s.x + d * w * .1, FLOOR - h * k); g.quadraticCurveTo(s.x + d * w * .75, FLOOR - h * .95 * k, s.x + d * w * .62, FLOOR - h * .55 * k); g.quadraticCurveTo(s.x + d * w * .2, FLOOR - h * .5 * k, s.x + d * w * .55, FLOOR + 3); g.fill(); }
    } else if (s.kind === 'feather') { const a = Math.atan2(s.vy, s.vx); g.save(); g.translate(s.x, s.y); g.rotate(a); poly([[26, 0], [4, -6], [-26, -3], [-20, 0], [-26, 3], [4, 6]], s.mine ? A : I); line(-24, 0, 22, 0, 1.4, s.mine ? B : A); g.restore(); }
    else if (s.kind === 'crescent') { const d = Math.sign(s.vx); for (const [k, c] of [[1, A], [.7, B]]) { g.fillStyle = c; g.beginPath(); g.moveTo(s.x - d * 26, s.y - 62 * k); g.quadraticCurveTo(s.x + d * 54 * k, s.y, s.x - d * 26, s.y + 62 * k); g.quadraticCurveTo(s.x + d * 8, s.y, s.x - d * 26, s.y - 62 * k); g.fill(); } }
    else if (s.kind === 'orb') { const c = s.mine ? A : B; g.fillStyle = css(PAL.acc, .28); g.beginPath(); g.arc(s.x, s.y, s.r * 1.5 + 3 * Math.sin(t * 9), 0, TAU); g.fill(); g.fillStyle = s.mine ? A : I; g.beginPath(); g.arc(s.x, s.y, s.r * .8, 0, TAU); g.fill(); g.fillStyle = s.mine ? B : A; g.beginPath(); g.arc(s.x, s.y, s.r * .42, 0, TAU); g.fill(); }
    else if (s.kind === 'spit' || s.kind === 'pot') { g.fillStyle = s.kind === 'pot' ? css(PAL.fire) : I; g.beginPath(); g.arc(s.x, s.y, 13, 0, TAU); g.fill(); g.fillStyle = A; g.beginPath(); g.arc(s.x - 3, s.y - 3, 5, 0, TAU); g.fill(); }
    else if (s.kind === 'fire') { for (let i = -2; i < 3; i++) { const h = (22 + 12 * Math.sin(t * 11 + i * 2)) * (s.t < .4 ? .3 : Math.min(1, .3 + (s.t - .4) * 6, (s.l - s.t) * 3)); g.fillStyle = css(i % 2 ? PAL.fire : PAL.acc); g.beginPath(); g.moveTo(s.x + i * s.w * .38 - 11, FLOOR + 2); g.quadraticCurveTo(s.x + i * s.w * .38 - 8, FLOOR - h * .6, s.x + i * s.w * .38, FLOOR - h); g.quadraticCurveTo(s.x + i * s.w * .38 + 8, FLOOR - h * .6, s.x + i * s.w * .38 + 11, FLOOR + 2); g.fill(); } }
    else if (s.kind === 'ray') { const e = S.p, w = 20 * Math.min(1, s.t * 10, (s.l - s.t) * 8), x = e.x + s.face * 50, y = e.y - 52; s.x = x; s.y = y; for (const [k, a] of [[2, .25], [1, .8], [.4, 1]]) { g.globalAlpha = a; g.fillStyle = k < 1 ? '#fff' : A; g.fillRect(s.face > 0 ? x : x - 900, y - w * k / 2, 900, w * k); } g.globalAlpha = 1; }
    else if (s.kind === 'disc') { g.save(); g.translate(s.x, s.y); g.rotate(s.t * s.vx / s.r); const P = new Path2D(); cog(P, 0, 0, s.r, 11); g.fillStyle = I; g.fill(P); g.fillStyle = A; g.beginPath(); g.arc(0, 0, s.r * .42, 0, TAU); g.fill(); g.fillStyle = B; for (let i = 0; i < 4; i++) { g.rotate(PI / 2); g.beginPath(); g.arc(s.r * .64, 0, s.r * .1, 0, TAU); g.fill(); } g.restore(); }
    else if (s.kind === 'thread') { const q = clamp(s.t / s.wait0, 0, 1), k = s.hot ? 1 - (s.t - s.wait0) / .3 : 0; if (!s.hot || k > 0) { g.strokeStyle = s.hot ? B : A; g.globalAlpha = s.hot ? k : .35 + .55 * q; g.lineWidth = s.hot ? 12 * k : 1.5 + 1.5 * q; g.setLineDash(s.hot ? [] : [14, 9 * (1 - q) + .01]); g.beginPath(); g.moveTo(cam.x - 1200, s.y); g.lineTo(cam.x + 1200, s.y); g.stroke(); g.setLineDash([]); g.globalAlpha = 1; } }
    else if (s.kind === 'rock') { g.save(); g.translate(s.x, s.y); g.rotate(s.t * 6); poly([[-22, -8], [-6, -21], [16, -16], [23, 4], [8, 20], [-15, 17]], I); poly([[-10, -8], [2, -14], [8, -4]], css(PAL.dim)); g.restore(); }
    else if (s.wait !== undefined) {
      const q = clamp(s.t / s.wait, 0, 1), w = s.w;
      if (!s.hot) { g.strokeStyle = A; g.lineWidth = 3; g.beginPath(); g.ellipse(s.x, FLOOR + 3, w * (1.6 - .6 * q), w * .2 * (1.6 - .6 * q), 0, 0, TAU); g.stroke(); g.fillStyle = css(PAL.acc, .25 + .3 * q); g.beginPath(); g.ellipse(s.x, FLOOR + 3, w * q, w * .2 * q, 0, 0, TAU); g.fill(); }
      const u = (s.t - s.wait) / .5;
      if (s.kind === 'bell') { const y = FLOOR - Math.max(0, (s.wait - s.t) / .22) * 700; if (y > -100 && u < 1) { g.globalAlpha = u > .5 ? 2 - u * 2 : 1; bellShape(s.x, y, 46, I, A); g.globalAlpha = 1; } }
      else if (s.kind === 'geyser' && u > 0) { const h = 330 * Math.sin(Math.min(1, u * 1.1) * PI) ** .6; poly([[s.x - w, FLOOR + 3], [s.x - w * .5, FLOOR - h * .7], [s.x - 8, FLOOR - h], [s.x + w * .3, FLOOR - h * .8], [s.x + w, FLOOR + 3]], css(PAL.spray)); poly([[s.x - w * .5, FLOOR + 3], [s.x - 4, FLOOR - h * .7], [s.x + w * .5, FLOOR + 3]], I); }
      else if (s.kind === 'moon' && u > -.35) { const k = u < 0 ? .12 : 1 - u; g.fillStyle = A; g.fillRect(s.x - w * k, -400, w * 2 * k, FLOOR + 403); g.fillStyle = css(mix(PAL.acc, [255, 255, 255], .8)); g.fillRect(s.x - w * k * .5, -400, w * k, FLOOR + 403); }
    } else if (s.kind === 'beam') { const w = s.live ? 26 : 3 + 3 * Math.sin(t * 40), c = Math.cos(s.a), n = Math.sin(s.a), L = 1900; for (const [k, a] of s.live ? [[2, .25], [1, .75], [.4, 1]] : [[1, .8]]) { g.globalAlpha = a; poly([[s.x - n * 5, s.y + c * 5], [s.x + c * L - n * w * k, s.y + n * L + c * w * k], [s.x + c * L + n * w * k, s.y + n * L - c * w * k], [s.x + n * 5, s.y - c * 5]], s.live ? B : A); } g.globalAlpha = 1; }
  }
}
function bellShape(x, y, r, c, c2, crack) { // y is the rim
  g.fillStyle = c; g.beginPath(); g.moveTo(x - r, y); g.quadraticCurveTo(x - r * .72, y - r * .35, x - r * .66, y - r * 1.1); g.quadraticCurveTo(x - r * .5, y - r * 1.75, x, y - r * 1.8); g.quadraticCurveTo(x + r * .5, y - r * 1.75, x + r * .66, y - r * 1.1); g.quadraticCurveTo(x + r * .72, y - r * .35, x + r, y); g.closePath(); g.fill();
  g.strokeStyle = c2; g.lineWidth = r * .06; g.beginPath(); g.moveTo(x - r * .8, y - r * .26); g.lineTo(x + r * .8, y - r * .26); g.moveTo(x - r * .66, y - r * 1.05); g.lineTo(x + r * .66, y - r * 1.05); g.stroke();
  if (crack) { g.lineWidth = r * .09; g.beginPath(); g.moveTo(x + r * .1, y - r * 1.75); g.lineTo(x - r * .08, y - r * 1.35); g.lineTo(x + r * .16, y - r * .95); g.lineTo(x - r * .02, y - r * .5); g.lineTo(x + r * .14, y - r * .1); g.stroke(); }
}

/* ---------- one state machine for every foe ---------- */
const TIER = t => 1 + .22 * t;
function makeFoe(id, x, y, o = {}) {
  const d = FOES[id] || BOSSES[id], t = S.run === 'story' ? S.tier : S.run === 'endless' ? S.depth * .5 : 0, b = { id, def: d, rig: { ...d.rig }, bw: d.bw, x, y, fy: y, vx: 0, face: o.face || -1, pose: { ...d.idle }, trail: [], phase: 1, state: d.boss ? 'intro' : 'patrol', wait: .8, poise: d.poise, poiseT: 0, ph: rnd(9), spd: DIFF[S.diff].s * (S.mods?.swift ? 1.15 : 1), last: '', metal: d.metal, tally: 0, tallyT: 0, flash: 0, alpha: 1, lamp: [0, 300], stepN: 0, elite: o.elite, drop: o.drop, key: o.key || id, home: x };
  b.maxHp = b.hp = b.shown = Math.round(d.hp * TIER(t) * (o.elite ? 2.1 : 1) * (S.ngK || 1) * (d.boss && S.run === 'story' ? 1.05 : 1)); if (d.second) b.second = Math.round(b.maxHp * d.second / d.hp);
  if (o.elite) { b.rig.H *= 1.16; b.rig.wl *= 1.12; b.poise = d.poise * 1.6; b.spd *= 1.1; }
  if (!S.arena) { const s = surface(S.room, x, y); if (s) { b.y = b.fy = s.y; b.a = s.a + 24; b.b = s.b - 24; } else { b.a = x - 200; b.b = x + 200; } if (d.fly) { b.y = b.fy - d.fly; b.a = Math.max(30, x - 420); b.b = Math.min(S.room.w - 30, x + 420); } } else { b.a = 60; b.b = ARENA - 60; if (d.fly) b.y = FLOOR - d.fly; }
  if (d.hang && !S.arena && S.room.art) { const up = S.room.ceil(x, b.fy - 40, 900); if (up > 150 && up < 860) { b.hung = b.fy - up + 6; b.y = b.hung + b.rig.H; } } // waits on the ceiling until you are under it
  d.init?.(b); return b;
}
function chooseAttack(b) {
  const D = Math.abs(S.p.x - b.x), L = [];
  for (const n in b.def.atk) { const a = b.def.atk[n]; if ((a.ph || 1) > b.phase || D < a.r[0] || D > a.r[1]) continue; L.push([n, (a.w || 1) * (n === b.last ? .15 : 1)]); }
  if (!L.length) return null;
  let q = rnd(L.reduce((s, x) => s + x[1], 0)); for (const [n, w] of L) if ((q -= w) <= 0) return n; return L[0][0];
}
function startAttack(n, b = S.boss) { b.last = n; b.state = 'act'; b.face = Math.sign(S.p.x - b.x) || b.face; play(b, b.def.atk[n].seq(b.phase, b), n); }
function phaseTwo(b) {
  b.phase = 2; b.state = 'phase'; b.phT = 0; b.hp = Math.max(1, b.hp); b.seq = b.step = null; b.trail.length = 0; b.glint = null; b.alpha = 1; S.shots.length = 0; b.poise = b.def.poise; b.roared = false;
  S.slow = .5; stop(.16); shake(10); sfx('break', .8, .6); toast('');
}
function tickFoe(b, dt0) {
  const p = S.p, D = b.def, dt = dt0 * (b.cold > 0 ? .62 : 1), dx = p.x - b.x, dist = Math.abs(dx), low = !D.fly; let want = D.idle, k = 9, vx = 0, r = 0;
  b.shown += (Math.max(0, b.hp) - b.shown) * Math.min(1, dt * 2.6); b.tallyT -= dt; b.flash = Math.max(0, b.flash - dt * 7); b.poiseT -= dt; b.cold -= dt0; b.seen -= dt; if (b.poiseT < 0 && b.state !== 'stag') b.poise = Math.min(D.poise * (b.elite ? 1.6 : 1), b.poise + dt * 9);
  if (b.burn > 0 && b.state !== 'dead' && b.state !== 'phase') { b.burn -= dt; b.burnT = (b.burnT || 0) - dt; if (b.burnT < 0) { b.burnT = .5; const q = Math.max(1, Math.round(4 * power())); if (b.hp > q + 1 && !(D.boss && b.phase === 1 && b.hp - q <= (b.second ? 0 : b.maxHp / 2))) { b.hp -= q; b.tally = (b.tallyT > 0 ? b.tally : 0) + q; b.tallyT = 1; } } if (Math.random() < .3) emit(1, { x: b.x + rnd(-1, 1) * b.bw, y: b.y - rnd(b.rig.H * .8), a: -PI / 2, v: 120, g: -200, c: 'fire', r: 6 }); }
  if (b.aggro && !b.called && !D.boss) notice(b);
  if (b.glint) { b.glint.t += dt; if (b.glint.t > .42) b.glint = null; }
  if (b.state === 'dead') { b.deadT = (b.deadT || 0) + dt; want = D.dead || D.stag; k = 5; if (D.boss) { b.y = Math.min(b.fy + 400, b.y + (S.modeT > .9 ? 95 * dt : 0)); if (Math.random() < .5) emit(1, { x: b.x + rnd(-1, 1) * b.bw, y: b.fy, a: -PI / 2, v: 220, c: 'spray' }); } else { if (D.fly) b.y = Math.min(b.fy, b.y + 500 * dt); b.alpha = clamp(1.6 - b.deadT * 1.6, 0, 1); } }
  else if (b.state === 'intro') want = D.intro || D.idle;
  else if (b.hung) { want = D.idle; b.y = b.hung + b.rig.H; if ((dist < 90 && p.y > b.y - 20 && p.y < b.fy + 40) || b.aggro) { b.y = b.hung + b.rig.H; b.hung = 0; b.aggro = true; b.seen = 6; b.state = 'act'; b.last = ''; b.glint = { t: 0, kind: 'w' }; play(b, [{ d: .5, p: D.idle, yTo: D.fly || 0, hit: [-30, 30, -10, 50], dmg: 12 }, { d: .3, p: D.stag }], 'fall'); } }
  else if (b.state === 'patrol') {
    const see = dist < (D.sight || 430) && Math.abs(p.y - b.y) < (D.fly ? 420 : 150) && p.state !== 'dead' && (dx * b.face > 0 || dist < 190); if (see || b.aggro) { b.aggro = true; b.seen = 6; b.state = 'wait'; b.wait = rnd(.25, .6); }
    else if (D.still) want = D.idle; else { b.pt = (b.pt || rnd(3)) - dt; if (b.pt < -3) b.pt = rnd(1.5, 4); if (b.pt < 0) { vx = b.face * D.speed * .4; if (b.x <= b.a + 4 || Math.abs(b.x - b.home) > 220 && (b.x - b.home) * b.face > 0) b.face = b.x > b.home ? -1 : 1; if (b.x >= b.b - 4) b.face = -1; if (b.x <= b.a + 4) b.face = 1; } }
  }
  else if (b.state === 'phase') {
    b.phT += dt; want = b.phT < .7 ? D.stag : D.roar || D.idle; k = 7; if (b.y < b.fy && low) b.y = Math.min(b.fy, b.y + 900 * dt);
    if (b.phT > .8 && !b.roared) { b.roared = true; sfx('phase', 1); cry(b); sfx('roar', .45, D.voice || .7); sfx('thunder', .8, 1.3); shake(18); S.flash = 1; ring(b.x, b.y - b.rig.H * .5, 700, 'bone', .9, 16); splash(b.x, 40, 800, b.fy); music.level = 2; if (b.second) b.hp = b.maxHp = b.second; D.onTwo?.(b); if (dist < 260) { p.vx = Math.sign(dx) * 500; if (p.state !== 'dead') { act(p, 'hurt', PL.hurt); p.inv = 1; } } }
    if (b.phT > 2.1) { b.state = 'wait'; b.wait = .5; b.spd = DIFF[S.diff].s * 1.08; }
  } else if (b.state === 'stag' || b.state === 'crit') {
    want = { ...D.stag, ln: D.stag.ln + .04 * Math.sin(S.time * 5) }; k = 12; if (b.y < b.fy) b.y = Math.min(b.fy, b.y + 1100 * dt);
    if (b.state === 'stag' && (b.stagT -= dt) < 0) { b.state = 'wait'; b.wait = .55; b.poise = D.poise; }
  } else if (b.state === 'wait') {
    const on = (S.mode === 'fight' || S.mode === 'play') && p.state !== 'dead';
    if (on) {
      if (!D.boss) { if (dist < (D.sight || 430) * 1.7 && Math.abs(p.y - b.y) < 260) b.seen = 5; if (b.seen < 0) { b.aggro = false; b.state = 'patrol'; } }
      const busy = S.bosses.length > 1 && S.bosses.some(q => q !== b && q.state === 'act' && b.phase + q.phase < 4);
      b.wait -= dt * (p.state === 'heal' ? 1.6 : 1) * (b.phase === 2 ? 1.25 : 1) * (busy ? .3 : 1); if (dist > 20) b.face = Math.sign(dx);
      const near = D.near * (busy ? 1.7 : 1), gap = dist - near; if (Math.abs(gap) > 26 && !D.still) vx = Math.sign(dx) * Math.sign(gap) * D.speed * (gap < 0 ? .6 : 1);
      if (b.wait <= 0) { const lvl = D.fly || Math.abs(p.y - b.fy) < 190 || D.boss, n = lvl && chooseAttack(b); if (n) startAttack(n, b); else b.wait = .12; }
    }
  }
  if (b.state === 'wait' || b.state === 'patrol') { if (vx) { b.ph += dt * Math.abs(vx) / b.rig.H * 5.2 * Math.sign(vx) * b.face; if (D.walk) want = D.walk(b.ph); const n = Math.floor(b.ph / PI); if (n !== b.stepN) { b.stepN = n; if (D.boss) { splash(b.x, D.tread ? 8 : 3, 200, b.fy); sfx('step', D.tread ? .5 : .2, D.tread ? .6 : .95, b.x); if (D.tread) shake(D.tread); } } } else { want = { ...D.idle, hy: D.idle.hy + .008 * Math.sin(S.time * 2 + b.home) }; } if (D.fly) { b.y += (b.fy - D.fly + Math.sin(S.time * 2 + b.home) * 14 - b.y) * Math.min(1, dt * 3); } else if (b.y < b.fy) b.y = Math.min(b.fy, b.y + 1400 * dt); k = 9; }
  if (b.vk) { vx += b.vk; b.vk *= 1 - Math.min(1, dt * 9); if (Math.abs(b.vk) < 8) b.vk = 0; }
  if (b.state === 'act' && b.step) {
    const s = b.step, q = clamp(b.st / s.d, 0, 1); want = s.p || D.idle; k = s.k || 10; vx = (s.v || 0) * b.face;
    if (s.tr && q < .65 && dist > 10) b.face = Math.sign(dx);
    if (s.chase) vx = Math.sign(dx) * s.chase;
    if (s.toX) { b.x = lerp(b.x0, b.tx, q); vx = 0; }
    if (s.up) b.y = b.fy - Math.sin(q * PI) * s.up; else if (s.yTo !== undefined) b.y = lerp(b.y0, b.fy - s.yTo, q * (2 - q)); else if (s.dive) { b.y = lerp(b.y0, Math.min(p.y, b.fy) - 18, Math.min(1, q * 1.4)); } else if (b.y < b.fy && !s.air && low) b.y = Math.min(b.fy, b.y + 1400 * dt);
    if (s.r) r = lerp(s.r[0], s.r[1], q);
    b.alpha += ((s.a ?? 1) - b.alpha) * Math.min(1, dt * 22);
    s.each?.(b, dt);
    if (s.hit && !b.done) {
      const [a, c, lo, hi] = s.hit, z = b.elite ? 1.12 : 1, x0 = Math.min(b.x + b.face * a, b.x + b.face * c * z) - 14, x1 = Math.max(b.x + b.face * a, b.x + b.face * c * z) + 14;
      if (p.x > x0 && p.x < x1 && p.y > b.y - hi && p.y - 82 < b.y - lo) { const res = hitPlayer(s.dmg * (b.elite ? 1.25 : 1), s.np, b.x, s.dmg >= 27, false, b); if (res) b.done = true; }
    }
    if (b.step === s && b.state === 'act') runStep(b, dt);
    if (!b.step && b.state === 'act') { b.state = 'wait'; b.wait = rnd(...D.rest) / (b.phase === 2 ? 1.25 : 1); }
  } else if (b.state !== 'act' && b.state !== 'dead') b.alpha += (1 - b.alpha) * Math.min(1, dt * 10);
  if (D.touch && b.state !== 'dead' && b.state !== 'stag' && b.state !== 'crit' && b.alpha > .5 && dist < b.bw + 12 && p.y > b.y - b.rig.H && p.y - 70 < b.y) hitPlayer(D.touch, 1, b.x, false, true, b);
  if (b.state !== 'dead') b.x = clamp(b.x + vx * dt, b.a, Math.max(b.a, b.b)); b.vx = vx; blend(b.pose, want, k, dt); b.pose.r = r; sampleTrail(b); D.cloth?.(b, dt);
}
function drawFoe(b) {
  if (b.alpha < .03) return; g.globalAlpha = b.alpha; const keep = PAL;
  if (b.flash > 0 || b.cold > 0 || b.elite) { const c = b.flash > 0 ? PAL.bone : b.cold > 0 ? [150, 200, 220] : PAL.acc, q = b.flash > 0 ? b.flash * .38 : b.cold > 0 ? .4 : .2; PAL = { ...PAL, ink: mix(PAL.ink, c, q), dim: mix(PAL.dim, c, q) }; }
  b.def.draw(b); PAL = keep; g.globalAlpha = 1; if (!b.def.noTrail) drawTrail(b, css(PAL.acc));
  if (!b.def.boss && b.state !== 'dead' && (b.hp < b.maxHp || b.elite)) { const w = b.elite ? 80 : 54, y = b.y - b.rig.H - 22; bar(b.x - w / 2, y, w, 5, b.hp / b.maxHp, '#c5162e', b.shown / b.maxHp); if (b.tallyT > 0) text(b.tally, b.x, y - 8, 17, css(PAL.txt), 'center', FACE2, 700); }
}
function drawGlint(b) {
  const q = b.glint; if (!q) return; const [x, y] = b.def.eye ? b.def.eye(b) : [b.x, b.y - b.rig.H * .9], u = q.t / .42, r = (b.def.boss ? 74 : 44) * Math.sin(Math.min(1, u * 1.25) * PI) ** .7 + 6, w = q.kind === 'w';
  g.save(); g.translate(x, y);
  if (w) { g.rotate(u * .9); const st = k => { const a = []; for (let i = 0; i < 8; i++) { const z = i * PI / 4, m = i % 2 ? r * .11 * k : r * k; a.push([Math.cos(z) * m, Math.sin(z) * m]); } return a; }; poly(st(1.18), css([20, 14, 20])); poly(st(1), '#fff'); }
  else { g.lineWidth = 9; for (const [c, lw] of [['#fff', 13], ['#e0102c', 7]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); const z = r * .52; g.moveTo(-z, -z); g.lineTo(z, z); g.moveTo(z, -z); g.lineTo(-z, z); g.stroke(); } }
  g.restore();
}

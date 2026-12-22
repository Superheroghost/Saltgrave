'use strict';
// Damage in both directions, projectiles and hazards, and the boss state machine.
PL.parry2 = [{ ...PL.parry[0], d: .27 }, PL.parry[1]];
const DIFF = { calm: { name: 'Neap tide', note: 'Gentler: 45% less damage taken', d: .55, s: .94 }, true: { name: 'Low tide', note: 'The intended fight', d: 1, s: 1 }, storm: { name: 'Storm surge', note: 'Faster, crueller: 40% more damage', d: 1.4, s: 1.12 } };
const shake = n => { cam.shake = Math.max(cam.shake, S.calmFx ? n * .25 : n); };
const stop = t => { S.stop = Math.max(S.stop, t); };
const gain = n => { S.p.art = Math.min(100, S.p.art + n * (has('pearl') ? 1.5 : 1)); };

function tryHitBoss(p, s) {
  const B = S.boss; if (S.mode !== 'fight' || B.state === 'dead' || B.alpha < .3) return;
  const [a, b, lo, hi] = s.hit, x0 = Math.min(p.x + p.face * a, p.x + p.face * b), x1 = Math.max(p.x + p.face * a, p.x + p.face * b);
  if (x1 < B.x - B.bw || x0 > B.x + B.bw || p.y - lo < B.y - B.rig.H * .95 || p.y - hi > B.y) return;
  p.done = true;
  let d = s.dmg; if (s.fin && has('clam')) d *= 1.6; if (s.hv && has('anchor')) d *= 1.35; if (p.state === 'heavy') d *= 1 + p.charge * .7;
  const poi = s.poi * (s.hv && has('anchor') ? 1.35 : 1) * (p.state === 'heavy' ? 1 + p.charge * .6 : 1);
  hurtBoss(d, poi, clamp(p.x + p.face * 70, B.x - B.bw, B.x + B.bw), p.y - 58, s.hv || s.fin);
}
function hurtBoss(d, poi, x, y, big) {
  const B = S.boss, p = S.p; if (B.state === 'dead' || B.state === 'phase' || B.state === 'intro') return;
  if (B.state === 'stag') d *= 1.2;
  d = Math.round(d); B.hp -= d; B.tally = (B.tallyT > 0 ? B.tally : 0) + d; B.tallyT = 1.6; B.flash = 1; gain(d * .42);
  stop(big ? .085 : .045); shake(big ? 6 : 2.5); sfx('hit', big ? 1 : .7, big ? .8 : 1.05, x); if (B.metal) sfx('hit_metal', .4, 1, x);
  emit(big ? 18 : 9, { x, y, a: p.face > 0 ? -.4 : PI + .4, sp: .8, v: big ? 620 : 420, c: 'acc', k: 'spark', g: 500, r: 5 });
  emit(5, { x, y, a: p.face > 0 ? -.6 : PI + .6, sp: .7, v: 260, c: 'ink', r: 6 });
  if (B.phase === 1 && B.hp <= (B.def.second ? 0 : B.maxHp / 2)) return phaseTwo();
  if (B.hp <= 0) return killBoss();
  if (B.state !== 'stag' && B.state !== 'crit') { B.poise -= poi; B.poiseT = 3.5; if (B.poise <= 0) stagger(); }
}
function stagger() {
  const B = S.boss; B.state = 'stag'; B.stagT = 3.1; B.seq = B.step = null; B.trail.length = 0; B.poise = 0; B.glint = null; B.alpha = 1;
  S.shots = S.shots.filter(s => s.kind !== 'beam');
  sfx('break', .8, .75); stop(.12); shake(9); ring(B.x, B.y - B.rig.H * .5, 220, 'acc', .5, 9); emit(26, { x: B.x, y: B.y - B.rig.H * .5, v: 520, c: 'bone', k: 'spark', r: 5 });
}
function critLand(p) {
  const B = S.boss, x = B.x - p.face * B.bw * .4;
  if (B.state !== 'crit') return; B.state = 'wait'; B.wait = 1.15; B.poise = B.def.poise;
  if (has('leech')) p.hp = Math.min(p.maxHp, p.hp + 25);
  hurtBoss(S.shore > 1 ? 105 : 88, 0, x, p.y - 60, true); stop(.2); shake(12); S.slow = .35; ring(x, p.y - 60, 170, 'acc', .5, 10); sfx('slam', .9);
}
function hitPlayer(d, np, sx, heavy, shot) {
  const p = S.p, B = S.boss; if (S.mode !== 'fight') return null;
  if (invulnerable(p)) { if (p.step?.roll && !p.dodged) { p.dodged = true; gain(7); emit(6, { x: p.x, y: p.y - 40, v: 160, c: 'bone', k: 'spark' }); } return 'dodge'; }
  if (p.step?.parry && !np && (sx - p.x) * p.face > -30) {
    const x = p.x + p.face * 34, y = p.y - 62; sfx('parry', .85, 1, x); stop(.1); shake(5); ring(x, y, 90, 'bone', .3, 7); emit(18, { x, y, v: 620, c: 'bone', k: 'spark', r: 4, g: 700 });
    gain(15); p.seq = p.step = null; p.state = 'free'; p.inv = .22; S.parries++; p.sta = Math.min(100, p.sta + 12);
    if (!shot && B.state === 'act') { B.poise -= 27; B.poiseT = 3.5; if (B.poise <= 0) stagger(); else if (!B.seq.slice(B.si + 1).some(s => s.hit)) { play(B, [{ d: .62, p: { ...B.def.stag, ln: -.3 }, k: 22, v: -110 }], 'recoil'); } }
    return 'parry';
  }
  d = Math.max(1, Math.round(d * DIFF[S.diff].d * (B.phase === 2 ? 1.08 : 1))); p.hp -= d; S.hitsTaken++;
  if (p.hp <= 0 && p.coin) { p.hp = 1; p.coin = false; toast('The Drowned Coin breaks'); sfx('break', .7, 1.4); }
  p.inv = .85; p.face = Math.sign(sx - p.x) || p.face; p.vx = -p.face * (heavy ? 520 : 300); p.trail.length = 0;
  sfx('hurt', 1, 1, p.x); stop(.09); shake(heavy ? 13 : 8); S.red = 1; emit(16, { x: p.x, y: p.y - 55, a: p.face > 0 ? PI : 0, sp: 1, v: 420, c: 'cloth', r: 5 });
  if (p.hp <= 0) { p.hp = 0; p.state = 'dead'; p.seq = p.step = null; playerDied(); } else act(p, heavy ? 'floor' : 'hurt', heavy ? PL.floor : PL.hurt);
  if (p.state === 'floor') { p.inv = 1.15; p.state = 'hurt'; }
  return 'hit';
}

/* ---------- projectiles and hazards ---------- */
const shot = o => { S.shots.push({ t: 0, l: 2.4, dmg: 16, vx: 0, vy: 0, r: 20, ...o }); };
const shock = (x, dir, v = 520, dmg = 17) => shot({ kind: 'shock', x, y: FLOOR, vx: dir * v, h: 48, r: 24, dmg, np: 1, l: 1.7 });
const pillar = (x, wait, kind = 'bell', w = 46, dmg = 22) => shot({ kind, x: clamp(x, 50, ARENA - 50), wait, w, dmg, np: 1, l: wait + .5 });
function tickShots(dt) {
  const p = S.p, B = S.boss;
  for (let i = S.shots.length - 1; i >= 0; i--) {
    const s = S.shots[i]; if (!s) continue; s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; let dead = s.t > s.l, res = null;
    if (s.kind === 'rock') { s.vy += 1100 * dt; if (s.y > FLOOR - 8) { splash(s.x, 16, 480); sfx('splash', .4, 1.2, s.x); shake(3); if (Math.abs(p.x - s.x) < 58 && p.y > FLOOR - 50) hitPlayer(s.dmg, 1, s.x, false, true); dead = true; } }
    if (s.mine) {
      if (!s.done && Math.abs(s.x - B.x) < B.bw + s.r && B.y > FLOOR - (s.h || 200)) { s.done = true; hurtBoss(s.dmg, 24, s.x, FLOOR - 60, true); if (s.kind !== 'tide') dead = true; }
      if (s.kind === 'tide' && Math.random() < .5) emit(1, { x: s.x, y: FLOOR - rnd(90), a: -PI / 2, v: 200, c: 'spray' });
    } else if (s.kind === 'shock' || s.kind === 'wall') { if (!s.done && Math.abs(p.x - s.x) < s.r + 10 && p.y > FLOOR - s.h) res = hitPlayer(s.dmg, 1, s.x - Math.sign(s.vx) * 40, s.kind === 'wall', true); if (Math.random() < .4) emit(1, { x: s.x, y: FLOOR - rnd(s.h), a: -PI / 2, v: 160, c: 'spray' }); }
    else if (s.kind === 'feather' || s.kind === 'crescent' || s.kind === 'rock') { if (!s.done && Math.hypot(p.x - s.x, (p.y - 45 - s.y) * .8) < s.r + 20) res = hitPlayer(s.dmg, s.np, s.x - Math.sign(s.vx) * 40, false, true); if (s.kind === 'feather' && s.y > FLOOR) { dead = true; splash(s.x, 4, 180); } }
    else if (s.wait !== undefined) { // falls or erupts after a warning on the water
      if (s.t > s.wait && !s.hot) { s.hot = 1; shake(6); splash(s.x, 18, 560); sfx(s.kind === 'bell' ? 'bell' : 'splash', s.kind === 'bell' ? .22 : .5, s.kind === 'bell' ? rnd(.5, .7) : .9, s.x); sfx('slam', .4, 1.2, s.x); }
      if (s.t > s.wait && s.t < s.wait + .16 && Math.abs(p.x - s.x) < s.w + 6 && !s.done) res = hitPlayer(s.dmg, 1, s.x, true, true);
    } else if (s.kind === 'beam') {
      const q = clamp((s.t - s.wait0) / (s.l - s.wait0), 0, 1); s.a = lerp(s.a0, s.a1, s.back ? 1 - Math.abs(1 - q * 2) : q); const o = toWorld(B, 0, 0); s.x = B.x + B.lamp[0]; s.y = B.lamp[1];
      s.live = s.t > s.wait0; if (s.live) { const dx = Math.cos(s.a), dy = Math.sin(s.a), px = p.x - s.x, py = p.y - 42 - s.y; const along = px * dx + py * dy, off = Math.abs(px * dy - py * dx); if (along > 0 && off < 30) hitPlayer(s.dmg, 1, s.x, false, true); const fxx = s.x + dx / dy * (FLOOR - s.y); if (dy > .03 && Math.random() < .5) emit(2, { x: fxx, y: FLOOR, a: -PI / 2, v: 260, c: 'spray' }); }
    }
    if (res === 'parry' && (s.kind === 'feather' || s.kind === 'crescent')) { s.mine = 1; s.vx = Math.sign(B.x - s.x) * 900; s.vy = 0; s.dmg = 26; s.t = 0; s.done = false; s.r = 26; } else if (res) { s.done = true; if (s.kind === 'feather') dead = true; }
    if (s.x < -200 || s.x > ARENA + 200) dead = true;
    const at = dead ? S.shots.indexOf(s) : -1; if (at >= 0) S.shots.splice(at, 1); // a phase change can empty the list mid-loop
  }
}
function drawShots() {
  const I = css(PAL.ink), A = css(PAL.acc), B = css(PAL.bone), t = S.time;
  for (const s of S.shots) {
    if (s.kind === 'shock' || s.kind === 'tide' || s.kind === 'wall') {
      const d = Math.sign(s.vx), h = s.h * (s.kind === 'shock' ? .95 + .15 * Math.sin(t * 30) : 1) * Math.min(1, s.t * 8, (s.l - s.t) * 6), w = s.kind === 'shock' ? 34 : s.kind === 'wall' ? 70 : 90;
      for (const [k, c] of [[1, s.mine ? A : css(PAL.spray)], [.68, s.mine ? B : I]]) { g.fillStyle = c; g.beginPath(); g.moveTo(s.x - d * w * 1.5, FLOOR + 3); g.quadraticCurveTo(s.x - d * w * .2, FLOOR - h * .3 * k, s.x + d * w * .1, FLOOR - h * k); g.quadraticCurveTo(s.x + d * w * .75, FLOOR - h * .95 * k, s.x + d * w * .62, FLOOR - h * .55 * k); g.quadraticCurveTo(s.x + d * w * .2, FLOOR - h * .5 * k, s.x + d * w * .55, FLOOR + 3); g.fill(); }
    } else if (s.kind === 'feather') { const a = Math.atan2(s.vy, s.vx); g.save(); g.translate(s.x, s.y); g.rotate(a); poly([[26, 0], [4, -6], [-26, -3], [-20, 0], [-26, 3], [4, 6]], s.mine ? A : I); line(-24, 0, 22, 0, 1.4, s.mine ? B : A); g.restore(); }
    else if (s.kind === 'crescent') { const d = Math.sign(s.vx); for (const [k, c] of [[1, A], [.7, B]]) { g.fillStyle = c; g.beginPath(); g.moveTo(s.x - d * 26, s.y - 62 * k); g.quadraticCurveTo(s.x + d * 54 * k, s.y, s.x - d * 26, s.y + 62 * k); g.quadraticCurveTo(s.x + d * 8, s.y, s.x - d * 26, s.y - 62 * k); g.fill(); } }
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

/* ---------- boss state machine ---------- */
function makeBoss(i) {
  const d = BOSSES[i], b = { def: d, rig: d.rig, bw: d.bw, x: 1130, y: FLOOR, vx: 0, face: -1, pose: { ...d.idle }, trail: [], phase: 1, state: 'intro', wait: .8, hp: d.hp, maxHp: d.hp, shown: d.hp, poise: d.poise, poiseT: 0, ph: 0, spd: DIFF[S.diff].s, last: '', metal: d.metal, tally: 0, tallyT: 0, flash: 0, alpha: 1, lamp: [0, 300], stepN: 0 };
  d.init?.(b); return b;
}
function chooseAttack(b) {
  const D = Math.abs(S.p.x - b.x), L = [];
  for (const n in b.def.atk) { const a = b.def.atk[n]; if ((a.ph || 1) > b.phase || D < a.r[0] || D > a.r[1]) continue; L.push([n, (a.w || 1) * (n === b.last ? .15 : 1)]); }
  if (!L.length) return null;
  let q = rnd(L.reduce((s, x) => s + x[1], 0)); for (const [n, w] of L) if ((q -= w) <= 0) return n; return L[0][0];
}
function startAttack(n) { const b = S.boss; b.last = n; b.state = 'act'; b.face = Math.sign(S.p.x - b.x) || b.face; play(b, b.def.atk[n].seq(b.phase, b), n); }
function phaseTwo() {
  const b = S.boss; b.phase = 2; b.state = 'phase'; b.phT = 0; b.seq = b.step = null; b.trail.length = 0; b.glint = null; b.alpha = 1; S.shots.length = 0; b.poise = b.def.poise;
  S.slow = .5; stop(.16); shake(10); sfx('break', .8, .6); toast('');
}
function tickBoss(dt) {
  const b = S.boss, p = S.p, D = b.def, dx = p.x - b.x, dist = Math.abs(dx); let want = D.idle, k = 9, vx = 0, r = 0;
  b.shown += (Math.max(0, b.hp) - b.shown) * Math.min(1, dt * 2.6); b.tallyT -= dt; b.flash = Math.max(0, b.flash - dt * 7); b.poiseT -= dt; if (b.poiseT < 0 && b.state !== 'stag') b.poise = Math.min(D.poise, b.poise + dt * 9);
  if (b.glint) { b.glint.t += dt; if (b.glint.t > .42) b.glint = null; }
  if (b.state === 'dead') { want = D.dead || D.stag; k = 3; b.y = Math.min(FLOOR + 400, b.y + (S.modeT > .9 ? 95 * dt : 0)); if (Math.random() < .5) emit(1, { x: b.x + rnd(-1, 1) * b.bw, y: FLOOR, a: -PI / 2, v: 220, c: 'spray' }); }
  else if (b.state === 'intro') { want = D.intro || D.idle; }
  else if (b.state === 'phase') {
    b.phT += dt; want = b.phT < .7 ? D.stag : D.roar; k = 7; if (b.y < FLOOR) b.y = Math.min(FLOOR, b.y + 900 * dt);
    if (b.phT > .8 && !b.roared) { b.roared = true; sfx('phase', 1); sfx('roar', .9, D.voice || .7); sfx('thunder', .8, 1.3); shake(18); S.flash = 1; ring(b.x, b.y - b.rig.H * .5, 700, 'bone', .9, 16); splash(b.x, 40, 800); music.level = 2; if (D.second) { b.hp = b.maxHp = D.second; } if (dist < 260) { p.vx = Math.sign(dx) * 500; if (p.state !== 'dead') { act(p, 'hurt', PL.hurt); p.inv = 1; } } }
    if (b.phT > 2.1) { b.state = 'wait'; b.wait = .5; b.spd = DIFF[S.diff].s * 1.08; }
  } else if (b.state === 'stag' || b.state === 'crit') {
    want = { ...D.stag, ln: D.stag.ln + .04 * Math.sin(S.time * 5) }; k = 12; if (b.y < FLOOR) b.y = Math.min(FLOOR, b.y + 1100 * dt);
    if (b.state === 'stag' && (b.stagT -= dt) < 0) { b.state = 'wait'; b.wait = .55; b.poise = D.poise; }
  } else if (b.state === 'wait') {
    if (S.mode === 'fight' && p.state !== 'dead') {
      b.wait -= dt * (p.state === 'heal' ? 2.2 : 1) * (b.phase === 2 ? 1.25 : 1); if (dist > 20) b.face = Math.sign(dx);
      const gap = dist - D.near; if (Math.abs(gap) > 26) vx = Math.sign(dx) * Math.sign(gap) * D.speed * (gap < 0 ? .6 : 1);
      if (b.wait <= 0) { const n = chooseAttack(b); if (n) startAttack(n); else b.wait = .12; }
    }
    if (b.state === 'wait') { if (vx) { b.ph += dt * D.speed / b.rig.H * 5.2 * Math.sign(vx) * b.face; if (D.walk) want = D.walk(b.ph); const n = Math.floor(b.ph / PI); if (n !== b.stepN) { b.stepN = n; splash(b.x, D.tread ? 8 : 3, 200); sfx('step', D.tread ? .5 : .2, D.tread ? .6 : .95, b.x); if (D.tread) { shake(D.tread); } } } else { want = { ...D.idle, hy: D.idle.hy + .008 * Math.sin(S.time * 2) }; b.ph = 0; } k = 9; }
  }
  if (b.state === 'act' && b.step) {
    const s = b.step, q = clamp(b.st / s.d, 0, 1); want = s.p || D.idle; k = s.k || 10; vx = (s.v || 0) * b.face;
    if (s.tr && q < .65 && dist > 10) b.face = Math.sign(dx);
    if (s.chase) vx = Math.sign(dx) * s.chase;
    if (s.toX) { b.x = lerp(b.x0, b.tx, q); vx = 0; }
    if (s.up) b.y = FLOOR - Math.sin(q * PI) * s.up; else if (s.yTo !== undefined) b.y = lerp(b.y0, FLOOR - s.yTo, q * (2 - q)); else if (b.y < FLOOR && !s.air) b.y = Math.min(FLOOR, b.y + 1400 * dt);
    if (s.r) r = lerp(s.r[0], s.r[1], q);
    b.alpha += ((s.a ?? 1) - b.alpha) * Math.min(1, dt * 22);
    s.each?.(b, dt);
    if (s.hit && !b.done) {
      const [a, c, lo, hi] = s.hit, x0 = Math.min(b.x + b.face * a, b.x + b.face * c) - 14, x1 = Math.max(b.x + b.face * a, b.x + b.face * c) + 14;
      if (p.x > x0 && p.x < x1 && p.y > b.y - hi && p.y - 82 < b.y - lo) { const res = hitPlayer(s.dmg, s.np, b.x, s.dmg >= 27, false); if (res) b.done = true; }
    }
    if (b.step === s && b.state === 'act') { runStep(b, dt); }
    if (!b.step && b.state === 'act') { b.state = 'wait'; b.wait = rnd(...D.rest) / (b.phase === 2 ? 1.25 : 1); }
  } else if (b.state !== 'act') b.alpha += (1 - b.alpha) * Math.min(1, dt * 10);
  b.x = clamp(b.x + vx * dt, 60, ARENA - 60); b.vx = vx; blend(b.pose, want, k, dt); b.pose.r = r; sampleTrail(b); D.cloth?.(b, dt);
}
function drawBoss() {
  const b = S.boss; if (b.alpha < .03) return; g.globalAlpha = b.alpha;
  const keep = PAL; if (b.flash > 0) { PAL = { ...PAL, ink: mix(PAL.ink, PAL.bone, b.flash * .38), dim: mix(PAL.dim, PAL.bone, b.flash * .38) }; }
  b.def.draw(b); PAL = keep; g.globalAlpha = 1; if (!b.def.noTrail) drawTrail(b, css(PAL.acc));
}
function drawGlint() {
  const b = S.boss, q = b.glint; if (!q) return; const [x, y] = b.def.eye(b), u = q.t / .42, r = 74 * Math.sin(Math.min(1, u * 1.25) * PI) ** .7 + 6, w = q.kind === 'w';
  g.save(); g.translate(x, y);
  if (w) { g.rotate(u * .9); const st = k => { const a = []; for (let i = 0; i < 8; i++) { const z = i * PI / 4, m = i % 2 ? r * .11 * k : r * k; a.push([Math.cos(z) * m, Math.sin(z) * m]); } return a; }; poly(st(1.18), css([20, 14, 20])); poly(st(1), '#fff'); }
  else { g.lineWidth = 9; for (const [c, lw] of [['#fff', 13], ['#e0102c', 7]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath(); const z = r * .52; g.moveTo(-z, -z); g.lineTo(z, z); g.moveTo(z, -z); g.lineTo(-z, z); g.stroke(); } }
  g.restore();
}

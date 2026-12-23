'use strict';
// The Revenant: movement, commitment, stamina, i-frames, parry, flask, powers.
const PL = {
  air: [{ d: .07, p: p0.up, k: 34 }, { d: .12, p: p0.down, k: 48, hit: [-10, 1, -30, 115], dmg: 12, poi: 6, snd: 'swing' }, { d: .2, p: p0.fall, k: 12 }],
  plunge: [{ d: .16, p: p0.plunge, k: 26, fn: e => { e.vy = -160; } }, { d: 1.6, p: p0.plunge, k: 20, plunge: 1, hit: [-30, .5, -20, 80], dmg: 30, poi: 20, hv: 1, snd: 'heavy', fn: e => { e.vy = 1100; } }, { d: .34, p: p0.smash, k: 24, canc: .22 }],
  heal: [{ d: .5, p: p0.drink, k: 14, snd: 'cork', vol: .7 }, { d: .5, p: p0.drink, k: 14, fn: e => { e.flasks--; heal(Math.round((S.run === 'story' ? 42 + SV.brew * 9 : 48) * Math.sqrt(e.maxHp / 100)) * stat('healAmt')); sfx('heal', .45); hook('heal'); emit(16, { x: e.x, y: e.y - 40, a: -PI / 2, sp: .8, g: -200, v: 160, c: 'acc', w: 20, h: 30, l: .9 }); } }],
  crit: [{ d: .26, p: p0.cock, k: 26, inv: 1, snd: 'crit', vol: .7 }, { d: .5, p: p0.stab, k: 60, inv: 1, fn: e => critLand(e) }, { d: .3, p: p0.up, k: 20, inv: 1, fn: e => { sfx('swing', .8); emit(20, { x: e.x + e.face * 80, y: e.y - 60, a: e.face > 0 ? PI : 0, sp: .8, v: 420, c: 'acc', r: 5 }); } }],
  hurt: [{ d: .32, p: p0.hurt, k: 40 }],
  floor: [{ d: .2, p: p0.hurt, k: 30, r: -1.2 }, { d: .5, p: p0.dead, k: 16 }, { d: .15, p: p0.idle, k: 16 }],
  roll: [{ d: .4, p: p0.tuck, k: 40, roll: 1, snd: 'roll', vol: .5 }, { d: .1, p: p0.idle, k: 22 }],
  dash: [{ d: .2, p: p0.dash, k: 60, dash: 1, snd: 'boss_swing', vol: .6 }],
  use: [{ d: .22, p: p0.cock, k: 22 }, { d: .24, p: p0.toss, k: 40, fn: e => { const k = e.using; if (S.run === 'story') SV.bag[k]--; USE[k].fn(e); sfx('cast', .5); } }],
};
function parrySeq() { return [{ d: .19 * stat('parryT'), p: p0.guard, k: 60, parry: 1, snd: 'cast', vol: .35 }, { d: .26, p: p0.guard, k: 14 }]; }

const heartHp = n => Math.min(n, 8) * 10 + clamp(n - 8, 0, 12) * 5 + Math.max(0, n - 20) * 3; // the first few matter most
function makePlayer(x = 420, y = FLOOR) {
  restat(); const st = S.run === 'story' ? SV.st : { vigor: 0, grit: 0, edge: 0, tide: 0 };
  const p = { rig: { H: 90, wl: 62 }, x, y, vx: 0, vy: 0, face: 1, pose: { ...p0.idle }, trail: [], state: 'free', ph: 0, inv: 0, delay: 0, art: 0, combo: 0, charge: 0, seq: null, st: 0, stepT: 0, ground: true, jumps: 0, dashes: 0, coyote: 0, streak: 0, safe: { x, y } };
  p.maxHp = Math.round((100 + st.vigor * 9 + stat('hp') + (S.run === 'story' ? heartHp(SV.hearts) : S.boon?.hp || 0)) * stat('hpX')); p.hp = p.shown = p.maxHp;
  p.sta = p.maxSta = 100 + st.grit * 4 + stat('sta'); p.maxFl = (S.run === 'story' ? SV.flasks : 3) + stat('flask'); p.flasks = p.maxFl; p.coin = has('coin');
  p.scarf = [new Rope(9, 9, 420, .955), new Rope(8, 8, 500, .95)]; p.coat = [new Rope(5, 9, 900, .93), new Rope(5, 10, 900, .93), new Rope(5, 9, 900, .93)];
  return p;
}
function refit() { // after changing gear: keep the current health, update the ceilings
  const o = S.p, n = makePlayer(o.x, o.y); for (const k of ['maxHp', 'maxSta', 'maxFl']) o[k] = n[k]; o.hp = Math.min(o.hp, o.maxHp); o.sta = Math.min(o.sta, o.maxSta); o.flasks = Math.min(o.flasks, o.maxFl);
}
function foe(max = 1e9, back = true) { let r = null, q = max; for (const b of S.foes) { if (b.state === 'dead' || b.alpha < .3) continue; const d = Math.abs(b.x - S.p.x) + Math.abs(b.y - S.p.y) * 1.6; if (d < q && (back || (b.x - S.p.x) * S.p.face > 0)) { q = d; r = b; } } return r; }
const spend = (p, n) => { p.sta = Math.max(0, p.sta - n); p.delay = p.sta <= 0 ? .85 : .42; };
function act(p, name, seq) { p.state = name; play(p, seq, name); }
const heading = () => (input.held.right ? 1 : 0) - (input.held.left ? 1 : 0);

function tryActions(p, late) { // late = cancelling the end of a swing
  const B = foe(), W = wep(), F = MOVES[W.f], tired = p.sta < 1, dir = heading(), air = !p.ground, bx = B ? B.x : p.x + p.face * 999;
  const aim = () => { if (S.arena && B && (!dir || Math.sign(bx - p.x) === dir || Math.abs(bx - p.x) < 160)) p.face = Math.sign(bx - p.x) || p.face; else if (dir) p.face = dir; else if (B && Math.abs(bx - p.x) < 130 && Math.abs(B.y - p.y) < 80) p.face = Math.sign(bx - p.x) || p.face; };
  if (!tired && input.peek('roll') && (!air || (pw('step') && !p.dashes))) {
    input.take('roll'); spend(p, 21 * stat('rollCost')); p.rollDir = dir || (S.arena && Math.abs(bx - p.x) < 260 ? -Math.sign(bx - p.x) || -p.face : p.face); p.face = p.rollDir; p.dodged = false;
    if (air) { p.dashes = 1; p.vy = 0; act(p, 'dash', PL.dash); emit(10, { x: p.x, y: p.y - 40, a: p.face > 0 ? PI : 0, sp: .5, v: 260, c: 'bone', k: 'spark' }); } else { act(p, 'roll', PL.roll); splash(p.x, 5, 200, p.y); } hook('roll'); return true;
  }
  if (p.art >= 100 && !air && input.take('art')) { const a = S.run === 'story' ? SV.art : S.art || 'tide'; if (a) { aim(); p.art = 0; act(p, 'art', ARTS[a].seq); hook('art'); return true; } }
  if (!air && (input.peek('light') || input.peek('heavy'))) { const V = S.foes.find(b => b.state === 'stag' && Math.abs(b.x - p.x) < b.bw + 100 && Math.abs(b.y - p.y) < 40 && !b.def.nocrit); if (V) { input.take('light'); input.take('heavy'); p.face = Math.sign(V.x - p.x) || 1; if (S.arena) p.x = V.x - p.face * (V.bw + 38); p.victim = V; act(p, 'crit', PL.crit); V.state = 'crit'; return true; } }
  if (!tired && input.take('light')) {
    aim(); spend(p, F.sta * stat('atkCost'));
    if (air) act(p, 'air', PL.air); else { p.combo = late && p.act === 'light' ? (p.combo + 1) % F.light.length : 0; act(p, 'light', F.light[p.combo]); }
    return true;
  }
  if (!tired && input.take('heavy')) { aim(); spend(p, F.sta * 1.7 * stat('atkCost')); p.charge = 0; act(p, air ? 'plunge' : 'heavy', air ? PL.plunge : F.heavy); return true; }
  if (!air && !tired && input.take('parry')) { aim(); spend(p, 9); act(p, 'parry', parrySeq()); return true; }
  if (!air && !late && input.take('heal')) { if (p.flasks > 0) { act(p, 'heal', PL.heal); return true; } toast('Flasks empty'); }
  if (!air && !late && input.take('item') && S.run === 'story') { const k = SV.quick; if (k && SV.bag[k] > 0) { aim(); p.using = k; act(p, 'use', PL.use); return true; } toast(k ? 'None left' : 'Nothing to use'); }
  if (!late && input.peek('jump')) {
    if (input.held.down && p.plank && p.ground) { input.take('jump'); p.drop = .22; p.ground = false; p.y += 5; return false; }
    if (p.ground || p.coyote > 0) { input.take('jump'); p.vy = -770; p.ground = false; p.coyote = 0; splash(p.x, 6, 220, p.y); sfx('step', .5); }
    else if (p.cling) { input.take('jump'); p.vy = -730; p.kick = .17; p.kickDir = -p.cling; p.face = -p.cling; p.cling = 0; p.dashes = 0; sfx('step', .5, 1.2); }
    else if (pw('feather') && !p.jumps) { input.take('jump'); p.jumps = 1; p.vy = -710; sfx('boss_swing', .4, 1.4); emit(8, { x: p.x, y: p.y, a: PI / 2, sp: 1, v: 200, c: 'bone', g: 100 }); ring(p.x, p.y - 4, 34, 'bone', .3, 3); }
  }
  return false;
}
function tickPlayer(dt) {
  const p = S.p, B = foe(); let want = p0.idle, k = 14, vx = 0, r = 0; const free = S.mode === 'play' || S.mode === 'fight', W = wep(); p.rig.wl = W.wl;
  p.inv -= dt; p.delay -= dt; p.drop -= dt; p.coyote -= dt; p.kick -= dt; p.float -= dt; p.favour -= dt; p.whet -= dt; p.shell -= dt; p.bark -= dt; p.shown += (p.hp - p.shown) * Math.min(1, dt * 3);
  if (p.delay <= 0 && p.state !== 'heavy') p.sta = Math.min(p.maxSta, p.sta + dt * 46 * stat('regen'));
  if (free && p.state !== 'dead') { hook('tick', dt); if (p.bread && p.moss > 0) { const n = Math.min(p.moss, dt * 10); p.moss -= n; heal(n, true); } else p.bread = 0; }
  if (S.p !== p) return;
  if (p.state === 'dead') { want = p0.dead; k = 7; vx = p.vx * .96; }
  else if (p.state === 'sit') { want = p0.sit; k = 8; if (free && !UI.cur && (heading() || input.peek('jump') || input.peek('roll') || input.peek('light'))) { p.state = 'free'; input.clear(); } }
  else if (p.state === 'free') {
    if (free) tryActions(p);
    if (p.state === 'free') {
      const dir = free || S.mode === 'won' ? heading() : 0; vx = dir * 292 * stat('spd'); if (p.kick > 0) vx = p.kickDir * 380;
      if (S.arena && B && Math.abs(B.x - p.x) < 520) { if (Math.abs(B.x - p.x) > 12) p.face = Math.sign(B.x - p.x); if (dir && dir !== p.face) vx *= .82; } else if (dir && !(p.kick > 0)) p.face = dir;
      if (!p.ground) {
        want = p.vy < 60 ? p0.jump : p0.fall; if (p.vy < -300 && !input.held.jump && !(p.kick > 0) && !(p.sprung > 0) && !(p.float > 0)) p.vy += 2200 * dt;
        p.cling = !S.arena && pw('claw') && p.wall && dir === p.wall && p.vy > -120 ? p.wall : 0; if (p.cling) { want = p0.cling; k = 30; p.vy = Math.min(p.vy, 120); p.jumps = 0; p.face = p.cling; if (Math.random() < .2) emit(1, { x: p.x + p.cling * 12, y: p.y - 40, v: 60, c: 'dust' }); }
      } else if (dir && !p.wall) {
        p.ph += dt * 11.5 * dir * p.face; const s = Math.sin(p.ph), c = Math.cos(p.ph);
        want = { ...p0.idle, ln: .26 * dir * p.face + .06, hy: .03 + .015 * Math.cos(p.ph * 2), fx: s * .26, fy: Math.max(0, c) * .13, gx: -s * .26, gy: Math.max(0, -c) * .13, bx: s * .5, by: .7, ax: .4, w: .55 }; k = 26;
        p.stepT -= dt; if (p.stepT < 0) { p.stepT = .27; sfx(S.step, .24, 1.1); splash(p.x, 3, 130, p.y); }
      } else { p.ph = 0; want = { ...p0.idle, hy: .02 + .008 * Math.sin(S.time * 2.4), ay: .62 + .03 * Math.sin(S.time * 2.4) }; }
    }
  }
  if (p.step) {
    const s = p.step; want = s.p; k = s.k || 14; vx = (s.v || 0) * p.face;
    if (s.roll) { const q = clamp(p.st / s.d, 0, 1); vx = p.rollDir * lerp(620, 250, q); r = q * TAU; }
    if (s.dash) { vx = p.rollDir * 840; p.vy = 0; }
    if (s.r) r = s.r * clamp(p.st / s.d, 0, 1);
    if (p.state === 'hurt') vx = p.vx * Math.max(0, 1 - p.st / .3);
    if (!p.ground && p.state === 'air') vx = heading() * 250; if (!p.ground && p.state === 'plunge') vx = p.face * 60;
    if (!p.fired) { p.fired = true; if (s.fin) { W.fin?.(p); hook('fin', p); } if (s.hv && p.state === 'heavy') W.hv?.(p); if (p.state === 'heavy' && s.canc !== undefined) W.land?.(p); }
    if (s.charge) { p.charge = p.st / s.d; if (!input.held.heavy || p.charge >= 1) { p.charge = Math.min(1, p.charge); nextStep(p); } else if (Math.random() < .3) emit(1, { x: p.x - p.face * 20, y: p.y - 130, v: 80, c: 'acc', g: -100, w: 26, h: 20 }); }
    if (p.step === s) {
      if (s.hit && p.state !== 'crit') tryHit(p, s);
      if (s.canc !== undefined && p.st >= s.canc && tryActions(p, true)) { /* chained */ }
      else { const sp = p.state === 'heal' ? stat('healSpd') : 1; runStep(p, dt * sp); if (!p.step && p.state !== 'dead') { p.state = 'free'; p.pose.r = 0; } }
    }
  }
  const was = p.ground, vy0 = p.vy; p.vy = Math.min(1250, p.vy + (p.step?.dash ? 0 : 2150) * dt); p.plank = false; p.bump = false;
  if (!S.arena && !p.ground && S.room.ups.length && p.state !== 'hurt' && !p.step?.plunge && inUp(S.room, p)) { p.vy = Math.max(p.vy - 5400 * dt, -400); p.jumps = p.dashes = 0; p.float = .1; } p.sprung -= dt;
  let mx = vx * dt; if (S.arena) for (const b of S.foes) if (b.state !== 'dead' && b.alpha > .3 && p.state !== 'roll' && p.state !== 'crit' && p.state !== 'art' && p.y > FLOOR - b.rig.H * .6 && b.y > FLOOR - 60) { const m = b.bw + 14, d = p.x - b.x; if (Math.abs(d) < m) { const s = Math.sign(d) || -b.face, over = m - Math.abs(d); if (b.state !== 'act' && (s < 0 ? vx > 0 && p.x < 330 : vx < 0 && p.x > ARENA - 330)) b.x = clamp(b.x - s * Math.min(over, 330 * dt), 40, ARENA - 40); else mx += s * Math.min(over, 420 * dt); } } // a hero walking away from the wall shoulders the lord back between its blows, so a corner is never a cage; a lord in the middle of a blow stands firm
  moveBody(p, mx, p.vy * dt); if (p.bump) p.vy = Math.max(0, p.vy);
  if (p.ground && p.floor?.sp && vy0 > 60) { p.ground = false; p.vy = -1180; p.sprung = .6; p.jumps = p.dashes = 0; p.coyote = 0; p.floor.pop = 1; if (p.step?.plunge) { p.seq = p.step = null; p.state = 'free'; } sfx('spring', .5, 1, p.x); splash(p.x, 10, 300, p.y); }
  if (p.ground) {
    if (!was && vy0 > 250) {
      splash(p.x, 8, 260, p.y); sfx(S.step, .5, .8);
      if (p.step?.plunge) { if (p.floor?.crack && pw('weight')) { breakWall(p.floor); p.ground = false; p.vy = 700; } else { shake(7); splash(p.x, 24, 520, p.y); sfx('slam', .7, 1, p.x); nextStep(p); } } else if (p.state === 'air') { p.seq = p.step = null; p.state = 'free'; }
    } else if (p.step?.plunge) nextStep(p);
    if (p.ground) { p.vy = 0; p.jumps = p.dashes = 0; p.cling = 0; if (!S.arena && !p.floor?.crack && p.state !== 'hurt') { p.safeT = (p.safeT || 0) + dt; if (p.safeT > .15 && p.floor && p.x > p.floor.x + 16 && p.x < p.floor.x + p.floor.w - 16) { p.safe = { x: p.x, y: p.y }; p.safeT = 0; } } }
  } else if (was && p.vy >= 0 && p.state === 'free') p.coyote = .1;
  p.vx = p.state === 'hurt' || p.state === 'dead' ? p.vx : vx;
  if (!S.arena && p.state !== 'dead') for (const q of S.room.pits) if (p.x > q.x && p.x < q.x + q.w && p.y > q.y + 24) { drownStep(q); break; }
  blend(p.pose, want, k, dt); p.pose.r = r; sampleTrail(p);
  const J = solve(p.rig, p.pose), n = toWorld(p, J.nx, J.ny), h = toWorld(p, J.hx, J.hy - 6), w = -p.face * 260 - vx * 2.4, fl = p.ground ? p.y : 1e9;
  p.scarf[0].tick(n[0], n[1], w, dt, fl); p.scarf[1].tick(n[0], n[1] + 2, w * .8, dt, fl); p.coat.forEach((c, i) => c.tick(h[0] + (i - 1) * 7, h[1], w * .5, dt, fl));
}
function breakWall(s) { if (S.run === 'story') SV.fl[s.crack] = 1; sfx('break', .5, .5); sfx('slam', 1); shake(12); emit(40, { x: s.x + s.w / 2, y: s.y + s.h / 2, w: s.w / 2, h: s.h / 2, v: 420, c: 'ink', r: 9, l: .9 }); paintRoom(S.room); }
function drownStep(q) { // fell into a hazard: lose some health, return to the last safe ground
  const p = S.p; S.fade = 1; sfx(S.wet ? 'splash' : 'hurt', .8); splash(p.x, 20, 500, q.y); p.hp -= Math.round(p.maxHp * .14); S.red = 1; p.streak = 0;
  p.x = p.safe.x; p.y = p.safe.y; p.vy = 0; p.seq = p.step = null; p.inv = 1; p.trail.length = 0; [...p.scarf, ...p.coat].forEach(r => r.fresh = true);
  if (p.hp <= 0) { p.hp = 0; p.state = 'dead'; playerDied('the sea'); } else act(p, 'hurt', PL.hurt);
}
const invulnerable = p => p.inv > 0 || p.state === 'dead' || p.step?.inv || p.step?.dash || (p.step?.roll && p.st > .02 && p.st < .36);

function drawPlayer(p = S.p, o = {}) { // also draws the Revenants you meet
  const J = solve(p.rig, p.pose), I = css(PAL.ink), D = css(PAL.dim), B = css(PAL.bone), C = o.cloth || css(PAL.cloth), look = o.look || wep().look;
  if (p.inv > 0 && p.state !== 'dead' && Math.floor(S.time * 22) % 2) g.globalAlpha = .55;
  p.scarf[1].draw(8, 3, css(mix(PAL.cloth, PAL.ink, .3)));
  enter(p);
  limb(J.sx - 3, J.sy, 4, J.b.mx, J.b.my, 3.4, D); limb(J.b.mx, J.b.my, 3.4, J.b.x, J.b.y, 3, D);
  limb(J.hx, J.hy, 6, J.k.mx, J.k.my, 4.4, D); limb(J.k.mx, J.k.my, 4.4, J.k.x, J.k.y - 3, 3, D); limb(J.k.x, J.k.y - 3, 3, J.k.x + 9, J.k.y - 2, 2.4, D);
  if (p.state === 'heal') { g.fillStyle = css(PAL.acc); g.beginPath(); g.arc(J.b.x + 4, J.b.y - 4, 5, 0, TAU); g.fill(); }
  g.restore(); sheet(p.coat, I, 6); enter(p);
  limb(J.hx, J.hy, 6.4, J.f.mx, J.f.my, 4.8, I); limb(J.f.mx, J.f.my, 4.8, J.f.x, J.f.y - 3, 3.2, I); limb(J.f.x, J.f.y - 3, 3.2, J.f.x + 10, J.f.y - 2, 2.4, I);
  limb(J.hx, J.hy, 8, J.nx, J.ny + 7, 9.5, I);
  if (p.shell > 0) { g.globalAlpha = Math.min(.5, p.shell); bellShape(0, 4, 58, css(PAL.acc), css(PAL.bone)); g.globalAlpha = 1; }
  const ch = p.state === 'heavy' && p.charge > .1; if (p.state !== 'sit') drawWeapon(look, J, ch ? css(PAL.acc) : p.art >= 100 ? css(mix(PAL.bone, PAL.acc, .5 + .5 * Math.sin(S.time * 7))) : p.whet > 0 ? css(PAL.fire) : null);
  limb(J.sx, J.sy, 5, J.a.mx, J.a.my, 4, I); limb(J.a.mx, J.a.my, 4, J.a.x, J.a.y, 3.6, I);
  g.translate(J.nx, J.ny); g.rotate(J.head);
  g.fillStyle = I; g.beginPath(); g.moveTo(-9, 6); g.quadraticCurveTo(-19, -12, -7, -21); g.quadraticCurveTo(4, -28, 12, -15); g.quadraticCurveTo(14, -4, 8, 6); g.closePath(); g.fill();
  g.fillStyle = o.mask || B; g.beginPath(); g.moveTo(5, -17); g.quadraticCurveTo(15, -13, 12, -3); g.lineTo(6, 2); g.quadraticCurveTo(3, -7, 5, -17); g.fill();
  g.fillStyle = I; g.fillRect(7.6, -11, 4.4, 2.6);
  g.restore(); p.scarf[0].draw(10, 4, C); g.globalAlpha = 1;
  drawTrail(p, css(p.state === 'heavy' || p.state === 'art' ? PAL.acc : PAL.bone));
}

'use strict';
// Game flow, camera, HUD, menus and the loop.
const $ = id => document.getElementById(id), canvas = $('game');
g = canvas.getContext('2d');
const S = { mode: 'title', modeT: 0, time: 0, stop: 0, slow: 0, red: 0, flash: 0, inv: 0, shore: 0, relics: [], diff: 'true', trial: false, shots: [], hitsTaken: 0, parries: 0, clock: 0, paused: false, pk: 0, calmFx: matchMedia('(prefers-reduced-motion: reduce)').matches, p: null, boss: null };
const save = { stage: 0, relics: [], cleared: false, diff: 'true', vol: .8, deaths: 0, best: [0, 0, 0, 0], run: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem('saltgrave') || '{}')); } catch { /* storage may be blocked */ }
const store = () => { try { localStorage.setItem('saltgrave', JSON.stringify(save)); } catch { /* play on without saves */ } };
S.diff = DIFF[save.diff] ? save.diff : 'true'; audio.vol = save.vol;

let msg = '', msgT = 0; function toast(t) { msg = t; msgT = t ? 2.2 : 0; }
const mmss = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

function setMode(m) { S.mode = m; S.modeT = 0; document.body.dataset.mode = m; }
function startFight(i) {
  S.shore = i; S.shots.length = 0; fx.length = 0; S.stop = S.slow = S.red = S.flash = 0; S.hitsTaken = S.parries = S.clock = 0; S.pk = 0; toast('');
  S.boss = makeBoss(i); S.p = makePlayer(); cam.x = 1050; input.clear(); UI.hide(); setMode('intro'); music.level = 0; music.play(BOSSES[i].song); sfx('thunder', .5, .9);
  canvas.focus({ preventScroll: true });
}
function beginRun(fresh) { if (fresh) { save.stage = 0; save.relics = []; save.run = 0; store(); } S.trial = false; S.relics = [...save.relics]; startFight(save.stage); }
function playerDied() { setMode('dead'); save.deaths++; if (!S.trial) save.run += S.clock; store(); S.slow = .6; music.level = 0; sfx('bell', .6, .3); setTimeout(() => { if (S.mode === 'dead') UI.show('dead'); }, 1500); }
function killBoss() {
  const b = S.boss; b.hp = 0; b.state = 'dead'; b.seq = b.step = null; b.trail.length = 0; b.glint = null; b.alpha = 1; S.shots.length = 0; b.y = Math.min(b.y, FLOOR);
  S.slow = 1.5; stop(.25); shake(20); S.flash = 1; sfx('phase', 1, .8); sfx('bell', .7, .42); splash(b.x, 50, 900); ring(b.x, b.y - 110, 900, 'bone', 1.4, 18); music.level = 0; music.stop();
  const t = S.clock; S.record = !save.best[S.shore] || t < save.best[S.shore]; if (S.record) save.best[S.shore] = t;
  if (!S.trial) { save.run += t; save.stage = S.shore + 1; if (S.shore === 3) { save.cleared = true; S.runTime = save.run; save.stage = 0; save.relics = []; save.run = 0; } } store();
  setMode('won');
}
function afterWin() {
  if (S.trial) return UI.title(); if (S.shore === 3) { setMode('end'); return UI.show('end'); }
  setMode('relic'); UI.relics();
}

/* ---------- simulation ---------- */
function simulate(dt) {
  if (S.stop > 0) { S.stop -= dt; return; }
  if (S.slow > 0) { S.slow -= dt; dt *= .32; }
  S.time += dt; S.modeT += dt; msgT -= dt; input.tick(dt);
  if (S.mode === 'fight') S.clock += dt;
  S.red = Math.max(0, S.red - dt * 2.6); S.flash = Math.max(0, S.flash - dt * 2);
  const two = S.boss.phase === 2 && S.boss.phT > .8; S.pk += ((two ? 1 : 0) - S.pk) * Math.min(1, dt * (two ? 5 : 20)); S.inv = S.shore === 3 && two ? 1 : 0;
  tickBoss(dt); tickPlayer(dt); tickShots(dt); tickFx(dt);
  if (S.mode === 'intro') { if (S.modeT > .5 && input.any()) S.modeT = 9; if (S.modeT > 2.3) { S.boss.state = 'wait'; S.boss.wait = .9; music.level = 1; setMode('fight'); input.clear(); } }
  else if (S.mode === 'dead') { if (S.modeT > 1.1 && input.any()) startFight(S.shore); }
  else if (S.mode === 'won' && S.modeT > 3.6) afterWin();
  const p = S.p, b = S.boss, m = S.mode === 'title' ? 800 : S.mode === 'won' && S.modeT > 1.2 ? p.x : lerp(p.x, b.x, .5), d = Math.abs(p.x - b.x), half = view.w / 2;
  const tz = S.mode === 'title' ? 1 : S.mode === 'intro' && S.modeT < 1.9 ? 1.18 : clamp(view.w / (d + 520), .84, 1.12), tx = S.mode === 'intro' && S.modeT < 1.9 ? b.x - 60 : m;
  cam.z += (tz - cam.z) * dt * 2.4; const lim = Math.min(800, half / cam.z - 40); cam.x += (clamp(tx, lim, ARENA - lim) - cam.x) * Math.min(1, dt * 4.5);
  cam.shake = Math.max(0, cam.shake - cam.shake * dt * 9 - dt); cam.sx = rnd(-1, 1) * cam.shake; cam.sy = rnd(-1, 1) * cam.shake * .7;
}

/* ---------- drawing ---------- */
function drawActors() { drawBoss(); drawShots(); drawPlayer(); }
function render() {
  const [a, b] = SHORES[S.shore]; PAL = {}; for (const k in a) PAL[k] = S.pk < .01 ? a[k] : mix(a[k], b[k], S.pk);
  g.setTransform(view.k, 0, 0, view.k, 0, 0); g.globalAlpha = 1;
  drawShore(S.shore, S.time);
  // reflection: the same figures, upside down and washed into the water colour
  const keep = PAL, wash = {}; for (const k in PAL) wash[k] = mix(PAL[k], PAL.water, .74); const f = [...fx];
  g.save(); g.beginPath(); g.rect(0, FLOOR + 2 + cam.sy, view.w, 200); g.clip();
  g.translate(0, FLOOR + 3); g.scale(1, -.52); g.translate(0, -FLOOR - 3); PAL = wash; layer(1, drawActors); g.restore(); PAL = keep;
  drawShadow(); layer(1, () => drawRipples(S.time));
  layer(1, () => { drawActors(); drawFx(); drawGlint(); if (S.boss.state === 'stag') critMark(); });
  g.save(); g.translate(view.w / 2, 0); g.scale(1.25, 1); g.translate(-lerp(800, cam.x, 1.5), 10); g.fillStyle = css(mix(PAL.ink, PAL.water, S.inv ? 1 : .12), .92); g.fill(shapes[S.shore].near); g.restore();
  if (S.red > 0) { const q = g.createRadialGradient(view.w / 2, 360, 260, view.w / 2, 360, view.w * .62); q.addColorStop(0, 'rgba(160,0,20,0)'); q.addColorStop(1, `rgba(150,0,18,${S.red * .55})`); g.fillStyle = q; g.fillRect(0, 0, view.w, 720); }
  if (S.flash > 0) { g.fillStyle = css(PAL.sun, S.flash * (S.calmFx ? .25 : .8)); g.fillRect(0, 0, view.w, 720); }
  if (S.mode !== 'title' && S.mode !== 'relic' && S.mode !== 'end') hud();
}
function drawShadow() { layer(1, () => { for (const [e, w] of [[S.p, 26], [S.boss, S.boss.bw * 1.2]]) { const h = clamp(1 - (FLOOR - e.y) / 420, .25, 1); if (e.y > FLOOR + 30) continue; g.fillStyle = css(mix(PAL.water, S.inv ? [0, 0, 0] : PAL.ink, .6), .6 * h * (e.alpha ?? 1)); g.beginPath(); g.ellipse(e.x, FLOOR + 3, w * h, 5 * h, 0, 0, TAU); g.fill(); } }); }
function critMark() { const b = S.boss, y = b.y - b.rig.H * .5, r = 13 + 4 * Math.sin(S.time * 9); g.fillStyle = css(PAL.acc); g.strokeStyle = css(PAL.bone); g.lineWidth = 3; g.beginPath(); g.moveTo(b.x, y - r); g.lineTo(b.x + r, y); g.lineTo(b.x, y + r); g.lineTo(b.x - r, y); g.closePath(); g.fill(); g.stroke(); }
const FACE = '"Grenze Gotisch","Old English Text MT",serif', BODY = '"Alegreya Sans","Segoe UI",sans-serif';
function text(s, x, y, size, c, al = 'left', face = FACE, wt = 500) { g.font = `${wt} ${size}px ${face}`; g.textAlign = al; g.fillStyle = c; g.fillText(s, x, y); }
function bar(x, y, w, h, v, c, ghost) {
  const dk = '#140b10'; g.fillStyle = dk; g.beginPath(); g.moveTo(x - 7, y + h / 2); g.lineTo(x, y - 3); g.lineTo(x + w, y - 3); g.lineTo(x + w + 7, y + h / 2); g.lineTo(x + w, y + h + 3); g.lineTo(x, y + h + 3); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,243,220,.38)'; g.lineWidth = 1.2; g.stroke();
  if (ghost > v) { g.fillStyle = '#f3e2b0'; g.fillRect(x, y, w * clamp(ghost, 0, 1), h); } g.fillStyle = c; g.fillRect(x, y, w * clamp(v, 0, 1), h); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(x, y, w * clamp(v, 0, 1), h * .3);
}
function hud() {
  const p = S.p, b = S.boss, T = css(PAL.txt), W = view.w, pad = 30, fade = S.mode === 'intro' ? clamp(S.modeT - 1.5, 0, 1) : S.mode === 'won' || S.mode === 'dead' ? clamp(1 - S.modeT * 2, 0, 1) : 1;
  g.globalAlpha = fade;
  bar(pad, 28, p.maxHp * 2.7, 15, p.hp / p.maxHp, p.hp < p.maxHp * .3 && Math.sin(S.time * 10) > 0 ? '#ff5a4d' : '#c5162e', p.shown / p.maxHp);
  bar(pad, 53, 230, 9, p.sta / 100, p.sta < 1 ? '#7c8a5a' : '#6f9f45', 0);
  bar(pad, 72, 170, 6, p.art / 100, p.art >= 100 ? (Math.sin(S.time * 8) > 0 ? '#ffffff' : '#7fd0d8') : '#3f8f9b', 0);
  for (let i = 0; i < p.maxFl; i++) { const x = pad + 6 + i * 25, y = 92, on = i < p.flasks; g.fillStyle = '#140b10'; g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 4, y); g.lineTo(x + 4, y + 7); g.quadraticCurveTo(x + 11, y + 13, x + 9, y + 25); g.lineTo(x - 9, y + 25); g.quadraticCurveTo(x - 11, y + 13, x - 4, y + 7); g.closePath(); g.fill(); if (on) { g.fillStyle = '#ffb13d'; g.beginPath(); g.ellipse(x, y + 17.5, 6.2, 5.6, 0, 0, TAU); g.fill(); } }
  if (p.art >= 100) text(touchUI() ? 'Undertow ready' : input.pad ? 'Undertow: RB' : 'Undertow: F', pad + 188, 80, 16, T, 'left', BODY, 700);
  const w = Math.min(780, W - 120), x = (W - w) / 2, y = 680;
  text(`${b.def.name}, ${b.phase > 1 && b.def.title2 || b.def.title}`, x, y - 12, 26, S.shore === 1 && S.pk < .5 ? css(PAL.ink) : css(S.inv ? PAL.ink : PAL.bone));
  if (b.tallyT > 0) { g.globalAlpha = fade * clamp(b.tallyT * 2, 0, 1); text(b.tally, x + w, y - 13, 24, css(S.inv ? PAL.ink : S.shore === 1 && S.pk < .5 ? PAL.ink : PAL.bone), 'right', BODY, 700); g.globalAlpha = fade; }
  bar(x, y, w, 13, b.hp / b.maxHp, '#c5162e', b.shown / b.maxHp); bar(x + w * .25, y + 21, w * .5, 4, b.state === 'stag' ? b.stagT / 3.1 : 1 - b.poise / b.def.poise, '#ffcf6b', 0);
  g.globalAlpha = 1;
  if (S.mode === 'fight' && S.modeT < 4 && S.shore === 0 && !save.best[0]) band('White star: parry it.  Red cross: roll or jump.', 140, clamp(4 - S.modeT, 0, 1));
  if (msgT > 0 && msg) band(msg, 140, clamp(msgT * 2, 0, 1));
  if (S.mode === 'intro') { const q = clamp(S.modeT * 2 - .5, 0, 1) * clamp((2.3 - S.modeT) * 4, 0, 1); g.globalAlpha = q; g.fillStyle = 'rgba(16,8,12,.88)'; g.fillRect(0, 452, W, 142); text(b.def.name, W / 2, 536, 84, '#fff3dc', 'center', FACE, 600); text(b.def.title, W / 2, 574, 25, '#ffcf6b', 'center', BODY, 500); g.globalAlpha = 1; }
  if (S.mode === 'dead') { g.fillStyle = `rgba(12,4,8,${clamp(S.modeT * .9, 0, .74)})`; g.fillRect(0, 0, W, 720); g.globalAlpha = clamp(S.modeT - .4, 0, 1); text('Drowned', W / 2, 350, 128 + S.modeT * 3, '#e8283f', 'center', FACE, 600); g.globalAlpha = 1; }
  if (S.mode === 'won' && S.modeT > .7) { const q = clamp((S.modeT - .7) * 2, 0, 1) * clamp((3.6 - S.modeT) * 2, 0, 1); g.globalAlpha = q; g.fillStyle = 'rgba(16,8,12,.88)'; g.fillRect(0, 262, W, 158); text('Given back to the sea', W / 2, 350, 82, '#fff3dc', 'center', FACE, 600); text(`${mmss(S.clock)}${S.record ? ', a new best' : ''}.  ${S.hitsTaken ? `Hit ${S.hitsTaken} time${S.hitsTaken > 1 ? 's' : ''}` : 'Never touched'}.  ${S.parries} parr${S.parries === 1 ? 'y' : 'ies'}.`, W / 2, 392, 24, '#ffcf6b', 'center', BODY, 500); g.globalAlpha = 1; }
}
function band(t, y, a) { g.globalAlpha = a; g.font = `500 23px ${BODY}`; const w = g.measureText(t).width + 56; g.fillStyle = 'rgba(16,8,12,.86)'; g.fillRect(view.w / 2 - w / 2, y - 28, w, 42); text(t, view.w / 2, y, 23, '#fff3dc', 'center', BODY, 500); g.globalAlpha = 1; }

/* ---------- menus ---------- */
const ICON = { ring: 'M24 8a16 16 0 1 0 .1 0M24 17a7 7 0 1 1-.1 0', whelk: 'M19 6h10v9l9 13q2 14-14 14T10 28l9-13z', eel: 'M6 32q9-22 18-8t18-10M34 10l9 3-4 9', clam: 'M5 28Q24-2 43 28L24 40zM24 40V14M24 40L12 19M24 40l12-21', anchor: 'M24 6v34M14 15h20M7 28q2 13 17 14 15-1 17-14', gull: 'M8 42Q10 12 40 6 40 34 14 38M8 42L30 18', mirror: 'M24 5l15 19-15 19L9 24zM24 14v20', coin: 'M24 7a17 17 0 1 0 .1 0M18 18l12 12M30 18L18 30', leech: 'M24 6Q40 26 34 34 24 46 14 34 8 26 24 6M19 31q5 5 10 0', pearl: 'M24 9a15 15 0 1 0 .1 0M18 19q3-5 8-4' };
const UI = {
  cur: null,
  show(id) { for (const s of document.querySelectorAll('.menu')) s.hidden = s.id !== id; this.cur = id; document.body.classList.toggle('playing', !id); if (id) $(id).querySelector('.first,button')?.focus({ preventScroll: true }); },
  hide() { this.show(null); },
  title() {
    S.shore = 0; S.trial = false; S.relics = [...save.relics]; S.shots.length = 0; fx.length = 0; S.pk = 0; S.paused = false; S.stop = S.slow = 0; S.boss = makeBoss(0); S.boss.x = 1130; S.boss.state = 'title'; S.p = makePlayer(); S.p.x = 850; cam.x = 800; cam.z = 1; setMode('title'); music.level = 0; music.play({ ...BOSSES[0].song, drone: .12 });
    const go = save.stage > 0; $('go').textContent = go ? `Continue: ${BOSSES[save.stage].name}` : 'Enter the shallows'; $('fresh').hidden = !go;
    $('trials').innerHTML = ''; $('trialwrap').hidden = !save.best.some(Boolean);
    BOSSES.forEach((b, i) => { if (!save.best[i]) return; const e = document.createElement('button'); e.textContent = `${b.name} ${mmss(save.best[i])}`; e.onclick = () => { S.trial = true; S.relics = []; startFight(i); }; $('trials').append(e); });
    this.diff(); this.show('title');
  },
  diff() { $('diffs').innerHTML = ''; for (const k in DIFF) { if (k === 'storm' && !save.cleared) continue; const e = document.createElement('button'); e.textContent = DIFF[k].name; e.setAttribute('aria-pressed', S.diff === k); e.onclick = () => { S.diff = save.diff = k; store(); this.diff(); }; $('diffs').append(e); } $('diffnote').textContent = DIFF[S.diff].note + (save.cleared ? '' : '. Storm surge opens when Morrow falls') + '.'; },
  relics() {
    const pool = Object.keys(RELICS).filter(r => !S.relics.includes(r)), L = []; while (L.length < 3) L.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    $('cards').innerHTML = ''; L.forEach((r, i) => { const e = document.createElement('button'); e.className = 'card'; e.innerHTML = `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="${ICON[r]}"/></svg><b>${RELICS[r][0]}</b><span>${RELICS[r][1]}</span>`; e.onclick = () => { sfx('ui_pick', 1); sfx('heal', .4); S.relics.push(r); save.relics = [...S.relics]; store(); startFight(S.shore + 1); }; $('cards').append(e); });
    $('nextup').textContent = `Next: ${BOSSES[S.shore + 1].name}, ${BOSSES[S.shore + 1].title}`; this.show('relic');
  },
  togglePause() { if (this.cur === 'pause') { S.paused = false; input.clear(); this.hide(); } else if (!this.cur && ['fight', 'intro', 'won'].includes(S.mode)) { S.paused = true; input.clear(); this.show('pause'); } },
  nav(d) { const L = [...(this.cur ? $(this.cur) : document).querySelectorAll('button,input')].filter(e => e.offsetParent); if (!L.length) return; const i = L.indexOf(document.activeElement); L[(i + d + L.length) % L.length].focus(); sfx('ui_move', .7); },
};
$('go').onclick = () => beginRun(false); $('fresh').onclick = () => beginRun(true);
$('resume').onclick = () => UI.togglePause(); $('restart').onclick = () => { S.paused = false; startFight(S.shore); };
for (const e of document.querySelectorAll('.quit')) e.onclick = () => UI.title(); $('again').onclick = () => startFight(S.shore);
$('pausebtn').onclick = () => UI.togglePause();
$('vol').value = save.vol; $('vol').oninput = e => { audio.setVol(+e.target.value); save.vol = +e.target.value; store(); };
for (const e of document.querySelectorAll('.full')) { e.hidden = !document.fullscreenEnabled; e.onclick = () => { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); p?.catch?.(() => {}); }; }
document.addEventListener('click', e => { if (e.target.closest?.('.menu button')) sfx('ui_pick', .8); });

/* ---------- input wiring ---------- */
const wake = () => audio.start();
addEventListener('keydown', e => {
  wake(); if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (!e.repeat) UI.togglePause(); return; }
  if (UI.cur) { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.code]; if (d && document.activeElement?.type !== 'range') { e.preventDefault(); UI.nav(d); } if (UI.cur !== 'dead' || e.code === 'Enter' || e.code === 'Space' || e.code === 'Tab') return; }
  const a = KEYS[e.code]; if (!a) return; e.preventDefault(); input.pad = false; if (!e.repeat) input.down(a);
});
addEventListener('keyup', e => { const a = KEYS[e.code]; if (a) input.up(a); });
canvas.addEventListener('pointerdown', e => { wake(); if (e.pointerType !== 'mouse') return; e.preventDefault(); canvas.focus({ preventScroll: true }); input.down(e.button === 2 ? 'heavy' : e.button === 1 ? 'parry' : 'light', 'm' + e.button); });
addEventListener('pointerup', e => { if (e.pointerType === 'mouse') input.up(e.button === 2 ? 'heavy' : e.button === 1 ? 'parry' : 'light', 'm' + e.button); });
addEventListener('pointerdown', wake); addEventListener('contextmenu', e => e.preventDefault());
const lost = () => { input.clear(); if (S.mode === 'fight' && !UI.cur && !window.__nopause) UI.togglePause(); };
addEventListener('blur', lost); document.addEventListener('visibilitychange', () => { if (document.hidden) { lost(); audio.ctx?.suspend(); } else audio.ctx?.resume(); });
const touchUI = () => document.body.classList.contains('touch');
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
addEventListener('touchstart', () => { if (!touchUI()) { document.body.classList.add('touch'); resize(); } }, { passive: true });
for (const b of document.querySelectorAll('#touch button')) {
  const a = b.dataset.a; b.addEventListener('pointerdown', e => { e.preventDefault(); wake(); b.setPointerCapture?.(e.pointerId); input.down(a, 't'); b.classList.add('on'); });
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { input.up(a, 't'); b.classList.remove('on'); });
}
function padMenu() { // a controller can drive every menu
  if (!UI.cur) return; for (const [a, d] of [['left', -1], ['right', 1], ['heal', 1]]) if (input.src[a]?.has('p') && input.take(a)) UI.nav(d);
  if (input.src.jump?.has('p') && input.take('jump')) { wake(); input.clear(); document.activeElement?.click?.(); }
}

function resize() {
  const W = innerWidth, H = innerHeight, tall = H > W * 1.05, dpr = Math.min(devicePixelRatio || 1, 2);
  const h = tall ? Math.min(H * .52, W * .8) : H, asp = clamp(W / h, 1.25, 2.3); let cw = W, ch = W / asp; if (ch > h) { ch = h; cw = h * asp; }
  document.body.classList.toggle('tall', tall); canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px';
  canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); view.k = canvas.height / 720; view.w = canvas.width / view.k;
}
addEventListener('resize', resize);

let prev = 0, acc = 0; const STEP = 1 / 120;
function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; input.pollPad(); padMenu();
  if (!S.paused && !window.__manual) { acc += dt; while (acc >= STEP) { simulate(STEP); acc -= STEP; if (S.paused) break; } }
  render(); requestAnimationFrame(frame);
}
window.__game = { S, save, input, UI, cam, startFight, startAttack, BOSSES, step(n) { for (let i = 0; i < n; i++) simulate(STEP); }, render };
UI.title(); resize(); (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(frame));

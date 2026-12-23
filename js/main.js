'use strict';
// Saves, moving between rooms, the loop, camera and the picture on screen.
const $ = id => document.getElementById(id), canvas = $('game');
g = canvas.getContext('2d');
const S = { run: 'story', mode: 'title', modeT: 0, time: 0, stop: 0, slow: 0, red: 0, flash: 0, fade: 0, inv: 0, arena: true, room: null, shots: [], foes: [], bosses: [], boss: null, motes: [], slain: new Set(), diff: 'true', hitsTaken: 0, parries: 0, kills: 0, paused: false, pk: 0, p: null, tier: 0, step: 'dry', calmFx: matchMedia('(prefers-reduced-motion: reduce)').matches };
const KEY = 'saltgrave2', TIERS = { shore: 0, bell: 1, marsh: 2, warren: 3, wreck: 3, storm: 3, salt: 4, kiln: 5, kelp: 5, ink: 5, glass: 5, frost: 6, bone: 7, garden: 8, court: 8, deep: 9, vesper: 4, autumn: 5, moor: 6, loom: 6, coral: 6, opera: 7, gear: 7, white: 8 };
const NEW = () => ({ v: 1, room: 'shore0', lamp: null, salt: 0, wake: null, st: { vigor: 0, grit: 0, edge: 0, tide: 0 }, weps: { grave: 0 }, wep: 'grave', charms: [], worn: [], notch: 3, arts: ['tide'], art: 'tide', pow: {}, bag: { knife: 5, bread: 2 }, quick: 'knife', ore: 0, hearts: 0, flasks: 3, brew: 0, seeds: 0, wicks: 0, fish: 0, fl: {}, seen: {}, maps: {}, lit: {}, read: {}, beast: {}, slainB: {}, talk: {}, feats: {}, bought: {}, deaths: 0, parries: 0, time: 0, ng: 0, done: 0, diff: 'true', lastReg: '' });
let SV = NEW(), SET = { vol: .8, mvol: .8, shake: 1, calm: false, big: false, binds: {}, ends: [] }, FILE = { slots: [null, null, null] }, slot = 0;
const clean = o => { // accept only what this version knows, so an old or edited file cannot break the game
  if (!o || typeof o !== 'object') return null; const n = NEW(); for (const k in n) if (typeof o[k] === typeof n[k] && o[k] !== null && Array.isArray(o[k]) === Array.isArray(n[k]) || (n[k] === null && o[k] !== undefined)) n[k] = o[k]; n.st = { ...NEW().st, ...o.st }; for (const k in n.st) n.st[k] = clamp(+n.st[k] || 0, 0, 60);
  n.weps = Object.fromEntries(Object.entries(n.weps).filter(([k]) => WEAPONS[k]).map(([k, v]) => [k, clamp(+v || 0, 0, 8)])); n.weps.grave ??= 0; if (!(n.wep in n.weps)) n.wep = 'grave'; n.charms = [...new Set(n.charms)].filter(k => CHARMS[k]); n.worn = [...new Set(n.worn)].filter(k => n.charms.includes(k)); n.arts = [...new Set(n.arts)].filter(k => ARTS[k]); if (!ARTS[n.art]) n.art = n.arts[0] || 'tide'; n.bag = Object.fromEntries(Object.entries(n.bag).filter(([k]) => USE[k]).map(([k, v]) => [k, +v || 0])); if (!USE[n.quick]) n.quick = null;
  if (!ROOMS[n.room]) n.room = 'shore0'; { const has0 = k => /\blamp@/.test(ROOMS[k]?.o || ''), was = ROOMS[n.lamp]; for (const k in n.lit || {}) if (!has0(k)) delete n.lit[k]; if (n.lamp && !has0(n.lamp)) n.lamp = was && Object.keys(n.lit || {}).sort((a, b) => Math.hypot(ROOMS[a].m[0] - was.m[0], ROOMS[a].m[1] - was.m[1]) - Math.hypot(ROOMS[b].m[0] - was.m[0], ROOMS[b].m[1] - was.m[1]))[0] || null; } /* a lamp may have moved since the file was made */ if (n.wake && !ROOMS[n.wake.room]) n.wake = null; for (const k of ['salt', 'ore', 'hearts', 'flasks', 'brew', 'seeds', 'notch', 'time', 'ng']) n[k] = Math.max(0, +n[k] || 0); return n;
};
function readFile(o) { FILE = { slots: [0, 1, 2].map(i => clean(o?.slots?.[i])) }; if (o?.set) { const q = o.set; SET = { ...SET, vol: +q.vol >= 0 ? +q.vol : .8, mvol: +q.mvol >= 0 ? +q.mvol : .8, shake: +q.shake >= 0 ? +q.shake : 1, calm: !!q.calm, big: !!q.big, binds: typeof q.binds === 'object' && q.binds || {}, ends: Array.isArray(q.ends) ? q.ends.filter(e => ENDINGS[e]) : [] }; } bindKeys(SET.binds); audio.vol = SET.vol; audio.mvol = SET.mvol; }
try { readFile(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* storage may be blocked or damaged */ }
const pack = () => ({ game: 'Saltgrave', version: 2, slots: FILE.slots, set: SET });
function store() { if (S.mode !== 'title') { FILE.slots[slot] = JSON.parse(JSON.stringify(SV)); } try { localStorage.setItem(KEY, JSON.stringify(pack())); return true; } catch { return false; } }
function exportSave() { // a plain .json file in your Downloads folder
  store(); const d = new Date(), a = document.createElement('a'), url = URL.createObjectURL(new Blob([JSON.stringify(pack(), null, 1)], { type: 'application/json' })); a.href = url; a.download = `Saltgrave save ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}.json`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); return a.download;
}
async function importSave(file) { let o; try { o = JSON.parse(await file.text()); } catch { return 'That file is not a Saltgrave save.'; } if (o?.game !== 'Saltgrave' || !Array.isArray(o.slots)) return 'That file is not a Saltgrave save.'; const old = [FILE, SET]; try { readFile(o); } catch { [FILE, SET] = old; bindKeys(SET.binds); return 'That save file is damaged. Nothing was changed.'; } S.mode = 'title'; store(); UI.title(); return `Loaded ${FILE.slots.filter(Boolean).length} of 3 slots from ${file.name}`; }

let msg = '', msgT = 0, big = null, LAMPS = 0, CATS = 0; function toast(t) { msg = t; msgT = t ? 2.4 : 0; }
const banner = (a, b = '', region) => { big = { a, b, t: 0, region }; };
for (const id in ROOMS) { if (/\blamp@/.test(ROOMS[id].o)) LAMPS++; if (/\bcat@/.test(ROOMS[id].o)) CATS++; }
const mmss = t => `${Math.floor(t / 3600)}:${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
function setMode(m) { S.mode = m; S.modeT = 0; document.body.dataset.mode = m; }

/* ---------- gifts ---------- */
const NAMES = { ore: n => [`${n > 1 ? n + ' whet shards' : 'Whet shard'}`, 'Hale can use this'], heart: () => ['Brine heart', `+${heartHp(SV.hearts) - heartHp(SV.hearts - 1)} health`], seed: () => ['An ugly seed', 'Nettle was asking'], notch: () => ['Charm notch', 'Wear one more'], salt: n => [`${n} salt`, ''] };
function getSalt(n) { const q = Math.round(n * stat('salt')); SV.salt += q; S.saltN = (S.saltN || 0) + q; S.saltT = 1.6; }
const getOre = n => give('ore', n);
function give(k, a, n = 1, quiet) {
  const q = +a || 1; let t;
  if (k === 'charm') { if (!SV.charms.includes(a)) SV.charms.push(a); t = [CHARMS[a].n, CHARMS[a].d]; } else if (k === 'wep') { SV.weps[a] ??= 0; t = [WEAPONS[a].n, WEAPONS[a].d]; } else if (k === 'art') { if (!SV.arts.includes(a)) SV.arts.push(a); t = [ARTS[a].n, 'Art: ' + ARTS[a].d]; } else if (k === 'use') { SV.bag[a] = Math.min(99, (SV.bag[a] || 0) + +n); SV.quick ??= a; t = [`${USE[a].n}${+n > 1 ? ' ×' + n : ''}`, USE[a].d]; } else if (USE[k]) return give('use', k, a, n);
  else if (k === 'ore') SV.ore += q; else if (k === 'heart') { SV.hearts++; } else if (k === 'seed') SV.seeds++; else if (k === 'notch') SV.notch++; else if (k === 'salt') { SV.salt += q; S.saltT = 1.4; } else if (k === 'cat') { sfx('meow', .7); const c = cats() + 1; t = [`A cat (${c} of ${CATS})`, c === CATS ? 'That is all of them. They seem to know.' : pick(['It was waiting for you, apparently.', 'It lets you. Briefly.', 'It has seen worse.', 'It approves of nothing. It approves of you.'])]; if (c === 12) setTimeout(() => give('charm', 'cat'), 2600); }
  t ??= NAMES[k]?.(q); if (k === 'heart' && S.p) { refit(); S.p.hp = Math.min(S.p.maxHp, S.p.hp + 10); } restat();
  if (t) { if (quiet) toast('Found ' + t[0]); else S.got = { t: 0, a: t[0], b: t[1], k, id: a }; } sfx(k === 'salt' ? 'salt' : k === 'charm' || k === 'wep' || k === 'art' ? 'big' : 'pick', .7); checkFeats();
}
function checkFeats() { for (const [k, n, , f] of FEATS) if (!SV.feats[k] && f()) { SV.feats[k] = 1; toast('Feat: ' + n); } }

/* ---------- rooms ---------- */
const canPass = e => !e.need || (e.need === 'seals' ? Object.keys(LORDS).filter(k => LORDS[k].seal && beat(k)).length >= 4 : e.need === 'morrow' ? beat('morrow') : e.need === 'ferry' ? !!SV.fl.ferry : e.need.startsWith('gate_') ? !!SV.fl[e.need] : !!SV.pow[e.need]);
const HINT = { seals: 'Four seals hold this shut', morrow: 'Not while he holds the tide', ferry: 'The ferryman has not been paid', gate_cellar: 'Worked from the High Belfry', gate_storm: 'Worked from the Signal House', lung: 'Deep water. You would need to breathe it', weight: 'You could go through, if you were heavier', feather: 'Out of reach without a second jump', claw: 'You would need something to hold on with', step: 'Too far, without a step in the air' };
function loadRoom(id, key, at) {
  const R = S.room = buildRoom(id), d = R.d, reg = d.r, boss = d.arena && !beat(d.arena) ? d.arena : null; ARENA = R.w; S.arena = !!d.arena; S.shots = []; S.motes = []; fx.length = 0; S.dark = S.gale = 0; S.pk = 0; S.boss = null; S.bosses = []; S.foes = []; S.wet = S.arena || R.reg.step === 'step'; S.step = S.arena ? 'step' : R.reg.step; S.clock = 0; S.hitsTaken = 0;
  S.tier = boss ? LORDS[boss].t : TIERS[reg]; if (SV.ng) S.tier += (10 - S.tier) * .7; S.pf = TIER(S.tier); const ng = Math.min(7, SV.ng), more = Math.max(0, ng - 1), once = Math.min(1, ng); S.ngK = 1 + .7 * once + .16 * more; S.dmgIn = (1 + .085 * S.tier) * (1 + .5 * once + .08 * more); S.saltK = S.pf ** 1.4 * (1 + .5 * ng); // the first new crossing is the big step; after the seventh it stops growing
  for (const p of R.planks) if (p.flag && SV.fl[p.flag]) p.y = p.y0 - 80;
  const e = key && R.exits[key], o = S.p, x = at ? at.x : e ? e.side === 'L' ? 60 : e.side === 'R' ? R.w - 60 : e.x : 180, y = at ? at.y : e ? e.y : (surface(R, x, hy(20))?.y ?? FLOOR), face = e ? e.side === 'R' ? -1 : 1 : 1;
  if (!o || o.state === 'dead') S.p = makePlayer(x, y); else { Object.assign(o, { x, y, vx: 0, vy: 0, state: 'free', seq: null, step: null, inv: .6 }); [...o.scarf, ...o.coat].forEach(r => r.fresh = true); } S.p.face = face; S.p.ground = true; S.p.safe = { x, y };
  paintRoom(R);
  if (!boss) for (const f of R.foes) if (!S.slain.has(f.key)) S.foes.push(makeFoe(f.id, f.x, f.y, f));
  R.objs.forEach((o, i) => { o.gone = BRITTLE[o.k] && S.slain.has(`${id}:o${i}`) ? 1 : 0; }); if (SV.wake?.room === id) R.objs.push({ k: 'wake', x: SV.wake.x, y: SV.wake.y, v: [] });
  cam.x = x; cam.y = S.arena ? 600 : y - 60; cam.p = S.arena ? 600 : 440; cam.z = 1; camClamp(1); if (!S.arena && view.k > 0) { const keep = g; g = lg; lg.canvas.width = 2; for (const L of ['M', 'F']) drawTiles(R, L); g = keep; }
  if (SV.lastReg !== reg || !SV.seen[id]) { if (SV.lastReg !== reg) banner(R.reg.n, R.reg.sub, 1); } S.regNow = reg; SV.lastReg = reg; SV.seen[id] = 1; SV.room = id; audio.bed(R.reg.bed); checkFeats();
  if (boss) { S.door = key; S.p.y = FLOOR; S.p.x = key === 'b' ? ARENA - 420 : 420; S.p.face = key === 'b' ? -1 : 1; const f = key === 'b' ? 1 : -1, b = S.boss = makeFoe(boss, key === 'b' ? 470 : 1130, FLOOR, { face: f }); S.bosses = [b]; for (const w of LORDS[boss].with || []) S.bosses.push(makeFoe(w, key === 'b' ? 280 : 1330, FLOOR, { face: f })); S.foes = [...S.bosses]; const L = LORDS[boss]; S.dmgIn *= L.m || 1; for (const q of S.bosses) q.hp = q.shown = q.maxHp = Math.round(q.maxHp * (L.h || 1)); cam.x = b.x; big = null; setMode('intro'); } else setMode('play');
}
function go(id, key, at) { if (!S.tr) { S.tr = { t: 0, id, key, at }; } }
function lamp0() { if (SV.lamp) { const R = buildRoom(SV.lamp), o = R.objs.find(o => o.k === 'lamp'); return [SV.lamp, null, { x: o.x + 44, y: o.y }]; } return ['shore0', null, null]; }
function respawn() { S.slain.clear(); S.p.state = 'dead'; S.tr = null; loadRoom(...lamp0()); S.fadeIn = 1; if (SV.lamp) S.p.state = 'sit'; store(); }
function takeWake(o) { o.gone = 1; S.room.objs.splice(S.room.objs.indexOf(o), 1); SV.salt += SV.wake.n; toast(`${SV.wake.n} salt, given back`); SV.wake = null; sfx('salt', 1); sfx('heal', .4); store(); }
function playerDied() {
  setMode('dead'); SV.deaths++; SV.time += 0; S.slow = .6; const p = S.p; const lost = Math.round(SV.salt * (stat('soft') ? .5 : 1)); if (lost > 0) { const at = S.arena ? { x: S.boss ? (S.door === 'b' ? ARENA - 300 : 300) : p.x, y: FLOOR } : p.safe; SV.wake = { room: S.room.id, x: at.x, y: at.y, n: lost }; SV.salt -= lost; }
  sfx('bell', .6, .3); store();
}
function killBoss(b) {
  b.hp = 0; b.state = 'dead'; b.deadT = 0; b.seq = b.step = null; b.trail.length = 0; b.glint = null; b.alpha = 1; b.y = Math.min(b.y, FLOOR); hook('kill', b);
  sfx('phase', 1, .8); sfx('bell', .7, .42); cry(b, .9, .7); splash(b.x, 50, 900); ring(b.x, b.y - 110, 900, 'bone', 1.4, 18); shake(20); S.flash = 1; stop(.25); S.slow = 1.5;
  const left = S.bosses.filter(q => q.state !== 'dead'); if (left.length) { left.forEach(q => { q.spd *= 1.12; if (q.phase === 1) phaseTwo(q); }); return; }
  for (const f of S.foes) if (f.state !== 'dead') { f.state = 'dead'; f.deadT = 0; } S.shots.length = 0; if (!S.hitsTaken) SV.fl.clean = 1; setMode('won');
}
function afterWin() { // what the fight leaves behind
  const k = S.room.d.arena, L = LORDS[k]; SV.slainB[k] = 1; S.dark = S.gale = 0; getSalt(L.salt * (1 + .5 * Math.min(7, SV.ng))); for (const c of L.give ? [L.give] : []) give(...c); if (L.art && !SV.arts.includes(L.art)) SV.arts.push(L.art); S.boss = null; S.bosses = []; S.foes = []; setMode('play'); checkFeats(); store();
  const R = []; if (L.pow && !SV.pow[L.pow]) { SV.pow[L.pow] = 1; R.push(['power', POWERS[L.pow].n, POWERS[L.pow].d]); } if (L.seal) R.push(['seal', 'A seal of the Court', `${Object.keys(LORDS).filter(q => LORDS[q].seal && beat(q)).length} found. Four open the doors.`]); const [t, id] = L.give; R.push([t, t === 'wep' ? WEAPONS[id].n : CHARMS[id].n, t === 'wep' ? WEAPONS[id].d : CHARMS[id].d, id]); if (L.art) R.push(['art', ARTS[L.art].n, ARTS[L.art].d, L.art]); S.got = null; store();
  if (k === 'morrow') UI.ending1(); else if (k === 'moon') UI.ending2(); else UI.spoils(R);
}
function interact(o) {
  const p = S.p, v = o.v; input.clear();
  if (o.k === 'lamp') { const first = !SV.lit[S.room.id]; SV.lit[S.room.id] = 1; SV.lamp = S.room.id; p.state = 'sit'; p.x = o.x + 44; p.hp = p.maxHp; p.flasks = p.maxFl; p.sta = p.maxSta; p.coin = has('coin'); p.moss = 0; S.slain.clear(); S.foes = []; for (const f of S.room.foes) S.foes.push(makeFoe(f.id, f.x, f.y, f)); sfx(first ? 'match' : 'heal', first ? .9 : .4); if (first) { ring(o.x, o.y - 76, 300, 'acc', .9, 10); toast('Lamp lit'); } store(); checkFeats(); UI.open('lamp'); }
  else if (o.k === 'npc') UI.talk(v[0]); else if (o.k === 'note') { SV.read[v[0]] = 1; sfx('page', .7); UI.note(NOTES[v[0]]); checkFeats(); }
  else if (o.k === 'lever' || o.k === 'valve') { const f = v[0], on = SV.fl[f] = SV.fl[f] && o.k === 'valve' ? 0 : 1; sfx('lever', .9); if (o.k === 'lever') { sfx('gate', .7); toast('Somewhere, a gate opens'); } else { for (const q of S.room.planks) if (q.flag === f) q.y = q.y0 - (on ? 80 : 0); toast(on ? 'The rafts rise' : 'The rafts settle'); } store(); }
  else if (o.k === 'arch') { if (canPass(o.e)) { sfx('door', .4); go(o.e.to, o.e.ek); } else toast(HINT[o.e.need] || 'It will not open'); }
}
const LABEL = { lamp: 'Rest', npc: 'Talk', note: 'Read', lever: 'Pull', valve: 'Turn', arch: 'Enter' };
const usable = o => LABEL[o.k] && !(o.k === 'npc' && TALK[o.v[0]].when && !TALK[o.v[0]].when()) && !(o.k === 'lever' && SV.fl[o.v[0]]);

// what you hear now and then, far off
const CALLS = { // small sounds of each place: [sound, loudness, speed]
  shore: [['gull', .16, 1], ['rope', .1, .8], ['horn', .05, .8], ['wood', .1, .7]], bell: [['bell', .1, .7], ['gull', .1, .9], ['flag', .1, .9], ['gate', .06, .7]], marsh: [['frog', .22, 1], ['frog', .16, .8], ['chirp', .12, 1], ['bubble', .14, .7], ['geese', .06, .9]], wreck: [['gull', .16, .9], ['rope', .16, .6], ['groan', .1, .5], ['chain', .08, .7]],
  storm: [['thunder', .3, 1], ['chain', .12, .7], ['horn', .08, .6], ['flag', .16, .8], ['rope', .12, .7]], warren: [['drip', .3, 1], ['drip', .2, .8], ['v_squeak', .07, 1.3], ['groan', .06, .6]], salt: [['tapping', .1, .8], ['pick', .1, .6], ['crumble', .08, .7], ['hit_stone', .07, .6]], kiln: [['anvil', .08, .6], ['sizzle', .12, .8], ['crackle', .16, .9], ['v_fire', .08, .8]],
  kelp: [['bubble', .18, .7], ['bubble', .14, 1], ['groan', .07, .4], ['drip', .12, .5]], ink: [['page', .2, .8], ['typing', .1, .9], ['ui_shut', .12, .7], ['ui_write', .12, .8]], glass: [['ice', .12, 1.4], ['chirp', .08, 1.3], ['clink', .12, .9], ['clink', .08, 1.3]], frost: [['ice', .2, .8], ['ice', .14, .6], ['v_howl', .06, .8], ['crumble', .06, .6]],
  bone: [['bone', .16, .7], ['gull', .1, .7], ['teeth', .1, .8], ['rope', .08, .5]], garden: [['chirp', .2, 1], ['chirp', .14, 1.2], ['v_bee', .1, 1], ['apple', .1, .9]], court: [['tick', .12, .8], ['door', .08, .6], ['gavel', .08, .7], ['v_cough', .04, .9]], deep: [['bubble', .12, .4], ['bell', .08, .35], ['groan', .1, .35], ['horn', .05, .4]],
  vesper: [['popper', .12, .9], ['laugh', .08, .8], ['bell', .06, 1.2], ['cheer', .05, .8], ['clink', .08, 1.1]], autumn: [['crow', .16, .9], ['leaf', .16, .8], ['apple', .14, .8], ['v_owl', .08, .9]], moor: [['v_sheep', .09, .9], ['crow', .1, .6], ['v_howl', .05, .7], ['hit_twig', .08, .8]], loom: [['snip', .14, .8], ['ratchet', .1, .9], ['hit_cloth', .08, .8], ['tick', .08, 1.3]],
  coral: [['bubble', .18, .9], ['bubble', .12, 1.3], ['bell', .06, .6], ['clink', .06, .7]], opera: [['cheer', .07, .7], ['laugh', .06, .6], ['v_cough', .06, 1], ['v_timpani', .08, .8], ['rope', .1, .8]], gear: [['chuff', .12, .8], ['ratchet', .12, .8], ['stamp', .14, .7], ['sizzle', .08, 1.2], ['tick', .1, .8]], white: [['flag', .14, .9], ['donkey', .05, .8], ['sand', .14, .7], ['v_goat', .05, .8]] };

/* ---------- simulation ---------- */
function camClamp(z) { if (S.arena) return; const R = S.room, h = view.w / 2 / z; cam.x = R.w + EDGE * 2 < h * 2 ? R.w / 2 : clamp(cam.x, h - EDGE, R.w - h + EDGE); const lo = R.top + 440 / z, hi = R.bot + 40 - 280 / z; cam.y = lo > hi ? hi : clamp(cam.y, lo, hi); }
function simulate(dt) {
  if (S.stop > 0) { S.stop -= dt; return; }
  if (S.slow > 0) { S.slow -= dt; dt *= .32; }
  S.time += dt; S.modeT += dt; msgT -= dt; input.tick(dt); S.saltT -= dt; if (S.mode === 'play' || S.mode === 'fight') SV.time += dt; if (big) { big.t += dt; if (big.t > 4) big = null; } if (S.got) { S.got.t += dt; if (S.got.t > 3.6) S.got = null; }
  S.red = Math.max(0, S.red - dt * 2.6); S.flash = Math.max(0, S.flash - dt * 2); S.fade = Math.max(0, S.fade - dt * 2.4); S.fadeIn = Math.max(0, (S.fadeIn || 0) - dt * 2.4); if (S.mode === 'title') { tickTitle(dt); return; }
  if (S.tr) { S.tr.t += dt; if (S.tr.t > .24) { const q = S.tr; loadRoom(q.id, q.key, q.at); S.tr = null; S.fadeIn = 1; store(); } return; }
  if (S.warp) { const q = S.warp; S.warp = null; S.slain.clear(); if (q) { const [a, b, c] = lamp0(); go(a, b, c); } }
  const two = S.bosses.some(b => b.phase === 2 && b.phT > .8); S.pk += ((two ? 1 : 0) - S.pk) * Math.min(1, dt * (two ? 5 : 3)); S.inv = S.room.d.r === 'deep' || (S.room.d.r === 'court' && S.pk > .5) ? 1 : 0;
  tickRoom(dt); const p = S.p; for (const b of S.foes) tickFoe(b, dt); S.foes = S.foes.filter(b => b.def.boss || b.state !== 'dead' || b.deadT < 1.1); tickPlayer(dt); if (S.mode === 'title') return; tickShots(dt); tickFx(dt);
  for (let i = S.motes.length - 1; i >= 0; i--) { const m = S.motes[i]; m.t += dt; if (m.t > .45) { const a = Math.atan2(p.y - 45 - m.y, p.x - m.x), v = 500 + m.t * 900; m.vx = Math.cos(a) * v; m.vy = Math.sin(a) * v; } else m.vy += 900 * dt; m.x += m.vx * dt; m.y += m.vy * dt; if (m.t > .45 && Math.hypot(p.x - m.x, p.y - 45 - m.y) < 26 || m.t > 3) { S.motes.splice(i, 1); if (i % 3 === 0) sfx('salt', .16, 1.3); } }
  if (p.hp > 0 && p.hp < p.maxHp * .28 && S.mode !== 'title' && (S.beat = (S.beat ?? 0) - dt) < 0) { S.beat = .7 + p.hp / p.maxHp * 1.6; sfx('beat', .5); } // the heart is heard when little of it is left
  S.near = null; S.call = (S.call ?? 5) - dt; if (S.call < 0) { S.call = rnd(5, 13); const c = CALLS[S.room.d.r]; if (c && S.mode === 'play') { const [k, v, r] = pick(c); sfx(k, v * rnd(.6, 1), r * rnd(.9, 1.12), p.x + rnd(-700, 700)); } }
  if (S.mode === 'fight' && p.state !== 'dead') { const o = S.room.objs.find(o => o.k === 'wake' && !o.gone); if (o && Math.abs(o.x - p.x) < 40 && p.y > o.y - 90) takeWake(o); } // salt lost to a lord can be won back while fighting it
  if ((S.mode === 'play') && p.state !== 'dead') {
    let q = 62; for (const o of S.room.objs) { const d = Math.abs(o.x - p.x); if (o.k === 'item' && !SV.fl[o.f] && d < 30 && Math.abs(o.y - p.y) < 74) { give(...o.v); SV.fl[o.f] = 1; emit(18, { x: o.x, y: o.y - 24, v: 240, c: 'acc', g: 0 }); store(); } else if (o.k === 'wake' && !o.gone && d < 36 && Math.abs(o.y - p.y) < 90) { takeWake(o); break; } else if (d < q && Math.abs(o.y - p.y) < 40 && usable(o)) { q = d; S.near = o; } }
    if (S.near && p.ground && p.state === 'free' && input.peek('down')) { input.take('down'); interact(S.near); } if (input.take('swap')) { const L = Object.keys(SV.bag).filter(k => SV.bag[k] > 0); if (L.length) { SV.quick = L[(L.indexOf(SV.quick) + 1) % L.length]; toast(USE[SV.quick].n); sfx('ui_move', .7); } } if (input.take('map')) UI.open('map'); if (input.take('bag')) UI.open('gear');
    for (const k in S.room.exits) { const e = S.room.exits[k]; if (e.side === 'D') continue; const L = e.side === 'L'; if ((S.arena ? (L ? p.x <= 44 && input.held.left : p.x >= ARENA - 44 && input.held.right) : (L ? p.x < -14 : p.x > S.room.w + 14)) && p.y < e.y + 30 && p.y > e.y - 190) { if (canPass(e)) go(e.to, e.ek); else { p.x = L ? 30 : S.room.w - 30; if (msgT < 1) toast(HINT[e.need] || 'Closed'); } break; } }
    if (!S.arena) p.x = clamp(p.x, -30, S.room.w + 30); if (p.y > S.room.bot + 700) { p.x = p.safe.x; p.y = p.safe.y; p.vy = 0; }
  }
  if (S.mode === 'fight') S.clock += dt;
  if (S.mode === 'intro') { if (S.modeT > .6 && !S.boss.called) { S.boss.called = 1; cry(S.boss); } if (S.modeT > .5 && input.any()) S.modeT = 9; if (S.modeT > 2.3) { for (const b of S.bosses) { b.state = 'wait'; b.wait = .9; } setMode('fight'); input.clear(); } }
  else if (S.mode === 'dead') { if (S.modeT > 3.4 || (S.modeT > 1.2 && input.any())) respawn(); }
  else if (S.mode === 'won' && S.modeT > 3.6) afterWin();
  const q = S.p, z0 = S.arena ? 0 : 1;
  if (S.arena) {
    const b = S.boss, alive = S.bosses.filter(x => x.state !== 'dead'), bx = alive.length ? alive.reduce((a, x) => a + x.x, 0) / alive.length : q.x, m = b ? lerp(q.x, bx, .5) : q.x, d = b ? Math.max(...S.bosses.map(x => Math.abs(q.x - x.x))) : 300, half = view.w / 2, on = S.mode === 'intro' && S.modeT < 1.9; const tz = on ? 1.18 : clamp(view.w / (d + 520), .84, 1.12), tx = on ? b.x - 60 : m;
    cam.z += (tz - cam.z) * dt * 2.4; const lim = Math.min(800, half / cam.z - 40); cam.x += (clamp(tx, lim, ARENA - lim) - cam.x) * Math.min(1, dt * 4.5); cam.y = 600; cam.p = 600;
  } else { S.look = (S.look || 0) + (clamp(q.vx / 292, -1, 1) * 110 + q.face * 40 - (S.look || 0)) * Math.min(1, dt * 1.8); cam.z += ((VISTA[S.room.id] && Math.abs(q.x - S.room.w / 2) < 900 ? .9 : 1.06) - cam.z) * dt * (VISTA[S.room.id] ? 1.1 : 3); cam.p = 440; cam.x += (q.x + S.look - cam.x) * Math.min(1, dt * 5); cam.y += (q.y - 50 + (q.vy > 700 ? 90 : 0) - cam.y) * Math.min(1, dt * (q.ground ? 5 : 3.4)); camClamp(cam.z); }
  cam.shake = Math.max(0, cam.shake - cam.shake * dt * 9 - dt); cam.sx = rnd(-1, 1) * cam.shake; cam.sy = rnd(-1, 1) * cam.shake * .7;
}
/* the title screen walks slowly through the regions */
function tickTitle(dt) { S.titleT = (S.titleT || 0) + dt; const L = ['shore', 'marsh', 'glass', 'kelp', 'bone', 'frost', 'garden', 'kiln', 'storm', 'court'], i = Math.floor(S.titleT / 9) % L.length; if (S.titleReg !== L[i]) { S.titleReg = L[i]; S.fadeIn = 1; S.room = { reg: REGIONS[L[i]], d: { r: L[i] }, objs: [] }; } cam.x = 800 + Math.sin(S.titleT * .06) * 260; cam.y = cam.p = 600; cam.z = 1; if (S.p) { const p = S.p; p.x = 980; p.y = FLOOR; tickPlayer(dt); tickFx(dt); } }

/* ---------- drawing ---------- */
function render() {
  if (S.scene) return endScene();
  const reg = S.room.d.r, [a, b] = REGIONS[reg].pal; PAL = {}; for (const k in a) PAL[k] = S.pk < .01 || !b[k] ? a[k] : mix(a[k], b[k], S.pk); S.pal = PAL;
  g.setTransform(view.k, 0, 0, view.k, 0, 0); g.globalAlpha = 1; drawShore(reg, S.time); drawWeather(S.time, 0);
  if (S.mode === 'title') { fog(.4, .3, 440); reflect(() => drawPlayer()); layer(1, () => { drawRipples(S.time); drawPlayer(); drawFx(); }); drawWeather(S.time, 1); vignette(); finish(); fade(); return; }
  if (S.arena) { fog(.4, .3, 450);
    if (REGIONS[reg].cave || REGIONS[reg].deepsea) { const q = g.createLinearGradient(0, FLOOR - 50, 0, 720); q.addColorStop(0, css(PAL.water, 0)); q.addColorStop(.32, css(PAL.water, .85)); q.addColorStop(1, css(mix(PAL.water, PAL.land, .5))); g.fillStyle = q; g.fillRect(0, FLOOR - 50, view.w, 200); }
    drawStage(S.room); reflect(drawActors); layer(1, () => { for (const [e, w] of [[S.p, 26], ...S.foes.map(b => [b, b.bw * 1.2])]) { const h = clamp(1 - (FLOOR - e.y) / 420, .25, 1); if (e.y > FLOOR + 30) continue; g.fillStyle = css(mix(PAL.water, S.inv ? [0, 0, 0] : PAL.ink, .6), .6 * h * (e.alpha ?? 1)); g.beginPath(); g.ellipse(e.x, FLOOR + 3, w * h, 5 * h, 0, 0, TAU); g.fill(); } drawRipples(S.time); });
    layer(1, () => { arenaDoors(); for (const o of S.room.objs) if (o.k === 'arch' || o.k === 'wake') drawObj(o, 0); drawActors(); drawFx(); S.foes.forEach(drawGlint); S.foes.forEach(critMark); });
  } else { fog(.3, .2, 520); if (!S.room.art?.inside) drawVista(S.room); drawNear(S.room); fog(.7, .22, 600); layer(1, () => { drawWall(S.room); if (S.room.art?.inside) drawVista(S.room); S.room.objs.forEach((o, i) => { if (o.k !== 'npc' && o.k !== 'item' && Math.abs(o.x - cam.x) < view.w * .75) drawObj(o, i); }); drawRoom(S.room); drawLife(S.room); drawEdges(S.room); S.room.objs.forEach((o, i) => { if ((o.k === 'npc' || o.k === 'item') && Math.abs(o.x - cam.x) < view.w * .7) drawObj(o, i); }); drawActors(); drawFx(); for (const m of S.motes) { disc(m.x, m.y, 5, css(PAL.acc, .4)); disc(m.x, m.y, 2.6, css(PAL.bone)); } S.foes.forEach(drawGlint); S.foes.forEach(critMark); if (S.near && !UI.cur) prompt(); }); }
  drawLight(); if (!S.room.art?.inside) drawWeather(S.time, 1); if (S.arena) stageFront(S.room); else foreground(S.room); vignette(); finish();
  if (S.red > 0) { const q = g.createRadialGradient(view.w / 2, 360, 260, view.w / 2, 360, view.w * .62); q.addColorStop(0, 'rgba(160,0,20,0)'); q.addColorStop(1, `rgba(150,0,18,${S.red * (S.calmFx ? .25 : .55)})`); g.fillStyle = q; g.fillRect(0, 0, view.w, 720); }
  if (S.flash > 0) { g.fillStyle = css(PAL.sun, S.flash * (S.calmFx ? .25 : .8)); g.fillRect(0, 0, view.w, 720); } if (!UI.cur) hud(); fade();
}
function fade() { const q = Math.max(S.tr ? S.tr.t / .24 : 0, S.fadeIn || 0, S.fade * .9); if (q > 0) { g.fillStyle = `rgba(12,4,8,${Math.min(1, q)})`; g.fillRect(0, 0, view.w, 720); } }
function reflect(fn) { const keep = PAL, wash = {}; for (const k in PAL) wash[k] = mix(PAL[k], PAL.water, .74); g.save(); g.beginPath(); g.rect(0, FLOOR + 2 + cam.sy, view.w, 200); g.clip(); g.translate(0, FLOOR + 3); g.scale(1, -.52); g.translate(0, -FLOOR - 3); PAL = wash; layer(1, fn); g.restore(); PAL = keep; }
function drawActors() { const plain = PAL !== S.pal; for (const b of S.foes) if (plain || b.alpha < .03) drawFoe(b); else rimmed(b.x, b.y, Math.max(b.rig.H * 1.5, b.bw * 2.4) + (b.rig.wl || 0), b.rig.H * 1.75 + (b.rig.wl || 0), () => drawFoe(b), S.inv ? PAL.acc : PAL.sun, .7); drawShots(); if (plain || !S.p) drawPlayer(); else rimmed(S.p.x, S.p.y, 190, 200, () => drawPlayer(), S.inv ? PAL.sky1 : PAL.sun, .9); }
function arenaDoors() { for (const k in S.room.exits) { const e = S.room.exits[k]; if (e.side === 'D') continue; const x = e.side === 'L' ? 0 : ARENA, I = css(PAL.land), f = e.side === 'L' ? -1 : 1; g.fillStyle = I; g.fillRect(f < 0 ? -500 : ARENA, -900, 500, 1600); g.fillRect(x - 26, 300, 52, 304); poly([[x - 40, 300], [x, 250], [x + 40, 300]], I); if (S.mode !== 'play') for (let i = 0; i < 5; i++) line(x - f * (30 + i * 9), 604, x - f * (30 + i * 9), 380, 4, css(PAL.acc, .5)); else disc(x - f * 36, 440, 7 + Math.sin(S.time * 4), css(PAL.acc)); } }
function critMark(b) { if (b.state !== 'stag') return; const y = b.y - b.rig.H * .5, r = (b.def.boss ? 13 : 9) + 4 * Math.sin(S.time * 9); g.fillStyle = css(PAL.acc); g.strokeStyle = css(PAL.bone); g.lineWidth = 3; g.beginPath(); g.moveTo(b.x, y - r); g.lineTo(b.x + r, y); g.lineTo(b.x, y + r); g.lineTo(b.x - r, y); g.closePath(); g.fill(); g.stroke(); }
function drawNpc(o) { const T0 = TALK[o.v[0]]; if (T0.when && !T0.when()) return; const b = o.b ??= { x: o.x, y: o.y, face: 1, rig: { H: T0.small ? 64 : T0.big ? 128 : 94, wl: 50 }, pose: { ...M.idle }, home: o.x, vx: 0, look: T0.look, def: { look: T0.look }, aggro: 0 }; if (S.p && Math.abs(S.p.x - b.x) < 260) b.face = Math.sign(S.p.x - b.x) || 1; b.pose = folkPose(T0.look, o.x); if (PAL !== S.pal) drawMan(b); else rimmed(b.x, b.y, b.rig.H * 2, b.rig.H * 2.4, () => drawMan(b), S.inv ? PAL.acc : PAL.sun, .7); }
const FACE = '"Grenze Gotisch","Old English Text MT",serif', FACE2 = '"Alegreya Sans","Segoe UI",sans-serif';
function text(s, x, y, size, c, al = 'left', face = FACE, wt = 500) { g.font = `${wt} ${size}px ${face}`; g.textAlign = al; g.fillStyle = c; g.fillText(s, x, y); }

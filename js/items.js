'use strict';
// Weapons, charms, arts, consumables and movement powers. Pure tables plus the code that reads them.

/* ---------- player poses shared by every weapon ---------- */
const p0 = {
  idle: pose({ ln: .12, hy: .02, ax: .5, ay: .62, bx: -.2, by: .75, w: .75 }),
  jump: pose({ ln: .2, fx: .16, fy: .16, gx: -.12, gy: .05, w: .3, bx: -.6, by: .2 }),
  fall: pose({ ln: .05, fx: .14, fy: .06, gx: -.18, gy: .12, w: 1.2, bx: -.7, by: -.1 }),
  cling: pose({ ln: -.1, fx: .2, fy: .12, gx: .18, gy: .02, ax: .7, ay: -.5, w: 2.6, bx: .6, by: .1 }),
  dash: pose({ ln: .9, hy: .1, ax: -.6, ay: .3, w: -1.3, fx: -.1, fy: .18, gx: -.34, gy: .14, bx: -.7, by: .2 }),
  sit: pose({ ln: .22, hy: .27, hd: .25, ax: .5, ay: .7, bx: .3, by: .8, w: 1.5, fx: .26, gx: .16 }),
  tuck: pose({ ln: .95, hy: .2, hd: .5, ax: .5, ay: .5, bx: .4, by: .5, fx: .12, fy: .16, gx: .02, gy: .18, w: 2.4 }),
  up: pose({ ln: -.12, ax: -.15, ay: -.75, w: 3.8, fx: .16, gx: -.16 }),
  down: pose({ ln: .42, hy: .05, hx: .05, ax: .9, ay: .35, w: 1.05, fx: .3, gx: -.18, bx: -.6, by: .3 }),
  low: pose({ ln: .3, hy: .06, ax: -.45, ay: .7, w: -.7, fx: .2, gx: -.2 }),
  rise: pose({ ln: .1, ax: .8, ay: -.45, w: 2.3, fx: .24, gx: -.22, bx: -.7, by: .4 }),
  cock: pose({ ln: -.05, hy: .08, ax: -.5, ay: .1, w: 1.55, fx: .22, gx: -.24, bx: .6, by: .1 }),
  stab: pose({ ln: .5, hy: .09, hx: .08, ax: 1, ay: .05, w: 1.57, fx: .42, gx: -.3, bx: -.8, by: .1 }),
  back: pose({ ln: .1, hy: .06, ax: -.7, ay: .35, w: -1.4, fx: .2, gx: -.24, bx: .5, by: .2 }),
  wide: pose({ ln: .35, hy: .07, hx: .05, ax: .95, ay: .1, w: 1.8, fx: .34, gx: -.24, bx: -.7, by: .1 }),
  high: pose({ ln: -.25, hy: .07, ax: -.25, ay: -.85, w: 4.15, fx: .22, gx: -.2, bx: .5, by: -.3 }),
  smash: pose({ ln: .7, hy: .14, hx: .08, ax: .9, ay: .55, w: .95, fx: .4, gx: -.26, bx: -.7, by: .1 }),
  guard: pose({ ln: -.05, hy: .04, ax: .62, ay: -.15, w: 2.75, bx: .5, by: .1, fx: .2, gx: -.2 }),
  drink: pose({ ln: -.12, hd: -.35, ax: .3, ay: .8, w: .5, bx: .42, by: -.12 }),
  toss: pose({ ln: .35, hy: .04, ax: .2, ay: .7, w: .5, bx: .95, by: -.1, fx: .26, gx: -.2 }),
  cast: pose({ ln: -.2, hd: -.2, ax: .4, ay: -.85, w: 3, bx: -.4, by: -.6, fx: .16, gx: -.16 }),
  hurt: pose({ ln: -.45, hd: -.3, hy: .06, ax: .3, ay: .4, w: .4, bx: .5, by: .3, fx: .26, gx: -.1 }),
  dead: pose({ ln: 1.35, hy: .4, hd: .3, ax: .8, ay: .2, w: 1.45, bx: .5, by: .5, fx: -.1, gx: -.36 }),
  plunge: pose({ ln: .3, hy: .02, ax: .4, ay: .5, w: .12, fx: .1, fy: .2, gx: -.14, gy: .16, bx: .3, by: .4 }),
};
// one swing: wind-up, strike, recovery (c = when the next action may start)
const mv = (a, b, w, t, rec, c, dmg, poi, v, o = {}) => [{ d: w, p: p0[a], k: Math.max(18, 3.2 / w), v: v * .2 }, { d: t, p: p0[b], k: 48, v, hit: [o.b ?? 0, 1, o.lo ?? 0, o.hi ?? 125], dmg, poi, snd: o.snd || 'swing', vol: o.vol, fin: o.fin, fn: o.fn }, { d: rec, p: p0[b], canc: c, k: 10 }];
const heavy = (o = {}) => [{ d: o.w || .3, p: p0[o.a || 'high'], k: 18 }, { d: .7, p: p0[o.a || 'high'], k: 18, charge: 1 }, { d: o.t || .11, p: p0[o.z || 'smash'], k: 48, v: o.v ?? 420, hit: [o.b ?? -10, 1.12, 0, 135], dmg: o.dmg || 28, poi: o.poi || 22, hv: 1, snd: 'heavy', fn: e => { if (e.charge > .5) sfx('crit', .4, 1.5); o.fn?.(e); } }, { d: o.r || .42, p: p0[o.z || 'smash'], canc: o.c || .24, k: 9, fn: e => { splash(e.x + e.face * 80, 8, 420, e.y); o.land?.(e); } }];
const MOVES = {
  sword: { sta: 13, light: [mv('up', 'down', .1, .09, .24, .06, 11, 6, 260), mv('low', 'rise', .09, .09, .25, .07, 12, 6, 260, { hi: 140 }), mv('cock', 'stab', .16, .1, .34, .2, 18, 12, 560, { snd: 'heavy', vol: .8, fin: 1 })], heavy: heavy() },
  great: { sta: 21, light: [mv('high', 'smash', .27, .11, .36, .16, 25, 17, 300, { snd: 'heavy', hi: 150 }), mv('back', 'wide', .24, .13, .38, .18, 24, 16, 320, { snd: 'heavy', b: -30 }), mv('low', 'rise', .26, .13, .5, .3, 32, 22, 380, { snd: 'heavy', hi: 170, fin: 1 })], heavy: heavy({ w: .42, dmg: 46, poi: 38, r: .56, c: .36 }) },
  twin: { sta: 8, light: [mv('up', 'down', .06, .06, .16, .02, 6, 3, 240), mv('low', 'rise', .05, .06, .16, .02, 6, 3, 240), mv('back', 'wide', .06, .06, .16, .02, 7, 3, 260), mv('up', 'down', .05, .06, .16, .02, 7, 3, 260), mv('cock', 'stab', .1, .09, .3, .18, 14, 8, 620, { fin: 1 })], heavy: heavy({ w: .16, a: 'cock', z: 'stab', v: 900, dmg: 20, poi: 14, r: .3, c: .16 }) },
  spear: { sta: 13, light: [mv('cock', 'stab', .13, .08, .24, .08, 11, 6, 320, { lo: 15, hi: 100 }), mv('cock', 'stab', .1, .08, .24, .08, 11, 6, 360, { lo: 15, hi: 100 }), mv('back', 'wide', .15, .12, .36, .2, 17, 12, 200, { b: -60, fin: 1 })], heavy: heavy({ a: 'cock', z: 'stab', v: 1150, dmg: 26, poi: 20, t: .13 }) },
  scythe: { sta: 16, light: [mv('back', 'wide', .17, .13, .28, .1, 15, 8, 160, { b: -70 }), mv('high', 'smash', .17, .11, .28, .12, 17, 9, 220, { b: -30, hi: 160 }), mv('low', 'rise', .18, .15, .4, .22, 24, 14, 240, { b: -90, hi: 170, fin: 1, snd: 'heavy' })], heavy: heavy({ a: 'back', z: 'wide', dmg: 30, b: -110, t: .16 }) },
  hammer: { sta: 22, light: [mv('high', 'smash', .3, .1, .4, .2, 24, 24, 260, { snd: 'heavy', hi: 150 }), mv('low', 'rise', .24, .12, .46, .26, 27, 26, 300, { snd: 'heavy', hi: 170, fin: 1 })], heavy: heavy({ w: .46, dmg: 44, poi: 52, r: .6, c: .4, land: e => { shake(8); sfx('slam', .8, 1, e.x); } }) },
  whip: { sta: 12, light: [mv('up', 'down', .16, .1, .24, .1, 10, 4, 0, { lo: 10, hi: 110 }), mv('back', 'wide', .14, .1, .24, .1, 10, 4, 0, { lo: 10, hi: 100 }), mv('high', 'smash', .2, .1, .38, .22, 19, 11, 0, { fin: 1, snd: 'heavy', hi: 150 })], heavy: heavy({ w: .34, dmg: 27, poi: 18, v: 0, a: 'back', z: 'wide', b: -120, t: .18 }) },
  claw: { sta: 9, light: [mv('back', 'wide', .06, .07, .15, .02, 7, 5, 420), mv('up', 'down', .06, .07, .15, .02, 7, 5, 420), mv('low', 'rise', .07, .08, .17, .04, 9, 6, 440), mv('cock', 'stab', .12, .1, .34, .2, 18, 16, 760, { fin: 1 })], heavy: heavy({ w: .24, a: 'low', z: 'rise', dmg: 26, poi: 30, v: 560 }) },
};
const wave = (e, o) => S.shots.push({ kind: 'tide', mine: 1, x: e.x + e.face * 50, y: e.y, fy: e.y, vx: e.face * 860, dmg: 20, poi: 10, l: 1.1, r: 34, h: 90, t: 0, ...o });
const power = () => stat('dmg') * wepMul();
/* wl blade length, reach in pixels, m damage, s swing speed, look drawn by drawWeapon, on = status per hit */
const WEAPONS = {
  grave: { n: 'Gravetide', f: 'sword', wl: 62, reach: 104, m: 1, look: 'sword', d: 'The blade you washed up with. Honest at everything.' },
  moon: { n: 'Moonrazor', f: 'sword', wl: 66, reach: 106, m: 1.04, look: 'curve', d: 'Charged heavies throw a crescent of light.', hv: e => { if (e.charge > .5) S.shots.push({ kind: 'crescent', mine: 1, x: e.x + e.face * 60, y: e.y - 50, fy: e.y, vx: e.face * 820, dmg: 24 * power(), poi: 10, r: 30, t: 0, l: 1 }); } },
  quill: { n: "Archivist's Quill", f: 'sword', wl: 60, reach: 98, m: .96, look: 'quill', d: 'The last cut of a combo flicks three ink feathers.', fin: e => { for (const a of [-.16, 0, .16]) S.shots.push({ kind: 'feather', mine: 1, x: e.x + e.face * 40, y: e.y - 54, fy: e.y + 60, vx: e.face * 860 * Math.cos(a), vy: 860 * Math.sin(a), dmg: 7 * power(), poi: 3, r: 18, t: 0, l: .8 }); } },
  great: { n: 'Drowned Greatsword', f: 'great', wl: 88, reach: 132, m: 1, look: 'great', d: 'Slow, wide and final.' },
  king: { n: "King's Low Tide", f: 'great', wl: 92, reach: 136, m: 1.06, look: 'king', d: "Morrow's sword. Heavies send a wave ahead of them.", hv: e => wave(e, { dmg: 26 * power() * (1 + e.charge) }) },
  gut: { n: 'Gutting Knives', f: 'twin', wl: 36, reach: 80, m: 1, look: 'knives', on: { bleed: 9 }, d: 'Fast pair. Repeated cuts open a bleed.' },
  shears: { n: 'Kiln Shears', f: 'twin', wl: 40, reach: 84, m: .96, look: 'shears', on: { burn: 1 }, d: 'Still hot. Sets things alight.' },
  heron: { n: 'Heronbill', f: 'spear', wl: 104, reach: 158, m: 1, look: 'spear', d: "Sister Heron's patience, at arm's length." },
  spike: { n: 'Saltspike', f: 'spear', wl: 98, reach: 150, m: 1.02, look: 'spike', d: 'Every third blow raises a pillar of salt.', fin: e => S.shots.push({ kind: 'geyser', mine: 1, x: e.x + e.face * 170, y: e.y, fy: e.y, wait: .12, w: 40, dmg: 16 * power(), poi: 12, t: 0, l: .62 }) },
  reed: { n: 'Reedcutter', f: 'scythe', wl: 86, reach: 128, m: 1, look: 'scythe', d: 'Sweeps in front of you and behind you.' },
  widow: { n: "Widow's Sickle", f: 'scythe', wl: 80, reach: 122, m: .98, look: 'sickle', on: { frost: 14 }, d: 'Frost gathers on whatever it cuts and slows it.' },
  maul: { n: 'Bell Maul', f: 'hammer', wl: 74, reach: 108, m: 1, look: 'bell', d: 'Heavies toll, and the toll runs along the ground both ways.', land: e => { sfx('bell', .4, .6, e.x); for (const s of [-1, 1]) wave(e, { vx: s * 620, x: e.x + s * 40, h: 60, dmg: 15 * power(), l: .6 }); } },
  pick: { n: "Foreman's Pick", f: 'hammer', wl: 72, reach: 106, m: .94, look: 'pick', poi: 1.45, d: 'Breaks guards and stances faster than anything else.' },
  oars: { n: 'Chain of Oars', f: 'whip', wl: 120, reach: 196, m: 1, look: 'chain', d: 'Hits from outside most arguments.' },
  line: { n: 'Lantern Line', f: 'whip', wl: 112, reach: 184, m: .95, look: 'lure', d: 'Each finishing lash leaves a hungry little light.', fin: e => S.shots.push({ kind: 'orb', mine: 1, x: e.x + e.face * 150, y: e.y - 60, fy: e.y, dmg: 15 * power(), poi: 6, r: 18, t: 0, l: 2.4 }) },
  crab: { n: 'Pincer Gauntlets', f: 'claw', wl: 30, reach: 76, m: 1, look: 'claw', d: 'Fists, more or less. Parries deal stagger to match.', parry: 1.6 },
  teeth: { n: "Hound's Teeth", f: 'claw', wl: 32, reach: 78, m: .92, look: 'teeth', on: { bleed: 6, burn: .4 }, d: 'Every fourth blow gives a little life back.', fin: e => heal(4) },
  first: { n: 'The First Blade', f: 'sword', wl: 72, reach: 116, m: 1.12, look: 'first', d: 'It remembers every hand. All of them were yours.' },
};

/* ---------- charms: c notches, then plain stats, then hooks ----------
   stats multiply unless they start with + in STAT0 (those add) */
const STAT0 = { dmg: 1, taken: 1, regen: 1, rollCost: 1, atkCost: 1, parryT: 1, artGain: 1, artDmg: 1, salt: 1, heavy: 1, fin: 1, poi: 1, crit: 1, healAmt: 1, healSpd: 1, spd: 1, air: 1, back: 1, status: 1, hpX: 1, staX: 1, hp: 0, sta: 0, flask: 0, soft: 0 };
const ADD = new Set(['hp', 'sta', 'flask', 'soft']);
const CHARMS = {
  ring: { n: 'Barnacle Ring', c: 1, hp: 25, d: '+25 health.' },
  eel: { n: 'Eel Tendon', c: 2, regen: 1.35, d: 'Stamina returns 35% faster.' },
  clam: { n: 'Razor Clam', c: 1, fin: 1.6, d: 'Combo finishers deal 60% more.' },
  anchor: { n: 'Anchor Shard', c: 2, heavy: 1.35, d: 'Heavy attacks deal 35% more damage and stagger.' },
  gull: { n: 'Gull Feather', c: 1, rollCost: .66, d: 'Rolls cost a third less.' },
  mirror: { n: 'Mirror Scale', c: 2, parryT: 1.4, d: 'Parry window is 40% longer.' },
  coin: { n: 'Drowned Coin', c: 2, d: 'Survive one killing blow between rests.' },
  leech: { n: 'Leech Kiss', c: 2, d: 'Critical hits restore 25 health.', crit: () => heal(25) },
  pearl: { n: 'Moon Pearl', c: 1, artGain: 1.5, d: 'Arts charge 50% faster.' },
  whelk: { n: 'Whelk Flask', c: 2, flask: 1, d: 'One more flask.' },
  thorn: { n: 'Urchin Heart', c: 1, d: 'Being struck sprays spines at whoever is near.', hurt: () => burst(150, 18) },
  tallow: { n: 'Tallow Finger', c: 2, d: 'Parries set the attacker alight.', parry: b => b && afflict(b, { burn: 5 }) },
  salt: { n: "Miser's Pouch", c: 1, salt: 1.3, d: 'Foes give 30% more salt.' },
  glass: { n: 'Glass Lung', c: 2, dmg: 1.3, taken: 1.3, d: 'Deal 30% more. Take 30% more.' },
  stone: { n: 'Ballast Stone', c: 2, taken: .8, spd: .93, d: 'Take 20% less, walk a little slower.' },
  swift: { n: 'Sandpiper Bone', c: 1, spd: 1.14, d: 'Move 14% faster.' },
  owl: { n: 'Fisher Owl Eye', c: 2, back: 1.4, d: 'Blows to the back deal 40% more.' },
  rust: { n: 'Rust Nail', c: 1, status: 1.6, d: 'Bleed, burn and frost build faster.' },
  last: { n: 'Last Candle', c: 2, d: 'Below a third of your health, deal 40% more.', mul: () => S.p.hp < S.p.maxHp / 3 ? 1.4 : 1 },
  full: { n: 'High Water Mark', c: 2, d: 'At full health, deal 25% more.', mul: () => S.p.hp >= S.p.maxHp - 1 ? 1.25 : 1 },
  sip: { n: 'Quick Cork', c: 1, healSpd: 1.45, d: 'Drink much faster.' },
  brew: { n: 'Kelp Brew', c: 1, healAmt: 1.3, d: 'Flasks heal 30% more.' },
  skim: { n: 'Skimming Stone', c: 1, d: 'Rolling through a blow restores stamina.', dodge: () => { S.p.sta = Math.min(S.p.maxSta, S.p.sta + 30); } },
  ghost: { n: 'Ghost Net', c: 2, d: 'Rolling through a blow leaves a net that hurts.', dodge: () => S.shots.push({ kind: 'orb', mine: 1, x: S.p.x, y: S.p.y - 40, fy: S.p.y, dmg: 22 * power(), poi: 8, r: 26, t: 0, l: 1.4, still: 1 }) },
  bell: { n: 'Cracked Handbell', c: 2, d: 'A parry tolls and strikes everything close.', parry: () => { sfx('bell', .3, 1.4); burst(230, 22); } },
  knuck: { n: 'Knucklebone', c: 1, poi: 1.3, d: 'Break stances 30% faster.' },
  fang: { n: 'Eel Fang', c: 2, crit: 1.4, d: 'Critical hits deal 40% more.' },
  wing: { n: "Harrier's Wing", c: 1, air: 1.45, d: 'Attacks in the air deal 45% more.' },
  hunger: { n: 'Hollow Tooth', c: 2, d: 'Kills restore 8 health.', kill: () => heal(8) },
  reaper: { n: 'Reaping Knot', c: 1, d: 'Kills charge your art.', kill: () => gain(14) },
  oath: { n: "Ansel's Oath", c: 1, hp: 15, taken: .92, d: 'Someone believed you would make it.' },
  ibb: { n: "Ibb's Rosary", c: 1, regen: 1.12, healAmt: 1.12, d: 'Worn smooth. Every small mercy is a little larger.' },
  tide: { n: 'Tidal Clock', c: 3, artDmg: 1.45, d: 'Arts deal 45% more.' },
  hoard: { n: 'Barrel Lid', c: 1, soft: 1, d: 'You drop only half your salt when you drown.' },
  crown: { n: 'Coral Circlet', c: 3, dmg: 1.18, regen: 1.15, d: 'It fits. You wish it did not.' },
  worm: { n: "Tobit's Bookmark", c: 1, artGain: 1.2, status: 1.2, d: 'He says you may return it whenever you finish.' },
  cat: { n: 'Cat Whisker', c: 0, spd: 1.05, rollCost: .9, d: 'Weighs nothing. Lands on its feet.' },
  seed: { n: 'Unopened Seed', c: 1, d: 'Slowly heals while nothing is hunting you.', tick: dt => { if (!S.foes.some(f => f.aggro && f.state !== 'dead') && !S.boss) heal(dt * 1.6, true); } },
  mast: { n: 'Splinter of Mast', c: 1, sta: 20, d: '+20 stamina.' },
  whale: { n: 'Whale Oil Heart', c: 3, hp: 60, d: '+60 health.' },
  berserk: { n: 'Red Weed', c: 2, d: 'Each blow you land without being hit adds 2% damage, up to 30%.', mul: () => 1 + Math.min(.3, (S.p.streak || 0) * .02) },
  counter: { n: 'Returned Favour', c: 2, d: 'For two seconds after a parry, deal 50% more.', parry: () => { S.p.favour = 2; }, mul: () => S.p.favour > 0 ? 1.5 : 1 },
  frugal: { n: 'Knotted Cord', c: 2, atkCost: .75, d: 'Attacks cost a quarter less stamina.' },
  ink: { n: 'Inkwell Stopper', c: 2, d: 'Arts splash ink that slows everything near.', art: () => near(320).forEach(b => afflict(b, { frost: 60 })) },
  moss: { n: 'Grave Moss', c: 1, d: 'Being hurt starts a slow heal for a third of it.', hurt: d => { S.p.moss = (S.p.moss || 0) + d / 3; }, tick: dt => { if (S.p.moss > 0) { const n = Math.min(S.p.moss, dt * 5); S.p.moss -= n; heal(n, true); } } },
  star: { n: 'Fallen Star', c: 3, d: 'Combo finishers call down a splinter of sky.', fin: e => S.shots.push({ kind: 'moon', mine: 1, x: e.x + e.face * 110, y: e.y, fy: e.y, wait: .28, w: 26, dmg: 24 * power(), poi: 8, t: 0, l: .78 }) },
  frost: { n: 'Rime Locket', c: 2, d: 'Your blows gather frost.', on: { frost: 7 } },
  ember: { n: 'Kiln Coal', c: 2, d: 'Your blows smoulder.', on: { burn: .5 } },
};
const ARTS = {
  tide: { n: 'Undertow', d: 'A wall of water, thrown low.', seq: [{ d: .34, p: p0.low, k: 16, inv: 1, snd: 'blink' }, { d: .14, p: p0.rise, k: 48, inv: 1, snd: 'splash', fn: e => { wave(e, { dmg: 60 * artP(), poi: 34, l: 1.6, r: 40, h: 130 }); splash(e.x + e.face * 60, 26, 640, e.y); shake(9); } }, { d: .36, p: p0.rise, inv: 1, k: 10 }] },
  toll: { n: "Osk's Toll", d: 'Three rings of sound, each one wider.', seq: [{ d: .3, p: p0.cast, k: 16, inv: 1 }, ...[150, 240, 330].map(r => ({ d: .3, p: p0.smash, k: 24, inv: 1, fn: e => { sfx('bell', .6, .5, e.x); burst(r, 26 * artP(), 18); shake(8); } }))] },
  quills: { n: 'Quillstorm', d: 'Nine feathers, one direction, no patience.', seq: [{ d: .24, p: p0.high, k: 18, inv: 1 }, ...[0, 1, 2].map(i => ({ d: .16, p: i % 2 ? p0.high : p0.stab, k: 34, inv: 1, snd: 'cast', fn: e => { for (const a of [-.12, 0, .12]) S.shots.push({ kind: 'feather', mine: 1, x: e.x + e.face * 30, y: e.y - 56, fy: e.y + 80, vx: e.face * 940 * Math.cos(a), vy: 940 * Math.sin(a), dmg: 11 * artP(), poi: 5, r: 18, t: 0, l: 1 }); } }))] },
  beam: { n: 'Borrowed Light', d: 'A lighthouse, briefly, in your hand.', seq: [{ d: .34, p: p0.cock, k: 16, inv: 1, snd: 'blink' }, { d: .75, p: p0.stab, k: 30, inv: 1, fn: e => S.shots.push({ kind: 'ray', mine: 1, x: e.x + e.face * 50, y: e.y - 52, fy: e.y, face: e.face, dmg: 12 * artP(), poi: 7, t: 0, l: .7 }) }, { d: .2, p: p0.idle, k: 14 }] },
  moon: { n: 'Moonfall', d: 'The sky falls on the nearest foe, four times.', seq: [{ d: .4, p: p0.cast, k: 14, inv: 1, snd: 'blink' }, { d: .5, p: p0.cast, k: 14, inv: 1, fn: e => { for (let i = 0; i < 4; i++) S.shots.push({ kind: 'moon', mine: 1, home: 1, x: foe()?.x ?? e.x + e.face * 160, y: e.y, fy: e.y, wait: .2 + i * .22, w: 36, dmg: 21 * artP(), poi: 10, t: 0, l: .7 + i * .22 }); } }] },
  spines: { n: 'Salt Orchard', d: 'Pillars of salt march forward.', seq: [{ d: .3, p: p0.high, k: 18, inv: 1 }, { d: .4, p: p0.smash, k: 40, inv: 1, snd: 'slam', fn: e => { for (let i = 0; i < 6; i++) S.shots.push({ kind: 'geyser', mine: 1, x: e.x + e.face * (80 + i * 74), y: e.y, fy: e.y, wait: .08 + i * .09, w: 38, dmg: 24 * artP(), poi: 12, t: 0, l: .58 + i * .09 }); } }] },
  lure: { n: 'Hungry Lights', d: 'Five lights that go looking for company.', seq: [{ d: .35, p: p0.cast, k: 16, inv: 1, snd: 'heal', vol: .5 }, { d: .3, p: p0.cast, k: 16, inv: 1, fn: e => { for (let i = 0; i < 5; i++) S.shots.push({ kind: 'orb', mine: 1, x: e.x + Math.cos(i * 1.3) * 50, y: e.y - 90 + Math.sin(i * 1.3) * 40, fy: e.y, dmg: 15 * artP(), poi: 6, r: 18, t: -i * .12, l: 3.4 }); } }] },
  flare: { n: 'Tallow Bloom', d: 'Fire all around. Everything keeps burning.', seq: [{ d: .4, p: p0.sit, k: 18, inv: 1, snd: 'tell' }, { d: .4, p: p0.cast, k: 40, inv: 1, snd: 'phase', vol: .5, rate: 1.6, fn: e => { burst(260, 34 * artP(), 22); near(260).forEach(b => afflict(b, { burn: 8 })); shake(12); emit(60, { x: e.x, y: e.y - 40, v: 620, c: 'fire', r: 8, l: .8, g: -300 }); } }] },
  frost: { n: 'Long Winter', d: 'Everything near you slows to a crawl.', seq: [{ d: .4, p: p0.cast, k: 16, inv: 1, snd: 'blink', rate: .7 }, { d: .35, p: p0.smash, k: 30, inv: 1, snd: 'break', fn: e => { burst(420, 22 * artP(), 12); near(420).forEach(b => afflict(b, { frost: 200 })); } }] },
  hands: { n: 'Paper Hands', d: 'Ink hands rise and hold a foe still while you work.', seq: [{ d: .35, p: p0.low, k: 16, inv: 1, snd: 'blink' }, { d: .3, p: p0.rise, k: 24, inv: 1, fn: e => { const b = foe(); if (b) { hurtFoe(b, 22 * artP(), 46, b.x, b.y - 60, true); afflict(b, { frost: 120 }); } } }] },
  gale: { n: 'Two Sisters', d: 'Dash through everything, twice.', seq: [{ d: .16, p: p0.cock, k: 24, inv: 1 }, ...[1, 2].flatMap(i => [{ d: .17, p: p0.stab, k: 50, inv: 1, v: 1900, snd: 'heavy', hit: [-120, 1, 0, 140], raw: () => 38 * artP(), dmg: 1, poi: 16, hv: 1 }, { d: .1, p: p0.cock, k: 40, inv: 1, fn: e => { const b = foe(); if (b) e.face = Math.sign(b.x - e.x) || e.face; } }])] },
  root: { n: 'Rosewater', d: 'No harm to anyone. Restores a third of your health.', seq: [{ d: .5, p: p0.sit, k: 14, inv: 1, snd: 'heal' }, { d: .4, p: p0.cast, k: 14, inv: 1, fn: e => { heal(e.maxHp * .34); emit(40, { x: e.x, y: e.y - 20, a: -PI / 2, sp: 1, v: 260, g: -100, c: 'acc', l: 1.1, w: 40 }); } }] },
};
const USE = {
  knife: { n: 'Throwing Hook', max: 20, d: 'Thrown straight. Light damage from far away.', fn: e => S.shots.push({ kind: 'feather', mine: 1, x: e.x + e.face * 30, y: e.y - 52, fy: e.y + 60, vx: e.face * 900, vy: 0, dmg: 13 * power(), poi: 4, r: 18, t: 0, l: .9 }) },
  oil: { n: 'Oil Pot', max: 10, d: 'Lobbed. Bursts and burns.', fn: e => S.shots.push({ kind: 'pot', mine: 1, x: e.x + e.face * 26, y: e.y - 70, fy: e.y + 400, vx: e.face * 520, vy: -360, dmg: 24 * power(), poi: 12, r: 24, t: 0, l: 3 }) },
  purse: { n: 'Salt Purse', max: 99, d: 'Spill it out for 400 salt.', fn: () => { getSalt(400); } },
  vial: { n: 'Tide Vial', max: 8, d: 'Fills your art at once.', fn: e => { e.art = 100; sfx('heal', .5, 1.3); } },
  whet: { n: 'Whetting Oil', max: 8, d: 'For a minute, deal 20% more.', fn: e => { e.whet = 60; sfx('crit', .5); } },
  moth: { n: 'Lamp Moth', max: 8, d: 'Follow it back to the lamp you last rested at. Keep your salt.', fn: () => { if (S.boss || S.run !== 'story') return toast('It will not leave you here'); S.warp = SV.lamp; } },
  bread: { n: 'Hard Bread', max: 8, d: 'Heals 40 over a few seconds.', fn: e => { e.moss = (e.moss || 0) + 40; e.bread = 1; } },
  root: { n: 'Bitterroot', max: 8, d: 'For a minute, take 20% less.', fn: e => { e.bark = 60; sfx('heal', .4, .8); } },
};
const POWERS = {
  weight: { n: "The Bell's Weight", d: 'Hold heavy in the air to fall like an anchor. Cracked floors give way.' },
  feather: { n: "Heron's Feather", d: 'Jump once more while in the air.' },
  claw: { n: "Pharos's Claw", d: 'Cling to walls, and jump away from them.' },
  step: { n: 'Salt Step', d: 'Roll in the air to dash.' },
  lung: { n: 'Drowned Lung', d: 'Walk through curtains of deep water.' },
};

/* ---------- reading the tables ---------- */
const owned = () => S.run === 'story' ? SV.worn : S.relics;
const has = c => owned().includes(c);
const pw = k => S.run !== 'story' || !!SV.pow[k];
let statCache = null;
function restat() { statCache = null; }
function stat(k) {
  if (!statCache) { statCache = { ...STAT0 }; for (const c of owned()) for (const s in STAT0) if (CHARMS[c][s] !== undefined && s in STAT0 && typeof CHARMS[c][s] === 'number') ADD.has(s) ? statCache[s] += CHARMS[c][s] : statCache[s] *= CHARMS[c][s]; if (S.mods?.brittle) statCache.hpX *= .5; if (S.mods?.heavyair) statCache.regen *= .7; }
  return statCache[k];
}
function hook(name, ...a) { for (const c of owned()) if (typeof CHARMS[c][name] === 'function') CHARMS[c][name](...a); }
const wep = () => WEAPONS[S.run === 'story' ? SV.wep : S.wep || 'grave'];
const wepLvl = () => S.run === 'story' ? SV.weps[SV.wep] || 0 : 0;
function wepMul() { let m = wep().m * (1 + wepLvl() * .13); if (S.run === 'story') m *= 1 + SV.st.edge * .05; for (const c of owned()) if (CHARMS[c].mul) m *= CHARMS[c].mul(); if (S.p?.whet > 0) m *= 1.2; return m * (S.boon?.dmg || 1); }
const artP = () => stat('artDmg') * (S.run === 'story' ? (1 + SV.st.tide * .07) * (1 + wepLvl() * .08) : S.boon?.dmg || 1);
const near = r => S.foes.filter(b => b.state !== 'dead' && Math.abs(b.x - S.p.x) < r + b.bw && Math.abs(b.y - S.p.y) < 230);
function burst(r, d, poi = 8) { const p = S.p; ring(p.x, p.y - 50, r, 'acc', .4, 9); near(r).forEach(b => hurtFoe(b, d, poi, b.x, p.y - 60, false)); }
function heal(n, quiet) { const p = S.p; if (p.state === 'dead' || S.mods?.noheal) return; p.hp = Math.min(p.maxHp, p.hp + n); if (!quiet) emit(10, { x: p.x, y: p.y - 40, a: -PI / 2, sp: .8, g: -200, v: 140, c: 'acc', w: 20, h: 30, l: .8 }); }

/* ---------- weapon drawings, in the hand, along the blade ---------- */
function drawWeapon(look, J, gl) {
  const gx = J.a.x, gy = J.a.y, X = J.wx, Y = J.wy, L = Math.hypot(J.tx - gx, J.ty - gy), I = css(PAL.ink), B = gl || css(PAL.bone), A = css(PAL.acc), D = css(PAL.dim);
  const at = (l, s = 0) => [gx + X * l - Y * s, gy + Y * l + X * s], arc = (pts, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length; i += 2) g.quadraticCurveTo(...pts[i], ...pts[i + 1]); g.closePath(); g.fill(); };
  const hilt = (w = 7) => { line(...at(-11), ...at(0), 4, I); line(...at(0, -w), ...at(0, w), 3.4, I); };
  switch (look) {
    case 'curve': arc([at(0, 3), at(L * .6, 10), at(L, -8), at(L * .5, 2), at(0, -3)], B); hilt(); break;
    case 'quill': arc([at(0, 1), at(L * .5, 13), at(L), at(L * .5, -9), at(0, -1)], B); line(...at(0), ...at(L * .9), 1.6, I); hilt(4); break;
    case 'great': poly([at(4, 6), at(L - 16, 7), at(L), at(L - 16, -7), at(4, -6)], B); line(...at(8), ...at(L - 22), 1.6, D); hilt(13); break;
    case 'king': poly([at(4, 7), at(L - 18, 9), at(L), at(L - 18, -9), at(4, -7)], I); poly([at(8, 2), at(L - 8), at(8, -2)], gl || A); hilt(14); break;
    case 'knives': case 'shears': poly([at(0, 3), at(L, -2), at(0, -3)], look === 'shears' && !gl ? A : B); hilt(4); poly([[J.b.x, J.b.y - 2], [J.b.x + X * L * .9, J.b.y + Y * L * .9], [J.b.x, J.b.y + 3]], look === 'shears' && !gl ? A : B); break;
    case 'spear': case 'spike': line(...at(-L * .5), ...at(L * .8), 3.4, I); poly(look === 'spear' ? [at(L), at(L * .8, 5), at(L * .7), at(L * .8, -5)] : [at(L * 1.04), at(L * .74, 7), at(L * .78), at(L * .66, -8), at(L * .8, -3)], B); if (look === 'spear') poly([at(L * .7), at(L * .6, 8), at(L * .64), at(L * .6, -8)], A); break;
    case 'scythe': case 'sickle': line(...at(-L * .4), ...at(L * .94), 3.6, I); arc([at(L * .98, -4), at(L * 1.06, 26), at(L * .66, 46), at(L * .9, 24), at(L * .84, -2)], look === 'sickle' && !gl ? A : B); break;
    case 'bell': line(...at(-12), ...at(L * .8), 4, I); g.save(); g.translate(...at(L * .82)); g.rotate(Math.atan2(Y, X) + PI / 2); bellShape(0, 18, 19, I, gl || A); g.restore(); break;
    case 'pick': line(...at(-14), ...at(L), 4.4, I); arc([at(L * .8, 34), at(L * 1.1, 6), at(L * .84, -34), at(L * .92, 0), at(L * .8, 34)], B); break;
    case 'chain': case 'lure': { g.setLineDash([7, 4]); line(...at(0), ...at(L * .9), 3.6, I); g.setLineDash([]); if (look === 'lure') { g.fillStyle = gl || A; g.beginPath(); g.arc(...at(L), 8, 0, TAU); g.fill(); } else poly([at(L * 1.05), at(L * .92, 9), at(L * .7, 4), at(L * .7, -4), at(L * .92, -9)], B); break; }
    case 'claw': case 'teeth': for (const h of [J.a, J.b]) for (const s of [-5, 0, 5]) line(h.x - Y * s, h.y + X * s, h.x + X * L * .8 - Y * s * 1.4, h.y + Y * L * .8 + X * s * 1.4, 2.8, look === 'teeth' && !gl ? A : B); break;
    case 'first': poly([at(0, 3.4), at(L * .8, 5), at(L), at(L * .8, -5), at(0, -3.4)], I); poly([at(4, 1.4), at(L * .92), at(4, -1.4)], gl || A); hilt(9); break;
    default: if (look[0] === '+') { const k = L / 80, q = HOLD2[look.slice(1)]; q((l, s = 0) => at(l * k, s * k), k, I, gl || A, B); break; } poly([at(0, 2.6), at(L - 9, 2), at(L), at(L - 9, -2), at(0, -2.6)], B); hilt();
  }
}

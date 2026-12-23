'use strict';
// Opening, moving through and closing the menus, talk, endings, and the wiring for keys, pads and fingers.
const UI = {
  cur: null, bind: null, rest: false, travel: false, saveMsg: '', mx: 0, my: 0, mz: 34,
  show(id) { for (const s of document.querySelectorAll('.menu')) s.hidden = s.id !== id; this.cur = id; this.openT = this.sayT = performance.now(); document.body.classList.toggle('playing', !id); if (id === 'end' && $('end').querySelector('.choose')) document.activeElement?.blur(); else if (id) { const B = $('body'), f = id === 'book' ? (this.view === 'map' ? !this.travel && $('mapc') : B.querySelector('.first,.tile[aria-pressed=true],.sub [aria-pressed=true],input[type=range]')) || B.querySelector('[data-do]:not([aria-disabled])') || $('foot').querySelector('[data-do]') : $(id).querySelector('.first,[data-do]'); f?.focus({ preventScroll: true }); $(id).scrollTop = 0; } else canvas.focus({ preventScroll: true }); },
  open(v) {
    if (S.mode === 'title' && v !== 'settings') return; S.paused = true; input.clear(); this.view = v; this.bind = null; if (v === 'lamp') { this.rest = true; this.travel = false; } const tab = isTab(v); this.mhot = null; if (v !== 'map') this.travel = false; else if (!this.travel) mapTo(S.room.id); if (this.cur === 'book') sfx('ui_tab', .4); else sfx('ui_open', .5); this.draw(tab); this.show('book'); if (v === 'map') this.map();
  },
  draw(tab = isTab(this.view)) {
    const i = document.activeElement?.dataset?.do, top = $('body').scrollTop; $('tabs').innerHTML = !tab || S.mode === 'title' ? '' : TABS.map(([k, n]) => btn('open:' + k, n, { on: this.view === k })).join(''); $('tabs').hidden = !tab || S.mode === 'title'; $('foot').innerHTML = footHTML(this.view); $('book').classList.toggle('scene', this.view === 'lamp' || this.view === 'level'); $('book').dataset.view = this.view; const hd = S.mode === 'title' ? 'Settings' : tab ? '' : HEAD[this.view]; $('head').textContent = hd || ''; $('head').hidden = !hd; $('body').innerHTML = VIEWS[this.view](); $('body').scrollTop = top; if (i) document.querySelector(`#book [data-do="${CSS.escape(i)}"]`)?.focus({ preventScroll: true }); if (this.view === 'map') this.map(); hangPictures($('body'));
    for (const [id, f] of [['vol', v => { SET.vol = v; audio.setVol(v); }], ['mvol', v => { SET.mvol = v; audio.setMus(v); }], ['shake', v => { SET.shake = v; }]]) { const e = $(id); if (e) e.oninput = () => { f(+e.value); store(); }; }
  },
  close() { if (S.mode === 'title') return this.title(); if (this.cur) sfx('ui_shut', .4); S.paused = false; S.scene = null; this.rest = this.travel = false; this.bind = null; input.clear(); this.show(null); store(); },
  toggle() { if (this.cur === 'book') { if (this.rest && this.view !== 'lamp') this.open('lamp'); else this.close(); } else if (this.cur === 'talk') this.endTalk(); else if (this.cur === 'read' || this.cur === 'spoil') this.close(); else if (!this.cur && ['play', 'fight', 'intro'].includes(S.mode) && !S.tr) this.open('gear'); },
  togglePause() { this.toggle(); },
  title() {
    S.scene = null; setMode('title'); S.arena = true; S.paused = false; S.foes = []; S.bosses = []; S.boss = null; S.shots = []; S.motes = []; S.tr = null; S.dark = S.gale = S.pk = S.inv = 0; S.red = S.flash = 0; S.titleReg = null; ARENA = 1600; SV = NEW(); S.p = makePlayer(980, FLOOR); tickTitle(0); audio.bed('waves'); this.rest = false; this.titleBody(); this.show('title');
  },
  titleBody(msgs) {
    const total = Object.keys(LORDS).length; $('slots').innerHTML = FILE.slots.map((s, i) => { if (!s) return `<div class="slot">${btn('new:' + i, `<em class="none"></em><b>${i || FILE.slots.some(Boolean) ? 'New shore' : 'Wash ashore'}</b><span>Slot ${i + 1}, empty</span>`, { c: 'line ic' })}</div>`; const P = REGIONS[ROOMS[s.room].r].pal[0]; return `<div class="slot">${btn('load:' + i, `<em style="background:radial-gradient(circle at 62% 46%,${css(P.sun)} 17%,transparent 18%),linear-gradient(${css(P.sky0)},${css(P.sky1)} 66%,${css(P.land || P.ink)} 66%)"></em><b>${ROOMS[s.room].n}</b><span>${REGIONS[ROOMS[s.room].r].n}${s.ng ? `, time ${s.ng + 1}` : ''}. ${mmss(s.time)}</span><i>${Object.keys(s.slainB).length}<small>of ${total} lords</small></i>`, { c: 'line ic' })}<div class="row">${s.done ? btn('plus:' + i, 'Begin again, deeper', { c: 'quiet' }) : ''}${btn('wipe:' + i, this.wipe === i ? 'Really erase?' : 'Erase', { c: 'quiet' })}</div></div>`; }).join(''); $('filebox').innerHTML = `<div class="row">${btn('open:settings', 'Settings')}${document.fullscreenEnabled ? btn('full', 'Full screen') : ''}${btn('export', 'Save to file')}${btn('import', 'Load from file')}</div><p role="status">${this.saveMsg || ''}</p>`; $('slots').querySelector('button')?.focus({ preventScroll: true });
  },
  begin(i, s) { S.scene = null; slot = i; SV = s; S.diff = DIFF[SV.diff] ? SV.diff : 'true'; S.slain.clear(); S.p = null; S.wash = !Object.keys(SV.seen).length; this.show(null); const at = SV.lamp ? lamp0() : ['shore0', null, { x: 180, y: hy(0) }]; loadRoom(...at); S.fadeIn = 1; if (SV.lamp) S.p.state = 'sit'; input.clear(); store(); },
  note(t) { S.paused = true; $('read').innerHTML = `<blockquote>${slow(t)}</blockquote>${btn('close', 'Leave it', { c: 'first' })}`; this.show('read'); },
  spoils(L) { S.paused = true; const N = { power: 'You can now', seal: 'Seal', wep: 'Weapon', charm: 'Charm', art: 'Art' }; $('spoil').innerHTML = `<h2>The sea lets go of</h2><div class="cards">${L.map(([k, n, d, a]) => `<div class="card ${k}">${a ? pic(k, a) : ''}<small>${N[k]}</small><b>${n}</b><span>${d}</span></div>`).join('')}</div>${btn('close', 'Go on', { c: 'first' })}`; sfx('level', .6); this.show('spoil'); },
  /* talk */
  talk(id, stay) {
    const T0 = TALK[id]; this.who = id; const n = T0.t.reduce((a, [f], i) => f() ? i : a, 0), key = id + n; this.lines = T0.t[n][1]; this.li = stay ? this.lines.length - 1 : SV.talk[key] ? this.lines.length - 1 : 0; this.tkey = key; S.paused = true; this.say(); this.show('talk');
  },
  say() { this.sayT = performance.now(); const T0 = TALK[this.who], last = this.li >= this.lines.length - 1, a = last && T0.act?.(); if (last) SV.talk[this.tkey] = 1; $('talk').innerHTML = `<div class="say">${face('npc', this.who, 1, 300)}<h3>${T0.n}<small>${T0.role}</small></h3><p>${slow(this.lines[this.li])}</p><div class="row">${last ? (a ? btn('act', a.t, { c: 'first' }) : '') + btn('bye', 'Leave', a ? {} : { c: 'first' }) : btn('more', 'Go on', { c: 'first' })}</div></div>`; hangPictures($('talk')); $('talk').querySelector('.first')?.focus({ preventScroll: true }); sfx('ui_move', .5); },
  endTalk() { TALK[this.who].done?.(); this.close(); },
  /* fishing: wait for the pull, then answer it */
  fish() { S.paused = true; clearTimeout(this.ft); this.fs = 'wait'; const draw = (t, b) => { $('talk').innerHTML = `<div class="say">${face('npc', 'hobb', 1, 300)}<h3>Hobb<small>Fishing</small></h3><p class="${this.fs === 'bite' ? 'bite' : ''}">${t}</p><div class="row">${btn('pull', b, { c: 'first' })}${btn('bye', 'Put the line down')}</div></div>`; hangPictures($('talk')); $('talk').querySelector('.first').focus({ preventScroll: true }); }; this.fdraw = draw; draw('The line goes down. And down.', 'Pull'); this.show('talk'); const bite = () => { if (this.cur !== 'talk' || this.fs !== 'wait') return; this.fs = 'bite'; sfx('splash', .5, 1.4); draw('It pulls.', 'Pull!'); this.ft = setTimeout(() => { if (this.fs === 'bite') { this.fs = 'lost'; draw('It has let go. Hobb says nothing, kindly.', 'Again'); } }, 620); }; this.ft = setTimeout(bite, 1400 + Math.random() * 3600); },
  pull() { if (this.fs === 'lost' || this.fs === 'done') return this.fish(); clearTimeout(this.ft); if (this.fs === 'wait') { this.fs = 'lost'; return this.fdraw('Too soon. “Not before,” says Hobb.', 'Again'); } this.fs = 'done'; SV.fish = (SV.fish || 0) + 1; const L = [['salt', 150 + 90 * lords()], ['use', 'vial', 1], ['use', 'knife', 6], ['use', 'whet', 1], ['use', 'purse', 1], ['use', 'moth', 1]], c = SV.fish % 6 === 5 ? ['ore', 1] : pick(L); give(...c); const nm = S.got?.a || 'Something'; this.fdraw(`${nm}. The sea gives it back.`, 'Again'); store(); },
  ending1() { S.paused = true; S.scene = { k: 'throne', t: 0 }; $('end').innerHTML = `<h2>The Empty Throne</h2><p>The crown has rolled to your feet. It is made of coral, and it is still growing.</p><div class="row choose">${btn('end:crown', 'Take the crown')}${btn('leavecrown', 'Leave it where it is', { c: 'first' })}</div>`; this.show('end'); },
  ending2() { S.paused = true; S.scene = { k: 'moonasks', t: 0 }; const o = ['low', 'high']; if (SV.fl.moonseed) o.push('garden'); if (SV.fl.ferry && beat('oarne') && cats() >= CATS) o.push('boat'); $('end').innerHTML = `<h2>The Moon Below</h2><p>She has stopped. She is looking at you, the way you look at a window with someone in it.</p><div class="row choose">${o.map(k => btn('end:' + k, ENDINGS[k].d)).join('')}</div>`; this.show('end'); },
  end(k) { const E = ENDINGS[k]; if (!SET.ends.includes(k)) SET.ends.push(k); SV.done++; checkFeats(); store(); let i = 0; const next = () => { if (i < E.pl.length) S.scene = { k: k + i, t: 0 }; $('end').innerHTML = i < E.pl.length ? `<p class="plate">${E.pl[i]}</p>${btn('plate', 'Go on', { c: 'first' })}` : `<h2>${E.n}</h2><p>${SET.ends.length} of 5 endings. ${lords()} lords, ${SV.deaths} drownings, ${mmss(SV.time)} on the shore.</p><p>You can begin again from the title, deeper, with everything you carry.</p>${btn('title', 'Return to shore', { c: 'first' })}`; i++; $('end').querySelector('.first').focus({ preventScroll: true }); }; this.plate = next; next(); this.show('end'); },
  map() { drawMap(); },
  page(d) { if (this.cur !== 'book' || !isTab(this.view) || S.mode === 'title' || this.bind) return; const i = TABS.findIndex(t => t[0] === this.view); this.open(TABS[(i + d + TABS.length) % TABS.length][0]); },
  hover(e) { // whatever is pointed at or focused is described beside the list
    const b = e.target.closest?.('[data-tip],[data-do^="travel:"]'); if (!b || this.cur !== 'book') return; const t = b.dataset.tip; if (t) { if (t !== this.tip || !$('detail')?.innerHTML) { this.tip = t; if ($('detail')) $('detail').innerHTML = tipHTML(t); } } else { const id = b.dataset.do.slice(7); if (this.mhot !== id) { this.mhot = id; mapTo(id); this.map(); } }
  },
  nav(dx, dy) { // move to the nearest control in that direction
    if (document.activeElement?.id === 'mapc') { this.mx += dx * 1.4; this.my += dy * 1.4; const c = $('mapc').getBoundingClientRect(); this.mhot = mapHit(c.left + c.width / 2, c.top + c.height / 2); return this.map(); }
    const L = [...$(this.cur).querySelectorAll('button,input,#mapc')].filter(e => e.offsetParent), a = document.activeElement; if (!L.length) return; if (!L.includes(a)) return L[0].focus(); const r = a.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2; let best = null, q = 1e9; for (const e of L) { if (e === a) continue; const s = e.getBoundingClientRect(), x = s.left + s.width / 2 - cx, y = s.top + s.height / 2 - cy, f = x * dx + y * dy, o = Math.abs(x * dy) + Math.abs(y * dx); if (f < 6) continue; const d = f + o * 2.2; if (d < q) { q = d; best = e; } } if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); sfx('ui_move', .7); }
  },
};
const say = () => UI.talk(UI.who, 1);
const DO = {
  open: v => UI.open(v), close: () => UI.close(), more: () => { UI.li++; UI.say(); }, bye: () => UI.endTalk(), act: () => { const a = TALK[UI.who].act(); a?.f(); }, pull: () => UI.pull(), title: () => UI.title(), plate: () => UI.plate(), end: k => UI.end(k), leavecrown: () => { UI.close(); banner('The tide turns', 'Something has opened at the Last Dry Stone'); },
  tip: () => {}, zoom: d => { UI.mz = +d ? clamp(UI.mz * (+d > 0 ? 1.3 : .77), 12, 90) : UI.mz; if (!+d) { UI.mhot = null; mapTo(S.room.id); } UI.map(); }, opt: k => { SET[k] = !SET[k]; applySet(); store(); UI.draw(); },
  jr: k => { UI.jr = k; UI.look = null; UI.draw(); $('body').scrollTop = 0; }, look: k => { UI.look = k; UI.draw(); },
  wep: k => { SV.wep = k; sfx('crit', .35); UI.draw(); }, art: k => { SV.art = k; sfx('ui_wear', .4, 1.2); UI.draw(); }, quick: k => { SV.quick = k; sfx('ui_wear', .4, 1.2); UI.draw(); },
  charm: k => { if (!UI.rest) return; const i = SV.worn.indexOf(k); if (i >= 0) { SV.worn.splice(i, 1); sfx('ui_wear', .35, .8); } else if (worn() + CHARMS[k].c > SV.notch) return toastUI('Not enough notches'); else { SV.worn.push(k); sfx('ui_wear', .5); } refit(); S.p.hp = S.p.maxHp; S.p.flasks = S.p.maxFl; S.p.coin = has('coin'); UI.draw(); },
  level: k => { const c = cost(); if (SV.salt < c || SV.st[k] >= 60) return; SV.salt -= c; SV.st[k]++; refit(); S.p.hp = S.p.maxHp; S.p.sta = S.p.maxSta; sfx('level', .35, 1.2); store(); UI.draw(); },
  travel: k => { if (k === undefined) { UI.travel = true; mapTo(S.room.id); UI.mhot = null; UI.view = 'map'; UI.draw(true); UI.show('book'); return; } SV.lamp = k; UI.close(); S.slain.clear(); go(...lamp0()); },
  smith: k => { const [o, s] = upCost(SV.weps[k]); if (SV.weps[k] >= 8 || SV.ore < o || SV.salt < s) return; SV.ore -= o; SV.salt -= s; SV.weps[k]++; sfx('anvil', 1); checkFeats(); store(); UI.draw(); },
  buy: i => { const [t, a, c, max] = NPCSHOP[i], n = SV.bought[i] || 0, q = max ? Math.round(c * 1.5 ** n) : c; if (SV.salt < q || (t === 'charm' && SV.charms.includes(a)) || (max && n >= max)) return; SV.salt -= q; if (max) SV.bought[i] = n + 1; give(t, a, 1); sfx('ui_buy', .6); store(); UI.draw(); },
  chart: k => { const c = 150 + TIERS[k] * 180; if (SV.salt < c || SV.maps[k]) return; SV.salt -= c; SV.maps[k] = 1; sfx('ui_buy', .5); sfx('page', .7); store(); UI.draw(); },
  diff: k => { S.diff = SV.diff = k; store(); UI.draw(); }, bind: a => { UI.bind = a; UI.draw(); }, unbind: () => { SET.binds = {}; bindKeys(); store(); UI.draw(); },
  full: () => { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); p?.catch?.(() => {}); }, quit: () => { store(); UI.title(); },
  export: () => { UI.saveMsg = `Saved as “${exportSave()}”.`; S.mode === 'title' && UI.cur === 'title' ? UI.titleBody() : UI.draw(); }, import: () => $('file').click(),
  new: i => UI.begin(+i, NEW()), load: i => UI.begin(+i, clean(FILE.slots[i])), wipe: i => { if (UI.wipe === +i) { FILE.slots[i] = null; UI.wipe = null; store(); } else UI.wipe = +i; UI.titleBody(); },
  plus: i => { const o = clean(FILE.slots[i]), n = NEW(); for (const k of ['st', 'weps', 'wep', 'charms', 'worn', 'notch', 'arts', 'art', 'pow', 'bag', 'quick', 'ore', 'hearts', 'flasks', 'salt', 'read', 'beast', 'feats', 'maps', 'deaths', 'parries', 'time', 'done', 'diff']) n[k] = o[k]; n.ng = o.ng + 1; UI.begin(+i, n); banner('Again', 'It turned you over first'); },
};
const toastUI = t => { const p = $('detail')?.querySelector('.act'); if (p) { p.textContent = t; p.classList.remove('no'); void p.offsetWidth; p.classList.add('no'); } sfx('ui_deny', .6); };
const slow = t => { let i = 0; return t.split(' ').map(w => `<span style="--i:${i++}">${w}</span>`).join(' '); }; // words arrive one after another
const applySet = () => { S.calmFx = !!SET.calm; document.body.classList.toggle('big', !!SET.big); };
document.addEventListener('click', e => { const b = e.target.closest?.('[data-do]'); if (!b) return; if ((UI.cur === 'end' || UI.cur === 'spoil') && performance.now() - UI.openT < 900) return; /* still swinging: the last blow must not press a button */ if (b.getAttribute('aria-disabled') === 'true') { sfx('ui_move', .5, .6); return; } const w0 = UI.cur && $(UI.cur).querySelectorAll('p>span[style],blockquote>span[style]'); if (w0?.length && !w0[0].closest('.all') && performance.now() - UI.sayT < w0.length * 38 + 60 && /^(more|act|bye|close)$/.test(b.dataset.do)) { w0[0].parentNode.classList.add('all'); return; } /* the first press finishes the sentence */ sfx('ui_pick', .8); const [k, v] = b.dataset.do.split(':'); DO[k]?.(v); });
$('file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const m = await importSave(f); UI.saveMsg = m; if (S.mode === 'title') UI.titleBody(); else UI.draw(); };
$('pausebtn').onclick = () => UI.toggle();
{ let d = null; const P = e => e.target.id === 'mapc'; addEventListener('pointerdown', e => { if (P(e)) d = [e.clientX, e.clientY]; }); addEventListener('pointermove', e => { if (!d && P(e)) { const h = mapHit(e.clientX, e.clientY); if (h !== UI.mhot) { UI.mhot = h; UI.map(); } } if (d) { UI.mx -= (e.clientX - d[0]) / UI.mz; UI.my -= (e.clientY - d[1]) / UI.mz; d = [e.clientX, e.clientY]; UI.map(); } }); addEventListener('pointerup', () => { d = null; }); addEventListener('wheel', e => { if (P(e)) { UI.mz = clamp(UI.mz * (e.deltaY > 0 ? .88 : 1.14), 12, 90); UI.map(); } }, { passive: true }); }

for (const ev of ['focusin', 'pointerover']) $('body').addEventListener(ev, e => UI.hover(e));

/* ---------- keys, mouse, pad, fingers ---------- */
const wake = () => audio.start();
addEventListener('keydown', e => {
  wake(); if (UI.bind && UI.cur === 'book') { e.preventDefault(); if (e.code !== 'Escape') { for (const a in BINDS0) SET.binds[a] = (SET.binds[a] || BINDS0[a]).filter(c => c !== e.code); SET.binds[UI.bind] = [e.code]; bindKeys(SET.binds); store(); } UI.bind = null; UI.draw(); return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return; const a = KEYS[e.code];
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); if (!e.repeat) UI.toggle(); return; }
  if (UI.cur) { if (UI.cur === 'book' && !e.repeat && a !== 'light' && a !== 'down' && /^(KeyQ|KeyE|PageUp|PageDown)$/.test(e.code)) { e.preventDefault(); return UI.page(/Q|Up/.test(e.code) ? -1 : 1); } if (UI.view === 'map' && UI.cur === 'book' && /^(Equal|Minus|NumpadAdd|NumpadSubtract)$/.test(e.code)) return DO.zoom(/Add|Equal/.test(e.code) ? 1 : -1); const d = { ArrowDown: [0, 1], KeyS: [0, 1], ArrowUp: [0, -1], KeyW: [0, -1], ArrowRight: [1, 0], KeyD: [1, 0], ArrowLeft: [-1, 0], KeyA: [-1, 0] }[e.code], r = document.activeElement?.type === 'range'; if (d && !(r && d[0])) { e.preventDefault(); UI.nav(...d); } else if ((a === 'map' || a === 'bag') && UI.cur === 'book' && !e.repeat && e.code !== 'Tab') { e.preventDefault(); UI.toggle(); } else if ((a === 'light' || a === 'down') && !e.repeat && !r) { e.preventDefault(); document.activeElement?.click?.(); } return; }
  if (!a) return; e.preventDefault(); input.pad = false; if (!e.repeat) input.down(a);
});
addEventListener('keyup', e => { const a = KEYS[e.code]; if (a) input.up(a); });
canvas.addEventListener('pointerdown', e => { wake(); if (e.pointerType !== 'mouse' || UI.cur) return; e.preventDefault(); canvas.focus({ preventScroll: true }); input.down(e.button === 2 ? 'heavy' : e.button === 1 ? 'parry' : 'light', 'm' + e.button); });
addEventListener('pointerup', e => { if (e.pointerType === 'mouse') input.up(e.button === 2 ? 'heavy' : e.button === 1 ? 'parry' : 'light', 'm' + e.button); });
addEventListener('pointerdown', wake); addEventListener('contextmenu', e => e.preventDefault());
const lost = () => { input.clear(); if ((S.mode === 'fight' || S.mode === 'play') && !UI.cur && !window.__nopause) UI.toggle(); };
addEventListener('blur', lost); document.addEventListener('visibilitychange', () => { if (document.hidden) { lost(); audio.ctx?.suspend(); } else audio.ctx?.resume(); }); addEventListener('beforeunload', () => { if (S.mode !== 'title') store(); });
const touchUI = () => document.body.classList.contains('touch');
if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
addEventListener('touchstart', () => { if (!touchUI()) { document.body.classList.add('touch'); resize(); } }, { passive: true });
for (const b of document.querySelectorAll('#touch button')) { const a = b.dataset.a; b.addEventListener('pointerdown', e => { e.preventDefault(); wake(); b.setPointerCapture?.(e.pointerId); input.down(a, 't'); b.classList.add('on'); }); for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, () => { input.up(a, 't'); b.classList.remove('on'); }); }
let padRep = 0, padDir = '';
function padMenu(dt = 0) {
  if (!UI.cur) { padDir = ''; padRep = 0; return; }
  for (const [a, d] of [['parry', -1], ['heal', 1]]) if (input.src[a]?.has('p') && input.take(a)) UI.page(d);
  let held = '';
  for (const [a, d] of [['left', [-1, 0]], ['right', [1, 0]], ['down', [0, 1]], ['up', [0, -1]], ['swap', [0, -1]]]) {
    if (input.src[a]?.has('p')) {
      held = a;
      if (input.take(a)) { UI.nav(...d); padDir = a; padRep = .35; }
      else if (padDir === a && (padRep -= dt) <= 0) { UI.nav(...d); padRep = .12; }
      break;
    }
  }
  if (!held) { padDir = ''; padRep = 0; }
  if (input.src.jump?.has('p') && input.take('jump')) { wake(); input.clear(); document.activeElement?.click?.(); }
  else if (input.src.roll?.has('p') && input.take('roll')) UI.toggle();
}
function resize() {
  const W = innerWidth, H = innerHeight, tall = H > W * 1.05, dpr = Math.min(devicePixelRatio || 1, 2), h = tall ? Math.min(H * .52, W * .8) : H, asp = clamp(W / h, 1.25, 2.3); let cw = W, ch = W / asp; if (ch > h) { ch = h; cw = h * asp; }
  document.body.classList.toggle('tall', tall); canvas.style.width = cw + 'px'; canvas.style.height = ch + 'px'; canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr); view.k = canvas.height / 720; view.pad = touchUI() ? Math.max(82, 74 / (ch / 720)) : 34; view.w = canvas.width / view.k; if (UI.cur === 'book' && UI.view === 'map') UI.map();
}
addEventListener('resize', resize);
let prev = 0, acc = 0, still = 0; const STEP = 1 / 120;
function frame(now) {
  const dt = Math.min(.05, (now - prev) / 1000 || 0); prev = now; input.pollPad(); padMenu(dt);
  if (!S.paused && !window.__manual) { acc += dt; while (acc >= STEP) { simulate(STEP); acc -= STEP; if (S.paused) { acc = 0; break; } } }
  if (UI.cur !== 'book' || UI.view === 'lamp' || UI.view === 'level' || ++still % 8 === 0) render(); requestAnimationFrame(frame);
}
window.__game = { S, input, UI, cam, step(n) { for (let i = 0; i < n && !S.paused; i++) simulate(STEP); }, render };
applySet(); UI.title(); resize(); (document.fonts?.ready || Promise.resolve()).then(() => requestAnimationFrame(frame));

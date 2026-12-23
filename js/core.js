'use strict';
// Maths, input, sound and music. Everything here is shared by the other files.
const TAU = Math.PI * 2, PI = Math.PI;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const css = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));

let ARENA = 1600;                    // width of the current room in pixels
const FLOOR = 600, HORIZON = 452;

/* ---------- input ---------- */
const BINDS0 = { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], jump: ['Space', 'KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], roll: ['ShiftLeft', 'ShiftRight'], light: ['KeyJ'], heavy: ['KeyK'], parry: ['KeyL', 'KeyQ'], heal: ['KeyE', 'KeyR'], art: ['KeyF', 'KeyU'], item: ['KeyC'], swap: ['KeyX'], map: ['KeyM', 'Tab'], bag: ['KeyI'] };
let KEYS = {};
function bindKeys(b) { KEYS = {}; for (const a in BINDS0) for (const c of b?.[a] || BINDS0[a]) KEYS[c] = a; }
bindKeys();
const PAD = { 0: 'jump', 1: 'roll', 2: 'light', 3: 'heavy', 4: 'parry', 5: 'heal', 6: 'item', 7: 'art', 8: 'map', 12: 'swap', 13: 'down', 14: 'left', 15: 'right' };
const PAD_ACTS = [...new Set([...Object.values(PAD), 'up'])];
const input = {
  held: {}, buf: {}, src: {}, was: {}, pad: false,
  down(a, src = 'k') {
    const s = this.src[a] ??= new Set();
    if (!s.size) this.buf[a] = .2;
    s.add(src); this.held[a] = true;
  },
  up(a, src = 'k') { const s = this.src[a]; if (s) { s.delete(src); this.held[a] = s.size > 0; } },
  take(a) { if (this.buf[a] > 0) { this.buf[a] = 0; return true; } return false; },
  peek(a) { return this.buf[a] > 0; },
  tick(dt) { for (const k in this.buf) this.buf[k] -= dt; },
  clear() { this.held = {}; this.buf = {}; this.src = {}; },
  any() { return ['light', 'heavy', 'roll', 'jump', 'parry'].some(a => this.take(a)); },
  pollPad() {
    const pads = [...(navigator.getGamepads?.() || [])].filter(x => x && x.connected);
    const now = {};
    let st = false;
    for (const p of pads) {
      const btn = i => { const b = p.buttons[i]; return !!(b && (b.pressed || b.value > .35)); };
      for (const i in PAD) if (btn(i)) now[PAD[i]] = 1;
      const ax = p.axes || [];
      if (ax[0] < -.3) now.left = 1;
      if (ax[0] > .3) now.right = 1;
      if (ax[1] > .55) now.down = 1;
      if (ax[1] < -.55) now.up = 1;
      if (p.mapping !== 'standard' && ax.length > 9 && ax[9] >= -1 && ax[9] <= 1.05) {
        const h = Math.round((ax[9] + 1) * 3.5);
        if (h === 0 || h === 1 || h === 7) now.up = 1;
        if (h === 1 || h === 2 || h === 3) now.right = 1;
        if (h === 3 || h === 4 || h === 5) now.down = 1;
        if (h === 5 || h === 6 || h === 7) now.left = 1;
      }
      if (btn(9)) st = true;
    }
    let active = false;
    for (const a of PAD_ACTS) {
      const on = this.src[a]?.has('p'), walk = a === 'left' || a === 'right' || a === 'down' || a === 'up', fresh = !this.was[a]; this.was[a] = !!now[a];
      if (now[a] && !on && (fresh || walk)) { // a button still held from closing a menu does nothing until it is let go; a stick held over keeps walking
        this.down(a, 'p'); this.pad = true; active = true; } else if (!now[a] && on) this.up(a, 'p');
    }
    if (active) audio.start();
    if (st && !this.start) { audio.start(); UI.toggle(); }
    this.start = st;
  },
};

/* ---------- sound effects (rendered with Earshot, packed by build.cjs) ---------- */
const BLOWS = new Set(['hit', 'hit_metal', 'hurt', 'slam', 'break', 'parry', 'step', 'wood', 'snow', 'crit', 'smash', 'tell', 'thud', 'swing', 'heavy', 'boss_swing', 'roll', 'whip', 'gun', 'bow', 'anvil', 'glasss']);
const audio = {
  ctx: null, buf: null, vol: .8, mvol: 1, last: {}, at: {},
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      const c = this.ctx = new C();
      this.master = c.createGain(); this.master.gain.value = this.vol;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
      this.master.connect(comp).connect(c.destination);
      this.fx = c.createGain(); this.fx.connect(this.master);
      this.mus = c.createGain(); this.mus.gain.value = .5 * this.mvol; this.mus.connect(this.master);
      if (typeof SFX_DATA === 'string') {
        const bin = atob(SFX_DATA), u = new Uint8Array(bin.length);
        for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i);
        c.decodeAudioData(u.buffer).then(b => { this.buf = b; this.trim(); if (this.want) this.bed(this.want); }).catch(() => {});
      }
    } catch { this.ctx = null; }
  },
  setVol(v) { this.vol = v; if (this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, .03); },
  setMus(v) { this.mvol = v; if (this.ctx) this.mus.gain.setTargetAtTime(v * .5, this.ctx.currentTime, .03); },
  /* Takes carry a little silence in front, from the recording and from the MP3 itself, and how much differs by browser. Start each on its first real sound; blows start closer still, on the crack of the hit. */
  trim() {
    const D = this.buf.getChannelData(0), r = this.buf.sampleRate, W = Math.round(r * .002);
    for (const k in SFX_CUES) if (!/^(bed|waves|buzz|stone)/.test(k)) SFX_CUES[k] = SFX_CUES[k].map(([at, len]) => {
      const s = Math.round(at * r), n = Math.ceil(Math.min(len, 1.2) * r / W), H = new Float32Array(n); let top = 0, lp = 0;
      for (let i = 0; i < n; i++) { let q = 0; for (let j = 0; j < W; j++) { const v = D[s + i * W + j] || 0; lp += (v - lp) * .012; q += (v - lp) ** 2; } H[i] = q; if (q > top) top = q; }
      const need = top * (BLOWS.has(k) ? .05 : .004); let i = 0; while (i < n && H[i] < need) i++; const cut = Math.max(0, i * W / r - .003); return [at + cut, len - cut];
    });
  },
  beds: {}, want: null, loops: {},
  loop(name, [at, len]) { // the last second is blended into the first, so the loop has no seam
    if (this.loops[name]) return this.loops[name]; const D = this.buf.getChannelData(0), r = this.buf.sampleRate, A = Math.ceil((at + .03) * r), N = Math.floor((len - .06) * r), F = Math.min(r, N >> 2), B = this.ctx.createBuffer(1, N - F, r), O = B.getChannelData(0);
    for (let i = 0; i < N - F; i++) O[i] = D[A + i]; for (let i = 0; i < F; i++) { const q = i / F * Math.PI / 2; O[i] = D[A + i] * Math.sin(q) + D[A + N - F + i] * Math.cos(q); } return this.loops[name] = B;
  },
  even(cue) { const D = this.buf.getChannelData(0), r = this.buf.sampleRate; let q = 0, n = 0; for (let i = cue[0] * r | 0; i < (cue[0] + cue[1]) * r; i += 7) { q += D[i] * D[i]; n++; } return clamp(.05 / Math.sqrt(q / n + 1e-9), .4, 12); }, // bring every place to the same quiet level
  bed(name) { // one looping place-sound at a time, crossfaded
    this.want = name; if (!this.buf) return; const c = this.ctx, t = c.currentTime;
    for (const k in this.beds) if (k !== name) { const b = this.beds[k]; b.g.gain.setTargetAtTime(0, t, .6); b.s.stop(t + 4); delete this.beds[k]; }
    const cue = SFX_CUES[name]?.[0]; if (!cue || this.beds[name]) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.loop(name, cue); s.loop = true; g.gain.setValueAtTime(0, t); g.gain.setTargetAtTime(this.even(cue), t, 1); s.connect(g).connect(this.mus); s.start(0); this.beds[name] = { s, g };
  },
};
function sfx(name, vol = 1, rate = 1, x) {
  if (!audio.buf || audio.ctx.state !== 'running') return;
  const takes = SFX_CUES[name], c = audio.ctx, now = c.currentTime; if (!takes) return;
  if (now - (audio.at[name] ?? -1) < .035) return; audio.at[name] = now; // three foes struck at once make one good hit, not a louder smear
  let i = Math.floor(Math.random() * takes.length);
  if (i === audio.last[name]) i = (i + 1) % takes.length;
  audio.last[name] = i;
  const [at, len] = takes[i], s = c.createBufferSource(), g = c.createGain(); let out = s.connect(g);
  s.buffer = audio.buf; s.playbackRate.value = rate * rnd(.95, 1.05);
  if (x !== undefined) { const d = x - cam.x; vol *= clamp(1.35 - Math.abs(d) / 1500, .15, 1); if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(d / 900, -.7, .7); out = out.connect(p); } } // far things are quieter as well as to one side
  g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(vol, now + .002); out.connect(audio.fx); s.start(0, at, len);
}

const music = { level: 0, play() {}, stop() {} };

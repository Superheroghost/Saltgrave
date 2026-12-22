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

const ARENA = 1600, FLOOR = 600, HORIZON = 452;

/* ---------- input ---------- */
const KEYS = {
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', KeyW: 'jump', ArrowUp: 'jump',
  Space: 'roll', ShiftLeft: 'roll', KeyJ: 'light', KeyK: 'heavy', KeyL: 'parry', KeyQ: 'parry',
  KeyE: 'heal', KeyR: 'heal', KeyF: 'art', KeyU: 'art',
};
const PAD = { 0: 'jump', 1: 'roll', 2: 'light', 3: 'heavy', 4: 'parry', 5: 'art', 6: 'parry', 7: 'heavy', 12: 'jump', 13: 'heal', 14: 'left', 15: 'right' };
const input = {
  held: {}, buf: {}, src: {}, pad: false,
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
    const p = [...(navigator.getGamepads?.() || [])].find(x => x && x.connected);
    if (!p) return;
    const now = {};
    for (const i in PAD) if (p.buttons[i]?.pressed) now[PAD[i]] = 1;
    if (p.axes[0] < -.35) now.left = 1;
    if (p.axes[0] > .35) now.right = 1;
    for (const a of new Set(Object.values(PAD))) {
      const on = this.src[a]?.has('p');
      if (now[a] && !on) { this.down(a, 'p'); this.pad = true; } else if (!now[a] && on) this.up(a, 'p');
    }
    const st = !!p.buttons[9]?.pressed;
    if (st && !this.start) UI.togglePause();
    this.start = st;
  },
};

/* ---------- sound effects (rendered with Earshot, packed by build.cjs) ---------- */
const audio = {
  ctx: null, buf: null, vol: .8, last: {},
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const C = window.AudioContext || window.webkitAudioContext;
      const c = this.ctx = new C();
      this.master = c.createGain(); this.master.gain.value = this.vol;
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5;
      this.master.connect(comp).connect(c.destination);
      this.fx = c.createGain(); this.fx.connect(this.master);
      this.mus = c.createGain(); this.mus.gain.value = .5; this.mus.connect(this.master);
      if (typeof SFX_DATA === 'string') {
        const bin = atob(SFX_DATA), u = new Uint8Array(bin.length);
        for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i);
        c.decodeAudioData(u.buffer).then(b => { this.buf = b; this.waves(); }).catch(() => {});
      }
      music.init();
    } catch { this.ctx = null; }
  },
  setVol(v) { this.vol = v; if (this.ctx) this.master.gain.setTargetAtTime(v, this.ctx.currentTime, .03); },
  waves() {
    const cue = SFX_CUES.waves?.[0]; if (!cue) return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain();
    s.buffer = this.buf; s.loop = true; s.loopStart = cue[0] + .02; s.loopEnd = cue[0] + cue[1] - .02;
    g.gain.value = .35; s.connect(g).connect(this.master); s.start(0, s.loopStart);
  },
};
function sfx(name, vol = 1, rate = 1, x) {
  if (!audio.buf || audio.ctx.state !== 'running') return;
  const takes = SFX_CUES[name]; if (!takes) return;
  let i = Math.floor(Math.random() * takes.length);
  if (i === audio.last[name]) i = (i + 1) % takes.length;
  audio.last[name] = i;
  const [at, len] = takes[i], c = audio.ctx, s = c.createBufferSource(), g = c.createGain();
  s.buffer = audio.buf; s.playbackRate.value = rate * rnd(.95, 1.05); g.gain.value = vol;
  let out = s.connect(g);
  if (x !== undefined && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp((x - cam.x) / 900, -.7, .7); out = out.connect(p); }
  out.connect(audio.fx); s.start(0, at, len);
}

/* ---------- adaptive score: drone, drums, low ostinato, high motif in phase two ---------- */
const music = {
  on: false, song: null, level: 0, next: 0, i: 0,
  init() {
    const c = audio.ctx;
    this.noise = c.createBuffer(1, c.sampleRate * .4, c.sampleRate);
    const d = this.noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    // a dark room built from decaying noise
    const ir = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const q = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < q.length; i++) { lp += ((Math.random() * 2 - 1) - lp) * .25; q[i] = lp * Math.pow(1 - i / q.length, 3); } }
    this.rev = c.createConvolver(); this.rev.buffer = ir;
    this.rev.connect(audio.mus);
    setInterval(() => this.pump(), 60);
    if (this.want) this.play(this.want);
  },
  play(song) {
    this.want = song; if (!audio.ctx || !this.rev) return;
    this.stop(); this.song = song; if (!song) return;
    const c = audio.ctx, t = c.currentTime; this.next = t + .15; this.i = 0;
    const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(song.drone ?? .16, t + 2.5);
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 260; f.Q.value = 2;
    const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = .09; lg.gain.value = 120; lfo.connect(lg).connect(f.frequency); lfo.start();
    const o = [1, 1.003, 1.498, .5].map(m => { const x = c.createOscillator(); x.type = 'sawtooth'; x.frequency.value = song.root * m; x.connect(f); x.start(); return x; });
    f.connect(g); g.connect(audio.mus); g.connect(this.rev);
    this.drone = { g, o: [...o, lfo] };
  },
  stop() {
    if (this.drone) { const t = audio.ctx.currentTime, d = this.drone; d.g.gain.cancelScheduledValues(t); d.g.gain.setTargetAtTime(0, t, .4); d.o.forEach(o => o.stop(t + 2.5)); this.drone = null; }
    this.song = null;
  },
  tone(t, f, len, vol, type = 'triangle', cut = 1400, wet = .5) {
    const c = audio.ctx, o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter();
    o.type = type; o.frequency.value = f; l.type = 'lowpass'; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(Math.max(120, cut * .25), t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + len);
    o.connect(l).connect(g); g.connect(audio.mus); if (wet) { const w = c.createGain(); w.gain.value = wet; g.connect(w).connect(this.rev); }
    o.start(t); o.stop(t + len + .05);
  },
  drum(t, f, len, vol) {
    const c = audio.ctx, o = c.createOscillator(), g = c.createGain();
    o.frequency.setValueAtTime(f * 2.4, t); o.frequency.exponentialRampToValueAtTime(f, t + .07);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    o.connect(g); g.connect(audio.mus); const w = c.createGain(); w.gain.value = .25; g.connect(w).connect(this.rev); o.start(t); o.stop(t + len);
  },
  tick(t, vol, hz) {
    const c = audio.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = 1.2;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); s.connect(f).connect(g).connect(audio.mus); s.start(t); s.stop(t + .1);
  },
  pump() {
    const s = this.song, c = audio.ctx; if (!s || !s.bpm || c.state !== 'running') return;
    if (this.next < c.currentTime - .5) this.next = c.currentTime + .05;
    const d = 60 / s.bpm / 4;
    while (this.next < c.currentTime + .2) {
      const i = this.i++, t = this.next, L = this.level, n = i % 16, bar = Math.floor(i / 16);
      const note = k => s.root * 2 ** ((s.scale[((k % s.scale.length) + s.scale.length) % s.scale.length] + 12 * Math.floor(k / s.scale.length)) / 12);
      this.next += d;
      if (L < 1) continue;
      if (s.kick[n] === 'X') this.drum(t, 46, .55, .75); else if (s.kick[n] === 'x') this.drum(t, 72, .3, .38);
      if (L > 1 && s.kick[(n + 8) % 16] === 'X') this.drum(t, 95, .22, .3);
      if (n % (L > 1 ? 2 : 4) === 2 % (L > 1 ? 2 : 4)) this.tick(t, .05 + .03 * L, 5200);
      const b = s.bass[(i + (bar % 4 === 3 ? 3 : 0)) % s.bass.length];
      if (b !== '.') this.tone(t, note(+b) * (bar % 8 > 5 ? 1.335 : 1), .32, .26, 'sawtooth', L > 1 ? 900 : 560, .2);
      const m = s.lead[(i >> 1) % s.lead.length];
      if (i % 2 === 0 && m !== '.' && (L > 1 || bar % 4 > 1)) this.tone(t, note(+m) * 4, 1.1, L > 1 ? .13 : .08, 'triangle', 2600, 1);
    }
  },
};

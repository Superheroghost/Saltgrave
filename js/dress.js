'use strict';
// What stands behind doors, windows and hanging things, the frame at the edge of each room, and the blurred shapes nearest the camera.
const DOORS = { shore: 'stone', bell: 'gothic', court: 'gothic', vesper: 'house', moor: 'stone', garden: 'stone', white: 'stone', wreck: 'wood', storm: 'wood', autumn: 'wood', warren: 'shaft', salt: 'rock', kiln: 'shaft', ink: 'shaft', loom: 'shaft', opera: 'shaft', gear: 'shaft', kelp: 'rock', coral: 'rock', deep: 'rock', frost: 'rock', glass: 'rock', bone: 'rock' };
function backing(R, r, add, M, up, down, C, land, midC) { // every door leads into something, every window is in a wall, every bell hangs from a beam
  const rr = (a, b) => a + r() * (b - a), kind = DOORS[R.d.r] || 'stone', inside = R.reg.cave || R.reg.deepsea, c0 = mix(midC, land, .42), c1 = mix(midC, C.sky1, inside ? .1 : .2), lit = css(mix(C.sun, C.acc, .35), .82), deepC = css(mix(c0, land, .5));
  const paint = (P, x, y0, y1, extra, W = 190) => add(M, x - W, y0 - 90, x + W, y1 + 12, c => { const G = c.createLinearGradient(0, y0, 0, y1); G.addColorStop(0, css(c0)); G.addColorStop(1, css(mix(c0, c1, .55))); c.fillStyle = G; c.fill(P); extra?.(c); });
  for (const o of R.objs) {
    const x = o.x, y = o.y;
    if (o.k === 'arch') {
      const stands = down(x, y + 2, 60) < 30 && ![...R.planks].some(s => Math.abs(s.y - y) < 3 && x > s.x && x < s.x + s.w), drop = stands ? 0 : Math.min(1500, down(x, y + 24, 1500) + 30), base = y + drop, head = up(x, y - 30, 700) + 30, roofed = head < 520, P = new Path2D(), D = new Path2D(), L = new Path2D(), top = roofed ? y - head - 10 : y - rr(214, 262), w = rr(66, 78);
      if (kind === 'wood') { // a shed, and a timber frame under it if it stands on a deck
        const T0 = roofed ? top : y - 206; P.rect(x - w, T0, w * 2, y - T0 + 2); if (!roofed) poly2(P, [x - w - 22, T0 + 6, x - w * .5, T0 - 44, x + w + 26, T0 - 12, x + w + 26, T0 + 6]); for (let q = -w + 13; q < w - 4; q += 15) D.rect(x + q, T0 + 8, 2, y - T0 - 8); D.rect(x - w, y - 158, w * 2, 6);
        if (drop > 40) for (const s of [-1, 1]) { P.rect(x + s * (w - 8) - 6, y, 12, drop + 8); for (let v = 30; v < drop - 40; v += 130) { P.rect(x - w + 4, y + v, w * 2 - 8, 7); if (s > 0) poly2(P, [x - w + 6, y + v + 7, x - w + 16, y + v + 7, x + w - 6, y + Math.min(drop, v + 124), x + w - 16, y + Math.min(drop, v + 124)]); } }
        L.rect(x + w - 34, y - 140, 16, 20);
      } else if (kind === 'rock') { // a stack of living rock with a way cut into it
        const pts = []; const n = 7; for (let i = 0; i <= n; i++) { const v = i / n; pts.push(x - (w + 6) * (roofed ? 1 + .28 * Math.abs(v - .45) : .5 + .62 * Math.sqrt(1 - v)) - rr(0, 14), base - (base - top) * v); } for (let i = n; i >= 0; i--) { const v = i / n; pts.push(x + (w + 6) * (roofed ? 1 + .28 * Math.abs(v - .45) : .5 + .62 * Math.sqrt(1 - v)) + rr(0, 14), base - (base - top) * v); } if (!roofed) pts.splice(pts.length / 2, 0, x + rr(-16, 16), top - rr(26, 54)); poly2(P, pts); for (let i = 0; i < 9; i++) { const X = x + rr(-w * .8, w * .6), Y = rr(top + 30, base - 20); if (Math.abs(X - x) < 52 && Y > y - 170 && Y < y + 6) continue; poly2(D, [X, Y, X + rr(14, 40), Y - rr(2, 12), X + rr(20, 34), Y + rr(3, 9)]); }
      } else {
        P.rect(x - w, top, w * 2, base - top + 6); for (const s of [-1, 1]) P.rect(x + s * w - (s > 0 ? 0 : 12), top + 60, 12, base - top - 54); for (let v = y + 14; v < base - 20; v += 128) P.rect(x - w - 6, v, w * 2 + 12, 9); P.rect(x - w - 8, y - 168, w * 2 + 16, 9);
        for (let v = top + 16, i = 0; v < base - 16; v += 24, i++) for (let q = -w + 8 + i % 2 * 13; q < w - 24; q += 36) { if (r() > .42 || (Math.abs(q + 10) < 62 && v > y - 176 && v < y + 4)) continue; D.rect(x + q, v, 24, 2.4); D.rect(x + q, v, 2.4, 13); }
        if (!roofed) { if (kind === 'gothic') { poly2(P, [x - w - 9, top + 3, x, top - 96, x + w + 9, top + 3]); P.rect(x - 2, top - 126, 4, 34); P.rect(x - 9, top - 116, 18, 4); for (const s of [-1, 1]) { P.rect(x + s * w - 7, top - 34, 14, 40); poly2(P, [x + s * w - 10, top - 32, x + s * w, top - 62, x + s * w + 10, top - 32]); } } else if (kind === 'house') { poly2(P, [x - w - 16, top + 4, x - 6, top - 64, x + w + 16, top + 4]); P.rect(x + w * .4, top - 62, 15, 44); } else { for (let q = -w - 8, i = 0; q < w; q += 26, i++) if (r() > .22) P.rect(x + q, top - rr(12, 20), 17, 24); } }
        for (let v = y + 44; v < base - 60; v += 128) { L.rect(x - 30, v, 13, 25); if (r() > .4) L.rect(x + 18, v, 13, 25); } if (y - top > 200 && !roofed) L.arc(x, top + 18, 7, 0, TAU); }
      paint(P, x, top, base, c => { c.fillStyle = deepC; c.globalAlpha = .5; c.fill(D); c.globalAlpha = .7; c.fillStyle = lit; c.fill(L); c.globalAlpha = 1; });
    } else if (o.k === 'window' && !(R.d.roof && !inside)) { // a stretch of ruined wall, taller than the glass
      const P = new Path2D(), D = new Path2D(), w = rr(54, 72), h = Math.min(up(x, y - 20, 420) + 20, rr(178, 226)); poly2(P, [x - w - 18, y + 6, x - w - 6, y - h * .36, x - w, y - h * .72, x - w * .5, y - h * .8, x - w * .3, y - h, x + w * .34, y - h * .95, x + w * .62, y - h * .84, x + w, y - h * .86, x + w + 5, y - h * .4, x + w + 26, y + 6]); for (let v = y - h * .7, i = 0; v < y - 10; v += 23, i++) for (const q of [-w + 3 + i % 2 * 9, w - 24 - i % 2 * 9]) if (r() > .35) { D.rect(x + q, v, 20, 2.4); D.rect(x + q, v, 2.4, 12); }
      paint(P, x, y - h, y, c => { c.fillStyle = deepC; c.globalAlpha = .5; c.fill(D); c.globalAlpha = 1; });
    }
  }
}
function gibbet(P, x, y, d, side, arm = 58) { // a post with an arm, for things that hang where there is no ceiling
  const X = x - side * arm; P.rect(X - 5, y - 18, 10, d + 24); P.rect(Math.min(X, x) - 6, y - 14, arm + 12, 8); poly2(P, [X, y + 34, X + side * 40, y - 8, X + side * 32, y - 8, X, y + 24]); P.rect(X - 14, y + d - 8, 28, 12); P.moveTo(X + 8, y - 22); P.arc(X, y - 22, 8, 0, TAU);
}

/* ---------- the edge of the room: how far past it the camera may look, and the dark of the way out ---------- */
const EDGE = 70;
function drawEdges(R) {
  const c = mix(PAL.land, [0, 0, 0], .35); for (const k in R.exits) { const e = R.exits[k]; if (e.side === 'D') continue; const L = e.side === 'L', x0 = L ? -EDGE - 60 : R.w + EDGE + 60, x1 = L ? 26 : R.w - 26; if (Math.abs((L ? 0 : R.w) - cam.x) > view.w) continue; const G = g.createLinearGradient(x0, 0, x1, 0); G.addColorStop(0, css(c, 1)); G.addColorStop(.5, css(c, .82)); G.addColorStop(1, css(c, 0)); g.fillStyle = G; g.fillRect(Math.min(x0, x1), e.y - 160, Math.abs(x1 - x0), 162);
    if (e.need && !canPass(e)) { const x = L ? 6 : R.w - 6; for (let i = 0; i < 7; i++) line(x, e.y - 156 + i * 24 + Math.sin(S.time * 2 + i) * 2, x, e.y - 142 + i * 24, 4, css(PAL.acc, .5 + .3 * Math.sin(S.time * 3 + i))); disc(x, e.y - 74, 9 + Math.sin(S.time * 3), css(PAL.acc)); } }
}

/* ---------- shapes that pass in front of the camera, out of focus ---------- */
const nc = document.createElement('canvas'), ng = nc.getContext('2d');
function foreground(R) {
  const q = 5, W = Math.ceil(view.w / q), H = 720 / q, k = R.reg.tex, z = cam.z, D = 1.42, soft = SOFT.has(k), n0 = Math.floor((cam.x * D * z - view.w) / 620), n1 = n0 + Math.ceil(view.w * 2.4 / 620), base = clamp((R.bot - 60 - cam.y) * z * 1.3 + cam.p, 600, 1500); if (base > 1000 && R.d.roof) return;
  if (nc.width !== W || nc.height !== H) { nc.width = W; nc.height = H; } ng.setTransform(1, 0, 0, 1, 0, 0); ng.clearRect(0, 0, W, H); ng.setTransform(1 / q, 0, 0, 1 / q, 0, 0); ng.translate(view.w / 2 - cam.x * D * z, 0); const dark = css(mix(PAL.land, [0, 0, 0], .5)), keep = g; ng.fillStyle = ng.strokeStyle = dark; ng.lineCap = 'round'; let any = 0;
  for (let i = n0; i <= n1; i++) { const s = Math.abs(i * 7919 % 17), x = i * 620 + s * 17, P = new Path2D(); if (s % 3 && base < 1000) { any = 1;
      if (soft || k === 'moss') for (let e = 0; e < 13; e++) { const h = 70 + (e * 31 + s * 13) % 130, w = Math.sin(S.time * 1.1 + e + i) * 12, X = x + e * 21; P.moveTo(X, base + 200); P.quadraticCurveTo(X + 2, base + 90 - h * .4, X + w + (e - 6) * 11, base + 90 - h); P.quadraticCurveTo(X + 18, base + 90 - h * .3, X + 24, base + 200); }
      else if (k === 'crystal' || k === 'glass' || k === 'snow') for (let e = 0; e < 4; e++) { const h = 60 + (e * 47 + s * 19) % 120; poly2(P, [x + e * 52, base + 200, x + e * 46 + (e - 1.5) * 16, base + 80 - h, x + e * 52 + 62, base + 200]); }
      else if (k === 'bone' || k === 'abyss') for (let e = 0; e < 3; e++) { const X = x + e * 96, h = 120 + (e * 53 + s * 17) % 90, d = s % 2 ? 1 : -1; P.moveTo(X, base + 200); P.quadraticCurveTo(X + d * 80, base + 60 - h * .4, X - d * 10, base + 60 - h); P.quadraticCurveTo(X + d * 40, base + 60 - h * .3, X + d * 34, base + 200); }
      else if (k === 'gear') { cog(P, x + 90, base + 110, 110 + s * 3, 12); }
      else if (k === 'plank' || k === 'velvet' || k === 'thread' || k === 'slate') { for (let e = 0; e < 4; e++) P.rect(x + e * 90, base - 10 - (e * 37 + s * 5) % 40, 22, 400); P.rect(x - 50, base + 40, 390, 13); }
      else { for (let e = 0; e < 5; e++) { const X = x + e * 58, h = 34 + (e * 41 + s * 23) % 74; poly2(P, [X - 40, base + 200, X - 30, base + 92 - h * .6, X - 4, base + 80 - h, X + 26, base + 88 - h * .7, X + 44, base + 200]); } } }
    if (s % 4 === 1 && !R.d.roof && soft) { any = 1; const X = x + 300, y = -60 - clamp((cam.y - R.top - 700) * .3, 0, 300); for (let e = 0; e < 7; e++) { const l = 100 + (e * 37 + s * 11) % 150, w = Math.sin(S.time * .8 + e + i) * 14; P.moveTo(X + e * 28, y); P.quadraticCurveTo(X + e * 28 + w, y + l * .7, X + e * 28 + w * 1.6, y + l + 40); P.quadraticCurveTo(X + e * 28 + w + 14, y + l * .6, X + e * 28 + 14, y); } }
    ng.fill(P); }
  if (any) { g = keep; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; for (const [dx, dy] of [[-2.5, 0], [2.5, 0], [0, 2.5]]) { g.globalAlpha = .42; g.drawImage(nc, dx * 2, dy * 2, W * q, 720); } g.globalAlpha = 1; }
}

// Packs fonts, Earshot sounds and scripts into one offline file: Saltgrave.html
const fs = require('node:fs'), cp = require('node:child_process'), path = require('node:path'); process.chdir(__dirname);
const files = ['core', 'rig', 'world', 'player', 'combat', 'bosses', 'main'];
if (!fs.existsSync('assets/sfx.js') || process.argv.includes('--sounds')) {
  const list = JSON.parse(fs.readFileSync('rendered/manifest.json')).sounds, { sprite } = JSON.parse(fs.readFileSync('rendered/sfx.json')), cues = {};
  for (const s of list) { if (!s.ok || !sprite[s.name]) { console.warn('skipped', s.name); continue; } const at = i => +(Array.isArray(sprite[s.name]) ? sprite[s.name][i] : [sprite[s.name].start, sprite[s.name].duration][i]); let a = at(0), l = at(1); if (l > 50 || a > 1000) { a /= 1000; l /= 1000; } const role = s.name.replace(/_\d+$/, ''); if (role === 'roar') { a += 2.7; l = 2.4; } (cues[role] ??= []).push([+a.toFixed(4), +l.toFixed(4)]); }
  const b = cp.execFileSync('ffmpeg', ['-v', 'error', '-i', 'rendered/sfx.wav', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '80k', '-f', 'mp3', 'pipe:1'], { maxBuffer: 3e7 });
  fs.mkdirSync('assets', { recursive: true }); fs.writeFileSync('assets/sfx.js', `const SFX_CUES=${JSON.stringify(cues)};\nconst SFX_DATA="${b.toString('base64')}";\n`); console.log(Object.keys(cues).length, 'cue groups', b.length, 'bytes');
}
const face = (n, f, w) => `@font-face{font-family:"${n}";font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync('assets/' + f).toString('base64')}) format("woff2")}`;
const css = [['Grenze Gotisch', 'grenze.woff2', '100 900'], ['Alegreya Sans', 'alegreya-500.woff2', '400 500'], ['Alegreya Sans', 'alegreya-700.woff2', '600 800']].filter(f => fs.existsSync('assets/' + f[1])).map(f => face(...f)).join('\n');
const js = ['assets/sfx.js', ...files.map(f => `js/${f}.js`)].map(f => `<script>\n${fs.readFileSync(f, 'utf8')}</script>`).join('\n');
const out = fs.readFileSync('src.html', 'utf8').replace('/*FONTS*/', () => css).replace('<!--SCRIPTS-->', () => js); fs.writeFileSync('Saltgrave.html', out); console.log('Saltgrave.html', (out.length / 1024 | 0) + ' KB');

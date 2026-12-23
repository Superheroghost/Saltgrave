// Packs fonts, Earshot sounds and scripts into one offline file: Saltgrave.html
const fs = require('node:fs'), cp = require('node:child_process'), path = require('node:path'); process.chdir(__dirname);
const files = ['core', 'rig', 'items', 'items2', 'world', 'room', 'player', 'combat', 'foes', 'foes2', 'bosses', 'bosses2', 'bosses3', 'voices', 'map1', 'map2', 'map3', 'map4', 'map5', 'map6', 'map7', 'map8', 'map9', 'story', 'story2', 'story3', 'clothes', 'scene', 'props2', 'stage', 'icons', 'paint', 'dress', 'life', 'main', 'hud', 'menus', 'ui', 'gallery'];
if (!fs.existsSync('assets/sfx.js') || process.argv.includes('--sounds')) {
  const cues = {}, dirs = ['rendered', 'rendered2', 'rendered3', 'rendered4', 'rendered5']; let base = 0;
  for (const d of dirs) { // five Earshot batches joined end to end; later batches replace stand-ins from earlier ones
    const list = JSON.parse(fs.readFileSync(d + '/manifest.json')).sounds, { sprite } = JSON.parse(fs.readFileSync(d + '/sfx.json')), fresh = {};
    for (const s of list) { if (!s.ok || !sprite[s.name]) { console.warn('skipped', s.name); continue; } let [a, l] = sprite[s.name].map(v => v / 1000); const role = s.name.replace(/_\d+$/, ''); if (role === 'roar') { a += 2.7; l = 2.4; } (fresh[role] ??= []).push([+(base + a).toFixed(4), +l.toFixed(4)]); }
    Object.assign(cues, fresh); base += +cp.execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', d + '/sfx.wav']);
  }
  const b = cp.execFileSync('ffmpeg', ['-v', 'error', ...dirs.flatMap(d => ['-i', d + '/sfx.wav']), '-filter_complex', dirs.map((_, i) => `[${i}:a]aresample=48000,aformat=channel_layouts=mono[a${i}]`).join(';') + ';' + dirs.map((_, i) => `[a${i}]`).join('') + `concat=n=${dirs.length}:v=0:a=1`, '-c:a', 'libmp3lame', '-b:a', '64k', '-f', 'mp3', 'pipe:1'], { maxBuffer: 5e7 });
  fs.mkdirSync('assets', { recursive: true }); fs.writeFileSync('assets/sfx.js', `const SFX_CUES=${JSON.stringify(cues)};\nconst SFX_DATA="${b.toString('base64')}";\n`); console.log(Object.keys(cues).length, 'cue groups', b.length, 'bytes');
}
const face = (n, f, w) => `@font-face{font-family:"${n}";font-weight:${w};font-display:block;src:url(data:font/woff2;base64,${fs.readFileSync('assets/' + f).toString('base64')}) format("woff2")}`;
const css = [['Grenze Gotisch', 'grenze.woff2', '100 900'], ['Alegreya Sans', 'alegreya-500.woff2', '400 500'], ['Alegreya Sans', 'alegreya-700.woff2', '600 800']].filter(f => fs.existsSync('assets/' + f[1])).map(f => face(...f)).join('\n');
const js = ['assets/sfx.js', ...files.map(f => `js/${f}.js`)].map(f => `<script>\n${fs.readFileSync(f, 'utf8')}</script>`).join('\n');
const out = fs.readFileSync('src.html', 'utf8').replace('/*FONTS*/', () => css).replace('<!--SCRIPTS-->', () => js); fs.writeFileSync('Saltgrave.html', out); fs.writeFileSync('index.html', out); console.log('Saltgrave.html & index.html', (out.length / 1024 | 0) + ' KB');

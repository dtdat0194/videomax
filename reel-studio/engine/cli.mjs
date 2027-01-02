#!/usr/bin/env node
// One command line for every deterministic step. Agents call this; they never write their own ffmpeg or browser code.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn, spawnSync } from 'node:child_process'; import { ROOT, open } from './browser.mjs';
import { validate, markDone, status, approve } from './state.mjs';
const [cmd, slug, ...rest] = process.argv.slice(2), opt = {}; for (let i = 0; i < rest.length; i++) if (rest[i].startsWith('--')) { const k = rest[i].slice(2); opt[k] = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : true; } else (opt._ ||= []).push(rest[i]);
const V = slug && path.join(ROOT, 'videos', slug), out = V && path.join(V, 'out'); const die = m => { console.error(m); process.exit(1); };
const run = (c, a, o = {}) => { const r = spawnSync(c, a, { stdio: ['ignore', 'inherit', 'inherit'], ...o }); if (r.status) die(`${c} failed (${r.status})`); return r; };
const py = () => [path.join(ROOT, '.venv/bin/python'), process.env.STUDIO_PY].find(p => p && fs.existsSync(p)) || 'python3';
const mk = d => (fs.mkdirSync(d, { recursive: true }), d);
const nums = s => String(s).split(',').map(Number);
async function sheet(times, { scale = .3, samples = 2, file, cols = 6, only }) {
  const s = await open(slug, { scale, only }), d = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-')); const T = times(s.info);
  for (let i = 0; i < T.length; i++) fs.writeFileSync(path.join(d, `${String(i).padStart(4, '0')}.jpg`), await s.frame(T[i], +samples));
  if (s.log.length) console.log('page log:', [...new Set(s.log)].slice(0, 8).join('\n')); await s.close();
  cols = Math.min(cols, T.length); const txt = T.map((t, i) => `drawtext=text='${t.toFixed(2)}':x=8:y=h-26:fontsize=20:fontcolor=white:box=1:boxcolor=black@.6:enable='eq(n,${i})'`).join(',');
  run('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-i', path.join(d, '%04d.jpg'), '-vf', `${txt},tile=${cols}x${Math.ceil(T.length / cols)}:padding=4:color=0x555555`, '-frames:v', '1', '-q:v', '3', '-update', '1', file]); fs.rmSync(d, { recursive: true }); console.log(file);
}
/** how far the picture moves inside one shutter, per frame, measured at 1/8 size: decides the number of blur samples */
async function speed(A, N, fps) {
  const W = 4, out = Array(N), s = await Promise.all([...Array(W)].map(() => open(slug, { scale: .125, captions: 0 }))); let next = 0;
  await Promise.all(s.map(async o => { while (next < N) { const i = next++; out[i] = await o.page.evaluate(([t, h]) => { const c = document.getElementById('out'), g = c.getContext('2d'), D = x => (window.__draw(x, 1), g.getImageData(0, 0, c.width, c.height).data); const a = D(t - h), b = D(t + h); let d = 0; for (let k = 1; k < a.length; k += 4) d += Math.abs(a[k] - b[k]); return d / (a.length / 4); }, [(A + i) / fps, .2 / fps]); } await o.close(); })); return out;
}
async function render({ scale = 1, samples = 8, workers, file, from = 0, to }) {
  const s0 = await open(slug, { scale: .1 }), { duration, fps } = s0.info; await s0.close(); const A = Math.round(from * fps), N = Math.round((to ?? duration) * fps) - A;
  workers = +(workers || (process.platform === 'darwin' ? Math.max(2, Math.floor(os.cpus().length / 3)) : 2)); const d = mk(path.join(out, `frames-${scale}`)); let next = 0, done = 0; const t0 = Date.now(), stamp = path.join(d, 'stamp'), h = validate.hash(slug) + `/${samples}`;
  if (!fs.existsSync(stamp) || fs.readFileSync(stamp, 'utf8') !== h) { fs.rmSync(d, { recursive: true }); mk(d); fs.writeFileSync(stamp, h); }   // same inputs: resume; changed inputs: start again
  const v = +samples >= 8 ? await speed(A, N, fps) : [], many = i => (v[i] > 6 ? samples * 5 : v[i] > 2.2 ? samples * 3 : +samples); if (v.length) { console.log(`fast frames: ${v.filter(x => x > 2.2).length}, very fast: ${v.filter(x => x > 5).length}`); fs.writeFileSync(path.join(out, 'speed.json'), JSON.stringify(v)); }
  await Promise.all([...Array(workers)].map(async () => { const s = await open(slug, { scale });
    while (next < N) { const i = next++, f = path.join(d, `${String(A + i).padStart(5, '0')}.jpg`); if (!fs.existsSync(f)) { const b = await s.frame((A + i) / fps, many(i)); fs.writeFileSync(f + '.tmp', b); fs.renameSync(f + '.tmp', f); } if (++done % 30 === 0) console.log(`${done}/${N} frames, ${((Date.now() - t0) / done / 1000).toFixed(2)} s/frame`); } if (s.log.length) console.log([...new Set(s.log)].slice(0, 5).join('\n')); await s.close(); }));
  const wav = ['mix.wav', 'voice.wav'].map(f => path.join(V, 'voice', f)).find(f => fs.existsSync(f));
  run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-start_number', String(A), '-i', path.join(d, '%05d.jpg'), ...(wav ? ['-ss', String(from), '-i', wav, '-c:a', 'aac', '-b:a', '256k'] : []), '-frames:v', String(N), '-vf', 'scale=in_color_matrix=bt601:in_range=pc:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int+bicubic,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', '-t', String(N / fps), file]); console.log(file);
}
const C = {
  async new() { if (fs.existsSync(V)) die('exists'); for (const d of ['voice', 'props', 'scenes', 'qa', 'out']) mk(path.join(V, d)); fs.writeFileSync(path.join(V, 'brief.json'), JSON.stringify({ slug, topic: opt.topic || '', language: opt.lang || 'vi', style: 'midnight', target_seconds: 36, platform: 'instagram-reels' }, null, 2)); console.log(V); },
  async validate() { const e = validate(slug, opt._?.[0]); if (e.length) die(e.map(x => '✗ ' + x).join('\n')); console.log('✓ valid'); },
  async status() { console.log(status(slug)); },
  async done() { const e = validate(slug, opt._[0]); if (e.length) die(e.map(x => '✗ ' + x).join('\n')); markDone(slug, opt._[0]); console.log(status(slug)); },
  async approve() { approve(slug, opt._[0], opt.by || 'owner'); console.log(status(slug)); },
  async voice() { const d = path.join(V, 'voice'); run(py(), [path.join(ROOT, 'engine/audio/voice.py'), '--script', path.join(V, 'script.json'), '--out', d, ...(opt.provider ? ['--provider', opt.provider] : []), ...(opt.voice ? ['--voice', opt.voice] : [])]); run(py(), [path.join(ROOT, 'engine/audio/qa.py'), '--dir', d, '--script', path.join(V, 'script.json')]); },
  async mix() { const s = await open(slug, { scale: .1 }), d = path.join(V, 'voice'); fs.writeFileSync(path.join(d, 'timeline.json'), JSON.stringify(s.info)); await s.close(); run(py(), [path.join(ROOT, 'engine/audio/mix.py'), V]); },
  async info() { const s = await open(slug, { scale: .1 }); console.log(JSON.stringify(s.info, null, 1)); await s.close(); },
  async still() { const s = await open(slug, { scale: +(opt.scale || .5), only: opt.only || '' }); mk(path.join(V, 'qa')); for (const t of nums(opt.t)) { const f = path.join(V, 'qa', `still-${t.toFixed(2)}.jpg`); const t0 = Date.now(); fs.writeFileSync(f, await s.frame(t, +(opt.samples || 4))); console.log(f, Date.now() - t0, 'ms'); } if (s.log.length) console.log([...new Set(s.log)].join('\n')); await s.close(); },
  async sheet() { mk(path.join(V, 'qa')); const only = opt.scene || ''; await sheet(i => { let a = +(opt.from ?? 0), b = +(opt.to ?? i.duration); if (only) { const s = i.scenes.find(s => s.id === only); a = opt.from ? a : Math.max(0, s.a); b = opt.to ? b : Math.min(s.b, i.duration); } const n = +(opt.n || 24); return [...Array(n)].map((_, k) => a + (b - a) * (k + .5) / n); }, { file: path.join(V, 'qa', `sheet${only ? '-' + only : ''}${opt.from ? '-' + opt.from : ''}.jpg`), scale: +(opt.scale || .3), samples: +(opt.samples || 2), cols: +(opt.cols || 6), only: opt.solo ? only : '' }); },
  async draft() { mk(out); await render({ scale: +(opt.scale || .4), samples: +(opt.samples || 2), workers: opt.workers, from: +(opt.from || 0), to: opt.to && +opt.to, file: path.join(out, 'draft.mp4') }); },
  async render() { mk(out); await render({ scale: +(opt.scale || 1), samples: +(opt.samples || 8), workers: opt.workers, file: path.join(out, `${slug}.mp4`) }); },
  async qa() { run('node', [path.join(ROOT, 'engine/qa/check.mjs'), slug, opt.file || '']); },
  async play() { const { serve } = await import('./browser.mjs'); const s = await serve(4173); console.log(`http://127.0.0.1:4173/engine/runtime/player.html?v=${slug}&scale=.5&play=1`); },
};
if (!C[cmd]) die(`usage: node engine/cli.mjs <${Object.keys(C).join('|')}> <slug> [options]`); await C[cmd]();

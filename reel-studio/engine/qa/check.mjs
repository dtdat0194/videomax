// Measured checks on a finished file. Taste is the critic's job; everything countable is counted here.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { ROOT, open } from '../browser.mjs'; import { PACE } from '../state.mjs';
const [slug, arg] = process.argv.slice(2), V = path.join(ROOT, 'videos', slug), J = f => JSON.parse(fs.readFileSync(path.join(V, f), 'utf8'));
const file = arg || [`out/${slug}.mp4`, 'out/draft.mp4'].map(f => path.join(V, f)).find(f => fs.existsSync(f)), words = J('voice/words.json'), R = [], add = (id, ok, v, want) => R.push({ id, ok, value: v, want });
const s = await open(slug, { scale: .1 }), I = s.info; await s.close();
const pr = JSON.parse(spawnSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file]).stdout), v = pr.streams.find(x => x.codec_type === 'video'), a = pr.streams.find(x => x.codec_type === 'audio');
add('size', v.width / v.height === 9 / 16, `${v.width}x${v.height}`, '9:16'); add('fps', v.r_frame_rate === '30/1', v.r_frame_rate, '30/1'); add('audio', !!a, a?.codec_name, 'present'); add('length', Math.abs(pr.format.duration - I.duration) < .1, (+pr.format.duration).toFixed(2), I.duration.toFixed(2));
const l = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'ebur128=peak=true', '-vn', '-f', 'null', '-'], { encoding: 'utf8' }).stderr, lu = +l.match(/I:\s+(-?[\d.]+) LUFS/g)?.pop().match(/-?[\d.]+/)[0], tp = +l.match(/Peak:\s+(-?[\d.]+)/g)?.pop().match(/-?[\d.]+/)[0]; add('loudness', Math.abs(lu + 14) <= 1, lu, '-14 ±1 LUFS'); add('peak', tp <= -.9, tp, '≤ -1 dBTP');
const wpm = words.length / (words.at(-1).e - words[0].s) * 60; const [lo, hi] = PACE[J('script.json').lang || 'en'].wpm; add('pace', wpm >= lo && wpm <= hi, Math.round(wpm), `${lo}-${hi} words/min`); add('speech starts', words[0].s < .15, words[0].s, '< 0.15 s');
let gap = 0; words.forEach((w, i) => i && (gap = Math.max(gap, w.s - words[i - 1].e))); add('longest pause', gap <= .6, gap.toFixed(2), '≤ 0.6 s');
const b = I.pages.filter(p => p.box || p.big).length / I.pages.length; add('key words shown', b >= .3 && b <= .62, (b * 100).toFixed(0) + '%', '30-62%');
// frame analysis at 90x160, 10 fps
const W = 90, H = 160, raw = spawnSync('ffmpeg', ['-v', 'error', '-i', file, '-vf', `fps=10,scale=${W}:${H}:flags=area,format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 }).stdout, n = raw.length / (W * H), px = (f, x, y) => raw[f * W * H + y * W + x];
let still = 0, worst = [0, 0], low = 0, empty = [], lowAt = [];
for (let f = 0; f < n; f++) { let d = 0, ink = 0, bot = 0; for (let y = 42; y < H; y++) for (let x = 0; x < W; x++) { const p = px(f, x, y); if (f && Math.abs(p - px(f - 1, x, y)) > 5) d++; if (Math.abs(p - 32) > 12) { ink++; if (y > 133) bot++; } } if (f) { if (d < 12) still += .1; else still = 0; if (still > worst[0]) worst = [still, f / 10]; } if (ink < 60) empty.push(f / 10); if (bot > 90) lowAt.push(f / 10); }
add('longest still picture', worst[0] <= .65, `${worst[0].toFixed(1)} s ending ${worst[1]}`, '≤ 0.6 s'); add('empty stage', empty.length <= 2, empty.slice(0, 8), 'never'); add('below y=1600', lowAt.length < n * .2, `${lowAt.length} of ${n} samples ${lowAt.slice(0, 5)}`, '< 20% of samples');
const lens = I.scenes.map(x => x.to - x.from); add('scene length', Math.max(...lens) <= 6, lens.map(x => x.toFixed(1)).join(' '), '≤ 6 s each');
fs.mkdirSync(path.join(V, 'qa'), { recursive: true }); fs.writeFileSync(path.join(V, 'qa/measured.json'), JSON.stringify({ file: path.relative(ROOT, file), results: R }, null, 1));
for (const r of R) console.log(r.ok ? '✓' : '✗', r.id.padEnd(22), String(r.value).padEnd(28), 'want', r.want); process.exit(R.every(r => r.ok) ? 0 : 1);

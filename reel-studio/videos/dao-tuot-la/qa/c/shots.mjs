import { open } from '/Users/datdao/Downloads/Projects/videomax-studio/reel-studio/engine/browser.mjs'; import fs from 'node:fs';
const [only, ts, sc = '.5', n = '6'] = process.argv.slice(2), s = await open('dao-tuot-la', { scale: +sc, only: only === '-' ? '' : only }), d = '/Users/datdao/Downloads/Projects/videomax-studio/reel-studio/videos/dao-tuot-la/qa/c/';
if (ts === 'cuts') { for (const c of s.info.scenes) for (const e of [-1, 1]) fs.writeFileSync(`${d}cut-${c.id}-${e < 0 ? 'a' : 'b'}.png`, await s.frame(c.from + e * .001, 1, 'image/png')); }
else for (const t of ts.split(',')) { const a = Date.now(); fs.writeFileSync(`${d}${t}.jpg`, await s.frame(+t, +n)); const st = await s.page.evaluate(t => window.__draw(t, 1), +t); console.log(t, Date.now() - a, 'ms', JSON.stringify(st)); }
if (s.log.length) console.log([...new Set(s.log)].slice(0, 5)); await s.close();

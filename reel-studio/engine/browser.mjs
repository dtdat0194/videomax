import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url); export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.html': 'text/html', '.woff2': 'font/woff2', '.wav': 'audio/wav', '.png': 'image/png', '.jpg': 'image/jpeg' };
export function serve(port = 0) { return new Promise(r => { const s = http.createServer((q, a) => { const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); return a.end(); } a.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(a); }); s.listen(port, '127.0.0.1', () => r(s)); }); }
export async function open(slug, { scale = 1, only = '', captions = 1 } = {}) {
  let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
  const srv = await serve(), mac = process.platform === 'darwin';
  const b = await pw.chromium.launch({ args: mac ? ['--use-angle=metal', '--ignore-gpu-blocklist'] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 }), log = [];
  p.on('console', m => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text())) log.push(m.text()); }); p.on('pageerror', e => log.push(String(e)));
  await p.goto(`http://127.0.0.1:${srv.address().port}/engine/runtime/player.html?v=${slug}&scale=${scale}&only=${only}&captions=${captions}`);
  await p.waitForFunction('window.__ready||window.__error', null, { timeout: 240000 }); const err = await p.evaluate('window.__error'); if (err) { await b.close(); srv.close(); throw new Error(err + '\n' + log.join('\n')); }
  const info = await p.evaluate('window.__info'), frame = async (t, n = 1, type = 'image/jpeg') => Buffer.from(await p.evaluate(([t, n, y]) => window.__frame(t, n, y), [t, n, type]), 'base64');
  return { page: p, info, log, frame, close: async () => { await b.close(); srv.close(); } };
}

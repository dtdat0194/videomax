import * as M from './motion.js';
import { makeStage } from './stage.js';
import { makeClock, buildPages } from './words.js';
import { drawCaptions } from './captions.js';
import { makeGiants, drawGiants, punch } from './giants.js';
const q = new URLSearchParams(location.search), slug = q.get('v'), scale = +(q.get('scale') || 1), only = q.get('only');
const J = async p => { const r = await fetch(p + '?' + Date.now()); if (!r.ok) throw new Error(`${p}: ${r.status}`); return r.json(); };
const V = `/videos/${slug}`;
async function boot() {
  const sb = await J(`${V}/storyboard.json`), script = await J(`${V}/script.json`), words = await J(`${V}/voice/words.json`);
  const packDir = `/styles/${script.style || 'midnight'}`, style = await J(`${packDir}/style.json`), { w, h } = style.canvas, L = style.languages?.[script.lang], B = sb.base ? `/videos/${sb.base}` : V;
  const tr = s => script.labels?.[s] ?? s;   // on-screen text: scenes write English, script.json `labels` translates it
  for (const [n, f] of [['Sans', style.fonts.sans], ['Mono', style.fonts.mono], ['Giant', style.fonts.giant]]) for (const [i, u] of [L?.fonts[n.toLowerCase()] ?? f].flat().entries()) { const ff = new FontFace(n, `url(${packDir}/${u})`, { ...(i && { unicodeRange: L.range }), weight: { Sans: '100 1000', Mono: '700', Giant: '400' }[n] }); await ff.load(); document.fonts.add(ff); }
  const gl = document.createElement('canvas'), out = document.getElementById('out'); out.width = Math.round(w * scale); out.height = Math.round(h * scale);
  const g = out.getContext('2d', { willReadFrequently: false }); g.imageSmoothingQuality = 'high';
  g.font = `${style.caption.activeWeight} ${style.caption.size}px Sans`;
  const pages = buildPages(words, script.emph, s => g.measureText(s).width, style.caption);
  const stage = makeStage({ w, h, scale, bg: style.bg, canvas: gl }), clock = makeClock(words, pages), THREE = stage.THREE;
  const giants = makeGiants(sb.giants, clock.cue, (s, size) => { g.font = `400 ${size}px Giant`; return g.measureText(s).width; }, L && (g.font = '400 1000px Giant', g.measureText('H').actualBoundingBoxAscent / 1000));
  // a word shown giant leaves the caption: the small words gather round the big one
  const big = giants.filter(G => !G.keep).map(G => G.s); for (const p of pages) { const bx = p.ws[p.box]; p.big = p.ws.some(w => big.includes(w.s)); p.ws = p.ws.filter(w => !big.includes(w.s)); p.box = p.ws.indexOf(bx); if (p.ws.length) p.s = Math.max(p.s, p.ws[0].s); }
  const shown = pages.filter(p => p.ws.length), bgc = document.createElement('canvas'); bgc.width = out.width; bgc.height = out.height;
  const bgx = bgc.getContext('2d'), bgt = giants.length ? stage.setBackdrop(bgc) : null; bgx.scale(scale, scale); const mk = document.createElement('canvas'); mk.width = out.width; mk.height = out.height; const mkx = mk.getContext('2d'); mkx.scale(scale, scale);
  const pack = await import(`${packDir}/index.js`), kit = pack.default({ THREE, style, scale, tr });
  const at = c => c.t ?? clock.cue(...(Array.isArray(c) ? c : [c])) , time = c => (typeof c === 'number' ? c : Array.isArray(c) || typeof c === 'string' ? at(c) : (c.cue ? clock.cue(...c.cue) : 0) + (c.offset || 0));
  const duration = sb.duration ? time(sb.duration) : clock.end + (sb.tail ?? 0.6);
  const scenes = [];
  for (const s of sb.scenes) {
    if (only && !only.split(',').includes(s.id)) continue;
    const from = s.from === 'start' ? 0 : time(s.from), to = s.to === 'end' ? duration : time(s.to), root = new THREE.Group(); root.name = s.id; stage.scene.add(root);
    const S = { ...M, M, THREE, root, cue: clock.cue, from, to, duration, kit, P: style.palette, style, scale, spec: s, videoDir: B, tr, prop: async n => (await import(`${B}/props/${n}.js`)).default({ THREE, kit, P: style.palette, ...M }) };
    const api = await (await import(`${B}/scenes/${s.id}.js`)).default(S);
    scenes.push({ id: s.id, from, to, a: from - (s.pre ?? 0), b: to + (s.post ?? 0), root, api });
  }
  const upd = t => { t = Math.min(duration - 1e-4, Math.max(0, t)); stage.resetCam(); for (const s of scenes) { const on = t >= s.a && t < s.b; s.root.visible = on; if (on) { s.api.update(t); if (t >= s.from && t < s.to && s.api.camera) s.api.camera(t, stage.cam); } } if (giants.length) { stage.cam.zoom *= 1 + punch(t, giants); stage.cam.roll += M.drift(t, 5, .22) * .004; } };
  // shaders compile once, for every scene, so the first frame of a chunk equals the same frame in any other chunk
  for (const s of scenes) { s.root.visible = true; } stage.renderer.compile(stage.scene, stage.camera);
  window.__info = { duration, fps: style.canvas.fps, w, h, scenes: scenes.map(({ id, from, to, a, b }) => ({ id, from, to, a, b })), pages: pages.map(p => ({ text: p.ws.map(w => w.w).join(' '), s: p.s, out: p.out, box: p.box < 0 ? null : p.ws[p.box].w, big: p.big })) };
  window.__draw = (t, n = 8) => {
    if (bgt) { drawGiants(bgx, mkx, t, giants, style.bg, .5 / style.canvas.fps); bgt.needsUpdate = true; }
    const st = stage.render(t, n, 0.5 / style.canvas.fps, upd); stage.resetCam();
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(gl, 0, 0); g.setTransform(scale, 0, 0, scale, 0, 0);
    for (const s of scenes) if (t >= s.a && t < s.b && s.api.hud) { g.save(); g.fillText = (x, ...a) => CanvasRenderingContext2D.prototype.fillText.call(g, tr(x), ...a); s.api.hud(g, t); delete g.fillText; g.restore(); }
    if (q.get('captions') !== '0') drawCaptions(g, t, shown, style.caption, sb.shade); return st;
  };
  window.__frame = async (t, n, type = 'image/jpeg', quality = .97) => { window.__draw(t, n); const b = await new Promise(r => out.toBlob(r, type, quality)); const u = new Uint8Array(await b.arrayBuffer()); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  if (q.get('play')) { const a = new Audio(`${V}/voice/mix.wav`); a.controls = true; document.body.append(a); out.style.height = '92vh'; (function f() { window.__draw(a.currentTime, 1); requestAnimationFrame(f); })(); }
  window.__ready = true;
}
boot().catch(e => { window.__error = String(e.stack || e); console.error(e); });

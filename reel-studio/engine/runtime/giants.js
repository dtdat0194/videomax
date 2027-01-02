import { clamp, ease, lerp, seg, drift } from './motion.js';
// Giant words: one key word per beat, drawn on the flat background so every object stands in front of it.
// storyboard.json  "giants": [{ "on":["l1","thud"], "text":"THUD", "base":900, "cap":380, "x":540, "from":"down|left|right", "to":["l2",0] }]
//   keep = true leaves the word in the caption too (use it when objects cross the giant one)
//   base = y of the letters' feet in px (hide them behind the hero), cap = letter height in px, to = when it whips away (default: 1.1 s)
const IN = .24, OUT = .15; let CAP = .72;   // letter height / font size, read from the font in makeGiants
export function makeGiants(list, cue, measure, capRatio) {
  CAP = capRatio || CAP;
  return (list || []).map((G, i) => {
    const s = cue(...G.on), cap = G.cap || 380, size = cap / CAP, w = measure(G.text, size), fit = Math.min(1, (G.maxWidth || 1000) / w);
    const [line, word] = G.on, out = G.to ? cue(...G.to) + (G.offset || 0) : s + 1.1;
    return { base: 900, x: 540, from: 'down', color: '#F4F0EA', ...G, i, s, out, size, fit, line, word, a: s - .1, b: out + OUT };
  });
}
/** pose at t: springs up (or whips in from a side) onto the word, floats, then whips away */
function pose(G, t) {
  const k = clamp((t - G.a) / IN), e = ease.back(k), q = ease.in(clamp((t - G.out) / OUT)), side = { left: -1, right: 1 }[G.from] || 0;
  return { x: G.x + side * (1 - e) * 1000 + drift(t, G.i + 3, .3) * 5 - (side || 1) * q * 1300, y: G.base + (side ? 0 : (1 - e) * (G.cap || 380) * .9) + drift(t, G.i, .4) * 7,
    a: clamp(k * 3), sx: lerp(1.12, 1, ease.back(clamp((t - G.a) / (IN + .12)))), r: drift(t, G.i + 7, .25) * .006 };
}
const rgb = c => [1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16));
/** draw the background layer: n sub-frames over the shutter, averaged, for the same blur as the 3D. `mask` is a second canvas of the same size. */
export function drawGiants(g, mask, t, giants, bg, shutter, n = 16) {
  g.globalCompositeOperation = 'source-over'; g.fillStyle = bg; g.fillRect(0, 0, 1080, 1920); const B = rgb(bg), light = c => `rgb(${rgb(c).map((v, j) => Math.max(0, v - B[j]))})`;   // light added to bg
  for (const G of giants) {
    if (t < G.a || t > G.b) continue;
    const A = pose(G, t - shutter / 2), Z = pose(G, t + shutter / 2), gap = Math.hypot(A.x - Z.x, A.y - Z.y) / n, M = mask, mid = pose(G, t);   // gap: softens the steps between sub-frames on a whip
    M.globalCompositeOperation = 'source-over'; M.globalAlpha = 1; M.fillStyle = '#000'; M.fillRect(0, 0, 1080, 1920); M.globalCompositeOperation = 'lighter'; M.fillStyle = '#fff';   // white on black: no colour can creep in from rounding
    M.font = `400 ${G.size}px Giant`; M.textAlign = 'center'; M.textBaseline = 'alphabetic'; M.filter = gap > 2 ? `blur(${(gap * .6).toFixed(1)}px)` : 'none';
    for (let i = 0; i < n; i++) { const p = pose(G, t + ((i + .5) / n - .5) * shutter); M.save(); M.translate(p.x, p.y); M.rotate(p.r); M.scale(p.sx * G.fit, G.fit * (2 - p.sx)); M.globalAlpha = p.a / n; M.fillText(G.text, 0, 0); M.restore(); }
    const f = M.createLinearGradient(0, mid.y - G.size * CAP * G.fit, 0, mid.y); f.addColorStop(0, light(G.color)); f.addColorStop(.55, light(G.color)); f.addColorStop(1, light(G.foot || '#8d8a86'));
    M.filter = 'none'; M.globalAlpha = 1; M.globalCompositeOperation = 'multiply'; M.fillStyle = f; M.fillRect(0, 0, 1080, 1920);
    g.globalCompositeOperation = 'lighter'; g.drawImage(M.canvas, 0, 0, 1080, 1920);
  }
}
/** small camera punch when a giant lands: {zoom, y} */
export const punch = (t, giants) => giants.reduce((z, G) => z + (t > G.s && t < G.s + .5 ? .03 * (1 - seg(t, G.s, G.s + .5, ease.out)) * seg(t, G.s, G.s + .04) : 0), 0);

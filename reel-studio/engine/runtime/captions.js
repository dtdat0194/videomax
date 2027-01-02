import { clamp, ease, seg } from './motion.js';
/** Draw the word-synced caption for time t on a 1080x1920 2D context. */
export function drawCaptions(g, t, pages, C, shade = .72) {
  const p = pages.find(p => t >= p.s - 0.001 && t < p.out); if (!p) return;
  const F = w => `${w} ${C.size}px Sans`;
  g.save(); g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.lineJoin = 'round';
  g.font = F(C.activeWeight);
  const sp = g.measureText(' ').width * 1.05, W = p.ws.map(w => g.measureText(w.w).width);
  const shown = p.ws.filter(w => t >= w.s - 0.001).length, a = shown - 1;
  const at = n => W.slice(0, n).reduce((s, w) => s + w + sp, -sp);
  // page recentres as each word lands
  const k = ease.out(clamp((t - p.ws[a].s) / 0.1)), width = a ? at(a) + (at(a + 1) - at(a)) * k : at(1);
  const fade = 1 - seg(t, p.out - C.outSec, p.out, ease.linear);
  let x = 540 - width / 2; const base = C.y + C.size * 0.355;
  // soft dark ellipse keeps the text readable over bright objects; storyboard.json `shade` (0..1) makes it stronger when a bright prop sits behind the words
  const r = g.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(0, `rgba(24,24,24,${shade})`); r.addColorStop(.55, `rgba(26,26,26,${Math.max(.4, shade * 1.7 - .82)})`); r.addColorStop(1, 'rgba(32,32,32,0)');
  g.save(); g.globalAlpha = fade; g.translate(540, C.y); g.scale(Math.max(260, width * .75), 120); g.fillStyle = r; g.fillRect(-1, -1, 2, 2); g.restore();
  for (let i = 0; i < shown; i++) {
    const w = p.ws[i], q = clamp((t - w.s) / C.inSec), bold = i === a || i === p.box;
    if (i === p.box) drawBox(g, x, W[i], t - w.s, C, fade);
    g.globalAlpha = fade * ease.out(Math.max(.25, q)); g.font = F(bold ? C.activeWeight : C.spokenWeight);
    g.fillStyle = bold ? C.active : C.spoken; g.filter = q < 1 ? `blur(${(1 - q) * 7}px)` : 'none';
    const own = g.measureText(w.w).width;
    g.fillText(w.w, x + (W[i] - own) / 2, base + (1 - ease.out(q)) * 7); g.filter = 'none';
    x += W[i] + sp;
  }
  g.restore();
}
function drawBox(g, x, w, age, C, fade) {
  const B = C.box, k = a => clamp(a), X0 = x - B.pad, X1 = x + w + B.pad, Y0 = C.y - B.h / 2, Y1 = C.y + B.h / 2, cx = (X0 + X1) / 2, cy = C.y;
  const h = k((age - .03) / .05), tb = ease.out(k((age - .07) / .08)), sd = ease.out(k((age - .12) / .08));
  g.globalAlpha = fade * sd * B.fill; g.fillStyle = B.color; g.fillRect(X0, Y0, X1 - X0, Y1 - Y0);
  g.globalAlpha = fade; g.strokeStyle = B.color; g.lineWidth = B.stroke; g.beginPath();
  if (tb > 0) for (const y of [Y0, Y1]) { g.moveTo(cx - (cx - X0) * tb, y); g.lineTo(cx + (X1 - cx) * tb, y); }
  if (sd > 0) for (const q of [X0, X1]) { g.moveTo(q, cy - (cy - Y0) * sd); g.lineTo(q, cy + (Y1 - cy) * sd); }
  g.stroke();
  if (h > 0) for (const [a, b] of [[X0, Y0], [X1, Y1]]) { g.beginPath(); g.arc(a, b, B.handle * h, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(a, b, Math.max(0, B.handle * h - 3), 0, 7); g.fillStyle = B.color; g.fill(); }
}

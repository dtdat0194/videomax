// Pure time helpers. Everything is a function of t, so any frame can be rendered alone.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = {
  linear: k => k,
  in: k => k * k * k,
  out: k => 1 - (1 - k) ** 3,
  inOut: k => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2),
  expo: k => (k >= 1 ? 1 : 1 - 2 ** (-10 * k)),
  back: k => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2,          // small overshoot: landings
  sine: k => 0.5 - 0.5 * Math.cos(Math.PI * k),
};
/** 0→1 between times a and b. */
export const seg = (t, a, b, e = ease.inOut) => e(clamp((t - a) / Math.max(1e-6, b - a)));
/** up at a..b, down at c..d */
export const pulse = (t, a, b, c, d, e = ease.inOut) => seg(t, a, b, e) * (1 - seg(t, c, d, e));
/** keyframes [[time, value|array, ease?], ...]; ease belongs to the segment that ends there */
export function keys(t, ks) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [t1, v1, e = ease.inOut] = ks[i], [t0, v0] = ks[i - 1];
    if (t <= t1) { const k = seg(t, t0, t1, e); return Array.isArray(v1) ? v1.map((v, j) => lerp(v0[j], v, k)) : lerp(v0, v1, k); }
  }
  return ks[ks.length - 1][1];
}
/** damped wobble that starts at t0: use for squash on impact, rebounds, shakes */
export const wobble = (t, t0, freq = 5, decay = 7) => (t < t0 ? 0 : Math.sin((t - t0) * freq * 2 * Math.PI) * Math.exp(-(t - t0) * decay));
export function rng(seed = 1) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
/** smooth 1-D noise in [-1,1] for idle drift */
export const drift = (t, seed = 0, f = 0.35) => (Math.sin(t * f * 6.283 + seed * 1.7) + 0.5 * Math.sin(t * f * 11.1 + seed * 4.1)) / 1.5;
/** screen pixels (1080x1920) → world units on the z=0 plane. 100 px = 1 unit, y up, origin = frame centre */
export const px = (x, y) => [(x - 540) / 100, (960 - y) / 100];
/** ballistic drop and bounces: height(t) above rest, given release time, drop height (units), restitution list */
export function bounceHeight(t, t0, h, rest = [0.5, 0.45, 0.35], g = 40) {
  if (t < t0) return { y: h, hits: 0, last: -1 };
  let tt = t - t0, tf = Math.sqrt(2 * h / g);
  if (tt < tf) return { y: h - g * tt * tt / 2, hits: 0, last: -1 };
  tt -= tf; let v = Math.sqrt(2 * g * h), hit = t0 + tf, n = 1;
  for (const r of rest) { v *= r; const T = 2 * v / g; if (tt < T) return { y: v * tt - g * tt * tt / 2, hits: n, last: hit }; tt -= T; hit += T; n++; }
  return { y: 0, hits: n, last: hit };
}
/** times of every floor contact for the same arguments (use in sfx.json and for squash) */
export function bounceHits(t0, h, rest = [0.5, 0.45, 0.35], g = 40) {
  const out = [t0 + Math.sqrt(2 * h / g)]; let v = Math.sqrt(2 * g * h);
  for (const r of rest) { v *= r; out.push(out[out.length - 1] + 2 * v / g); }
  return out;
}

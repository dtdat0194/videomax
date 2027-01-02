// s1 HOOK: light gets out through the holes, microwaves bounce back inside. The shared stage of s1, s2 and s9 lives here.
const PI = Math.PI;
export const ROW = { x: [-3.9, -2.45, -1, .45, 1.9], y: -5.2, z: 2.5, s: .62 }, CUT = [.9, .7, .3, -.5, -.9];
export const OV = [0, -4.4, -4.2], VEE = { A: [-4, 2.9, -2.6], H: [-1.25, 2.9, 2.85], B: [1.5, 2.9, -2.6], amp: .45 }, VEE2 = { ...VEE, A: VEE.B, B: VEE.A }, LEG = Math.hypot(2.75, 5.45);
/** rocking on the feet; every sine is 0 at tt = 0 */
export const idle = (tt, i) => { const w = [5.1, 4.3, 5.9, 4.7, 5.5][i]; return { rot: .045 * Math.sin(w * tt), sway: -.24 * Math.sin(w * tt * 1.13) }; };
export const blink = (t, i) => { const k = (t * .41 + i * .283 + .2) % 1; return k > .5 && k < .545; };
/** place of Pip i in the order, times d */
export const lag = (order, i, d = .07) => order.indexOf(i + 1) * d;

/** Pip with reach. aim: {L, R, lookup}: hand target in Pip's own units, or world:true. pitch: tips the whole Pip away from us (-) or toward us (+) */
export function pipRig(S, pip) {
  const { THREE, clamp } = S, arms = pip.hands.map(h => h.parent), v = new THREE.Vector3(), D = new THREE.Vector3(0, -1, 0), q = new THREE.Quaternion();
  return ({ pitch = 0, L, R, ...o }) => {
    arms.forEach(a => { a.rotation.set(0, 0, 0); a.scale.set(1, 1, 1); }); pip.pose(o); pip.rotation.x = pitch;
    [L, R].forEach((r, i) => { if (!r || r.k <= 0) return; const a = arms[i]; v.set(...r.p); if (r.world) { pip.updateWorldMatrix(true, true); a.parent.worldToLocal(v); } v.sub(a.position); const len = v.length(); q.setFromUnitVectors(D, v.divideScalar(len)); a.quaternion.slerp(q, clamp(r.k)); a.scale.y = 1 + (clamp(len / .5, .7, 1.8) - 1) * clamp(r.k); });
  };
}
/** The whole stage. draw(t, {kitchen, ovens:[{x, ry, set, soup, waves:[..], flash}], pips:[..]}) sets every control on every call. */
export async function stage(S, n = 1) {
  const { THREE, root, kit, duration } = S, kitchen = await S.prop('kitchen'), pips = [0, 1, 2, 3, 4].map(() => kit.mascot()), rigs = pips.map(p => pipRig(S, p)); root.add(kitchen, ...pips);
  const soft = kit.tex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const d = i / 12; r.addColorStop(d, `rgba(255,255,255,${(Math.exp(-d * d * 4) * (1 - d * d)).toFixed(4)})`); } g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const spot = (c, k, d, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(d, d), kit.mat.glow(c, k, { map: soft, transparent: true, depthWrite: false, ...o })); m.renderOrder = 12; return m; };
  const ovens = []; for (let i = 0; i < n; i++) { const o = await S.prop('oven'), soup = await S.prop('soup'), waves = [await S.prop('wave'), await S.prop('wave')], flash = spot('#5f9dff', 1.5, 3.4); soup.position.set(-1.25, .75, -.7); flash.position.set(-1.25, 2.9, 2.96); o.add(flash); o.cavity.add(soup, ...waves); root.add(o); ovens.push({ o, soup, waves, flash }); }
  // light dots, only on faces turned to us (never on a back)
  const rnd = S.rng(7), dots = pips.map(() => [...Array(8)].map(() => { const m = spot('#fff1bd', 1.5, .17 + .07 * rnd()); m.userData = { a: -.95 + 1.9 * rnd(), h: .45 + .95 * rnd(), p: rnd() * 6 }; root.add(m); return m; }));
  return { kitchen, pips, ovens, spin: t => 2 * PI * 3 * t / duration,
    draw(t, { ovens: O, pips: Q, dot = 0, shadowX = 0 }) {
      kitchen.set({ shadow: 1, shadowX, tape: { show: 0 }, flagA: { k: 0 }, flagB: { k: 0 }, gauge: { rise: 0 } });
      ovens.forEach(({ o, soup, waves, flash }, i) => { const { x = 0, y = 0, ry = 0, rz = 0, set = {}, soup: s = {}, waves: w = [], flash: f = 0 } = O[i]; o.visible = Math.abs(x) < 10.99; o.position.set(x, OV[1] + y, OV[2]); o.rotation.set(0, ry, rz);
        o.set({ cut: 0, explode: 0, glass: 1, glassRing: null, edge: 0, hit: null, solid: 0, ripple: 0, rays: 0, see: 0, haze: 0, lamp: 1, power: 1, bend: 0, swing: 0, plug: 1, dim: 0, ...set });
        soup.set({ spin: this.spin(t), heat: 0, steam: 0, t, still: 0, ...s }); waves.forEach((e, j) => e.set({ glow: 0, head: 0, len: 4.5, ...w[j] })); flash.visible = f > .004; flash.material.opacity = S.clamp(f); flash.scale.setScalar(.75 + .35 * (1 - S.clamp(f))); });
      Q.forEach((p, i) => { const P = { x: ROW.x[i], y: ROW.y, z: ROW.z, s: ROW.s, armL: .12, armR: .12, eyes: 'open', ...p }; rigs[i](P);
        dots[i].forEach(m => { const { a, h, p: ph } = m.userData, r = .9 * Math.pow(Math.sin(PI * (.2 + Math.min(1, h / 1.75) * .8)), .62); const on = dot * S.clamp(2.5 * Math.cos(P.turn || 0)); m.visible = on > .01; m.material.opacity = S.clamp(on * (.8 + .2 * Math.sin(t * 9 + ph))); const sq = 1 - (P.squash || 0); m.position.set(P.x + Math.sin(a) * r * P.s * .86, P.y + (.38 + h * sq) * P.s, P.z + Math.cos(a) * r * P.s * .84 + .05); m.rotation.y = a * .8; }); });
    } };
}
/** hit ring + glow pulse after each time in `hits` */
export const ringAt = (t, hits, x = -1.25, y = 2.9, T = .55) => { const h = hits.filter(h => t >= h && t < h + T).pop(); return h == null ? null : { x, y, k: Math.max(.001, (t - h) / T) }; };
export const flashAt = (t, hits) => hits.reduce((m, h) => m + (t < h ? 0 : Math.min(1, (t - h) / .02) * Math.exp(-(t - h) * 9)), 0);

export default async function (S) {
  const { cue, from, to, seg, keys, pulse, ease, wobble, lerp, clamp } = S, st = await stage(S), { back, out, sine } = ease;
  const tDoor = cue('l1', 'door'), tHoles = cue('l1', 'holes'), tLight = cue('l2', 'Light'), tOut = cue('l2', 'out'), tMic = cue('l2', 'Microwaves'), tAl = cue('l2', 'Almost'), tNone = cue('l2', 'none');
  const LEN = 4.2, hit1 = tMic + .46, v1 = LEG / .4, hit2 = tAl + .27, v2 = LEG / .3, hits = [hit1, hit2];
  const SHADE = [1.0, .85, .6, 2 * PI - .7, 2 * PI - .95], WATCH = [1.5, 1.35, 1.15, 2 * PI - 1.3, 2 * PI - 1.45], END = CUT.map(a => (a < 0 ? a + 2 * PI : a));
  return {
    update(t) {
      const w = (h, v, V, off) => ({ ...V, len: LEN, head: Math.max(0, LEG + (t - h) * v), glow: seg(t, h - LEG / v, h - LEG / v + .05) * (1 - seg(t, off - .12, off)) });
      const jolt = .07 * hits.reduce((m, h) => m + wobble(t, h, 9, 13), 0) * (1 - seg(t, to - .15, to));
      const pips = ROW.x.map((_, i) => {
        const I = idle(t, i), a = tHoles - .06 + lag([3, 2, 4, 1, 5], i), b = tOut - .06 + lag([3, 4, 2, 5, 1], i, .06), c = tMic + .02 + lag([3, 2, 4, 1, 5], i, .04), d = hit1 - .09 + lag([3, 2, 4, 1, 5], i, .05), d2 = hit2 - .05 + lag([3, 2, 4, 1, 5], i, .035), e = tNone - .03 + lag([5, 1, 4, 2, 3], i, .06);
        const peek = i === 1 ? -.95 : i === 3 ? .95 : 0;   // P2 and P4 look at P3
        const turn = PI + peek * pulse(t, tDoor - .04 + i * .02, tDoor + .12 + i * .02, tHoles - .2, tHoles - .04) + (SHADE[i] - PI) * seg(t, b, b + .17, back) + (WATCH[i] - SHADE[i]) * seg(t, c, c + .2) + (END[i] - WATCH[i]) * seg(t, e, e + .2, back);
        const leanIn = seg(t, a, a + .2, back) * (1 - seg(t, b - .06, b + .1)), shade = seg(t, b, b + .15, back) * (1 - seg(t, c + .02, c + .2)), duck = seg(t, d, d + .09, out) * (1 - .22 * seg(t, d + .12, d + .26)) + .28 * pulse(t, d2, d2 + .07, d2 + .1, d2 + .22), up = seg(t, e, e + .17, back), low = duck * (1 - up);
        const point = i === 2 ? pulse(t, tDoor - .12, tDoor + .03, tHoles + .35, tHoles + .55, back) : 0, near = i < 3 ? 'L' : 'R', s = i < 3 ? -1 : 1;
        return { rot: I.rot * (1 - .7 * low), sway: I.sway + .5 * wobble(t, a + .1, 4, 6) + .55 * wobble(t, b + .1, 4, 6) + .8 * wobble(t, d + .05, 5, 5) + .5 * wobble(t, e + .1, 4.5, 7) * (1 - seg(t, to - .1, to)), turn,
          pitch: -.17 * leanIn + .1 * shade + .1 * low, squash: -.1 * leanIn + .06 * shade + .43 * low + .05 * pulse(t, tLight - .05, tLight + .04, tLight + .06, tLight + .25) + .05 * Math.sin(t * 26 + i) * low * .4,
          armR: .12 + .68 * point + .1 * leanIn + .3 * low, armL: .12 + .1 * leanIn + .3 * low, [near]: { p: [s * .2, 1.3, .84], k: shade },
          eyes: t < b + .05 ? 'open' : t < c + .06 ? 'shut' : t < d ? 'open' : t < e + .06 ? 'wide' : t > e + .2 && t < e + .27 && i !== 2 ? 'shut' : 'open' };
      });
      st.draw(t, { dot: .95 * pulse(t, tOut - .04, tOut + .1, tMic - .04, tMic + .14), pips, ovens: [{ x: 0, y: 0, set: {
        ripple: clamp((t - tHoles + .04) / .6), lamp: keys(t, [[tLight - .08, 1], [tLight + .05, 1.5, out], [tMic - .05, 1.5], [tMic + .15, 1]]),
        rays: keys(t, [[tLight - .03, 0], [tLight + .05, .05], [tOut - .07, .05], [tOut + .1, .95, back], [tMic - .05, .85], [tMic + .14, 0]]) * (1 + .05 * Math.sin(t * 23) * seg(t, tOut, tOut + .2)),
        see: .45 * pulse(t, tMic - .02, tMic + .14, tNone + .05, tNone + .3), hit: ringAt(t, hits) }, waves: [w(hit1, v1, VEE, hit1 + .5), w(hit2, v2, VEE2, hit2 + .32)], flash: .85 * flashAt(t, hits), rz: jolt * .12 }] });
    },
    camera(t, cam) {
      const k = pulse(t, tAl - .12, hit2, tNone + .12, to - .1), a = hits.reduce((m, h) => m + (t >= h ? Math.exp(-(t - h) * 12) * Math.cos((t - h) * 70) : 0), 0) * (1 - seg(t, to - .2, to - .1));
      const j = .06 * pulse(t, .15, 1.35, 1.45, 1.9);   // slow push toward the holes while the first line is read
      cam.zoom = 1 + .1 * k + j; cam.tx = -.45 * k - 1.2 * j; cam.ty = -2 * k - 2 * j; cam.y = -.06 * a;
    },
  };
}

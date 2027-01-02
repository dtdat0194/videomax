// s1 HOOK: frozen at the left, split at the right. Everything s2..s9 share lives here too: set-up, full control sets, named poses, Pip helpers, tags.
const PI = Math.PI;

// ---------- full control sets: every control of every prop, so a frame never depends on the one before
export const DEF = {
  pipe: { cut: 0, frost: 0, bulge: 0, split: 0, wheel: 0, heal: 0, shake: 0 },
  fill: { grow: 0, tip: -1.8, water: 1, push: 0, spray: 0, drip: 0, gush: 0, chips: 0, flow: 0, melt: 0, flash: 0 },
  faucet: { open: 0, cut: 0, stream: 0, bead: 0, lean: 0, flash: 0 },
  gauge: { needle: .04, hot: 0, shake: 0 },
  stage: { pool: 0, snow: 0, warm: 1, cold: 1, cloud: 0, cloudPop: 0, cloudFrom: 2.4 },
  sample: { ice: 0, slide: 0, glow: 0 },
};
/** over(pose, {pipe:{..}, fill:{..}}) = the pose with some controls changed */
export const over = (a, b = {}) => { const o = {}; for (const k of ['pipe', 'fill', 'faucet', 'gauge', 'stage']) o[k] = { ...DEF[k], ...a[k], ...b[k] }; return o; };
// ---------- named poses of the props
export const HOME = over({ pipe: { frost: 1, split: 1 }, fill: { grow: 1, tip: -1.1, chips: 1 }, stage: { pool: 1 } });
export const CUT_PLUG = over({ pipe: { cut: 1, frost: .7 }, fill: { grow: 1 }, gauge: { needle: .1 } });
export const CUT_TRAPPED = over(CUT_PLUG, { faucet: { cut: 1 }, gauge: { needle: .15 } });
export const CUT_TIGHT = over(CUT_TRAPPED, { fill: { tip: -1.1 }, gauge: { needle: .3 } });
export const CUT_LIMIT = over(CUT_TIGHT, { pipe: { frost: 1, bulge: 1 }, fill: { push: 1 }, gauge: { needle: .95, hot: 1 } });
export const CUT_BURST = over(CUT_TIGHT, { pipe: { frost: 1, split: 1 }, fill: { chips: 1 }, gauge: { needle: .04 }, stage: { pool: 1 } });
export const CUT_TRICKLE = over(CUT_TIGHT, { pipe: { frost: 1 }, faucet: { open: .35, stream: .45 }, fill: { flow: .5 }, gauge: { needle: .12 } });
// ---------- named poses of the five Pips (arrays P1..P5)
const BASE = { x: 0, y: -.92, z: -.25, s: .62, turn: 0, rot: 0, lean: 0, squash: 0, sway: 0, pitch: 0, armL: .12, armR: .12, eyes: 'open' };
export const ROW = [-3.4, -2.25, -1.1, -.1, 2.9].map(x => ({ ...BASE, x }));
export const ROW_HOME = [{ turn: .5, eyes: 'wide' }, { turn: .3 }, { turn: -.5, armL: .45 }, { turn: .6, eyes: 'wide' }, { turn: -.5, armL: .42 }].map((o, i) => ({ ...ROW[i], ...o }));
export const ROW_BACK = [-4, -3.05, -2.1, -1.15, 3].map((x, i) => ({ ...BASE, x, turn: i < 4 ? .5 : -.5, eyes: 'wide' }));
export const SWIM = { ...BASE, x: -.6, y: -2.35, z: .25, s: .42, armL: .3, armR: .3 };   // P3, with draw({ring: {k: 1}})
export const LEVER = { ...BASE, x: 4, y: -1.3, z: .62, lean: -.25, armL: .2, armR: .12, squash: .2, eyes: 'effort' };   // P5 pushing the lever

// ---------- Pip helpers (pure functions of t)
const num = v => typeof v === 'number', sm = k => (k = Math.min(1, Math.max(0, k)), k * k * (3 - 2 * k));
/** a + b + ... for every number (additive motion on a pose); eyes: the last one given wins */
export const add = (a, ...bs) => { const o = { ...a }; for (const b of bs) if (b) for (const k in b) if (b[k] !== undefined) o[k] = num(b[k]) && num(o[k]) ? o[k] + b[k] : b[k]; return o; };
/** pose a -> b at k (k may overshoot); eyes change at k = .5 */
export const mix = (a, b, k) => { const o = { ...(k < .5 ? a : b) }; for (const n in BASE) if (n !== 'eyes') { const u = a[n] ?? BASE[n], v = b[n] ?? BASE[n]; o[n] = u + (v - u) * k; } return o; };
/** place of Pip i (0..4) in an order like [3,2,4,5,1], times d seconds */
export const lag = (order, i, d = .09) => Math.max(0, order.indexOf(i + 1)) * d;
/** 0 at both edges of the scene, 1 inside */
export const edge = (t, from, to, d = .2) => sm((t - from) / d) * sm((to - t) / d);
/** additive rocking, 0 at the edges of the scene: add(pose, idle(t, i, from, to)) */
export const idle = (t, i, from, to, k = 1) => { const w = [5.1, 4.3, 5.9, 4.7, 5.5][i], e = edge(t, from, to) * k, a = t * w + i * 1.3; return { rot: .035 * e * Math.sin(a), sway: -.2 * e * Math.sin(a * 1.13), squash: .018 * e * Math.sin(a * 2), turn: .05 * e * Math.sin(a * .47) }; };
/** true while Pip i blinks; never within .15 s of the edges */
export const blink = (t, i, from, to) => { const k = (t * .55 + i * .283 + .2) % 1; return k > .5 && k < .56 && t > from + .15 && t < to - .15; };
/** jump from pose p0 to p1 between a and b, h high: crouch before, stretch in the air, squash after */
export const hop = (t, a, b, p0, p1, h = .5) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))), air = 4 * k * (1 - k), o = mix(p0, p1, sm(k)), pre = sm((t - a + .09) / .09) * (t < a), post = t >= b ? Math.exp(-(t - b) * 15) : 0;
  o.y += h * air; o.squash += .16 * pre - .12 * air + .24 * post * sm((t - b) / .03); o.armL += .3 * air; o.armR += .3 * air; o.sway += -.3 * Math.sin(2 * PI * k) + .4 * Math.sin((t - b) * 30) * post; return o; };
/** quick steps along the pipe from p0 to p1; turns toward the way it goes; legs rest at both ends */
export const run = (t, a, b, p0, p1, steps) => { const k = Math.min(1, Math.max(0, (t - a) / (b - a))), d = p1.x - p0.x, n = steps || Math.max(2, Math.round(Math.abs(d) / .28)), o = mix(p0, p1, sm(k)), go = sm(k * 5) * sm((1 - k) * 5); o.walk = k > 0 && k < 1 ? k * n : null; o.turn += (Math.sign(d) * 1.05 - o.turn) * go; o.lean += -Math.sign(d) * .1 * go; o.sway += .25 * Math.sin(k * n * PI) * go; return o; };
/** additive "no" with the head between a and b */
export const nope = (t, a, b, n = 2) => { const k = (t - a) / (b - a); return k <= 0 || k >= 1 ? {} : { turn: .5 * Math.sin(2 * PI * n * k) * Math.sin(PI * k), sway: -.3 * Math.sin(2 * PI * n * k) * Math.sin(PI * k) }; };
/** additive shiver, k 0..1 */
export const shiver = (t, k) => ({ rot: .035 * k * Math.sin(t * 71), x: .012 * k * Math.sin(t * 83), squash: .06 * k, armL: .08 * k, armR: .08 * k });
/** zoom z round a world point that keeps its place on screen. Blend by easing z from 1 */
export const focus = (cam, z, x, y) => { cam.zoom = z; cam.tx = x * (1 - 1 / z); cam.ty = y * (1 - 1 / z); };

// ---------- tags
/** const g = tag(S, 'Closed', 2.5, -3.55, 2.2); in update: g.show(t, a, b). k stays 1 if b >= S.to (and a <= S.from), so it does not pop at a join */
export function tag(S, text, x, y, z = 2.2, { size = 44, parent = S.root } = {}) {
  const m = S.kit.label(text, { size, weight: 700, bg: 'rgba(22,23,26,.82)', pad: 16 }); m.position.set(x, y, z); m.material.depthTest = false; m.visible = false; parent.add(m);
  m.show = (t, a, b) => { const k = (a <= S.from ? 1 : S.seg(t, a, a + .12, S.ease.back)) * (b >= S.to ? 1 : 1 - S.seg(t, b - .1, b)); m.visible = k > .01; m.scale.setScalar(Math.max(.01, k)); }; return m;
}
/** the 'not to scale' tag, same place in s2..s7: g.show(t, a, b) */
export const illus = S => tag(S, 'Illustration, not to scale', -2.2, -5.6, 3.1, { size: 40 });

// ---------- clocks for everything that drifts in the water. Same value on both sides of every join
/** a: the pipe of s1..s8 (stands still from 'trapped.' to l11). b: the pipe that comes in s8 and closes the loop (0 on the last frame) */
export const clocks = S => { const tr = S.cue('l6', 'trapped.'), t11 = S.cue('l11', 0); return { a: t => (t < tr ? t : t < t11 ? tr : tr + t - t11), b: t => t - S.duration }; };

// ---------- the Pip rig: pose + pitch (+ bends toward us) + L / R = {p: [x,y,z], k, world} hand targets
export function pipRig(S, pip) {
  const { THREE, clamp } = S, arms = pip.hands.map(h => h.parent), v = new THREE.Vector3(), D = new THREE.Vector3(0, -1, 0), q = new THREE.Quaternion();
  return ({ pitch = 0, L, R, ...o }) => {
    arms.forEach(a => { a.rotation.set(0, 0, 0); a.scale.set(1, 1, 1); }); pip.pose(o); pip.rotation.x = pitch;
    [L, R].forEach((r, i) => { if (!r || !(r.k > 0)) return; const a = arms[i]; v.set(...r.p); if (r.world) { pip.updateWorldMatrix(true, true); a.parent.worldToLocal(v); } v.sub(a.position); const len = v.length(); q.setFromUnitVectors(D, v.divideScalar(len)); a.quaternion.slerp(q, clamp(r.k)); a.scale.y = 1 + (clamp(len / .5, .7, 1.8) - 1) * clamp(r.k); });
  };
}
/** one LINE: group with pipe, fill, faucet, gauge. line.set({pipe, fill, faucet, gauge}, clockValue) fills in every control */
export async function makeLine(S, parent = S.root) {
  const g = new S.THREE.Group(), p = {}; for (const n of ['pipe', 'fill', 'faucet', 'gauge']) { p[n] = await S.prop(n); g.add(p[n]); } parent.add(g);
  return { g, ...p, set(o, ft, t = ft) { for (const n in p) p[n].set({ ...DEF[n], t: n === 'fill' || n === 'faucet' ? ft : t, ...o[n] }); } };
}
/** The set-up of every scene. const st = await setup(S, {lines: 1}); then per frame st.draw(t, {
 *    ...pose (HOME, over(CUT_PLUG, {..})), pips: [5 poses], x: 0 (LINE x),
 *    B: {...pose, x} second line (lines: 2, runs on clock b),
 *    cap: {k, x, y, z, rot} on P4, offsets in its own units; mag: {pip: 3, hand: 'L'|'R', aim: [x,y,z], k}: lens lies .8 from the hand toward aim, facing us, at depth z; ring: {k} round P3 }) */
export async function setup(S, { lines = 1 } = {}) {
  const { THREE, root, kit } = S, stage = await S.prop('stage'), line = []; root.add(stage); for (let i = 0; i < lines; i++) line.push(await makeLine(S));
  const pips = ROW.map(() => kit.mascot()), rigs = pips.map(p => pipRig(S, p)), { cap, magnifier: mag, ring } = stage.toys, ck = clocks(S), last = S.spec.id === 's9'; root.add(...pips); pips[3].children[0].add(cap);
  const h = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), X = new THREE.Vector3(), M = new THREE.Matrix4();
  return { stage, line, LINE: line[0].g, ...line[0], pips, clock: ck, draw(t, o) {
    stage.set({ ...DEF.stage, t, ...o.stage }); line[0].g.position.set(o.x || 0, 0, 0); line[0].set(o, last ? ck.b(t) : ck.a(t), t); line[0].g.visible = Math.abs(o.x || 0) < 10.99;
    if (line[1]) { const b = o.B || { ...HOME, x: 11 }; line[1].g.position.set(b.x || 0, 0, 0); line[1].g.visible = Math.abs(b.x || 0) < 10.99; line[1].set(b, ck.b(t), t); }
    o.pips.forEach((p, i) => rigs[i]({ ...BASE, ...p }));
    const c = { k: 0, x: 0, y: 0, z: 0, rot: 0, ...o.cap }; cap.visible = c.k > .01; cap.scale.setScalar(Math.max(.01, c.k)); cap.position.set(c.x, 1.42 + c.y, c.z); cap.rotation.set(0, 0, c.rot);
    const g = o.mag; mag.visible = !!g && g.k > .01; if (mag.visible) { const p = pips[g.pip ?? 3]; p.updateWorldMatrix(true, true); p.hands[g.hand === 'L' ? 0 : 1].getWorldPosition(h); Y.set(g.aim[0] - h.x, g.aim[1] - h.y, .12).normalize(); Z.set(0, 0, 1).addScaledVector(Y, -Y.z).normalize(); X.crossVectors(Y, Z); mag.position.set(h.x, h.y, g.aim[2]); mag.quaternion.setFromRotationMatrix(M.makeBasis(X, Y, Z)); mag.scale.setScalar(.85 * g.k); }
    const r = o.ring, q = o.pips[2]; ring.visible = !!r && r.k > .01; if (ring.visible) { const s = (q.s ?? .62) / .42; ring.position.set(q.x, q.y + .38 * s, q.z); ring.scale.setScalar(s * r.k); ring.rotation.set(0, q.turn || 0, q.rot || 0); }
  } };
}
/** glints that run over the frost, left to right: gl.show(t, t0) with one or more start times */
export function glitter(S) {
  const { THREE, kit, root } = S, map = kit.tex(64, 64, g => { const c = g.createRadialGradient(32, 32, 0, 32, 32, 30); c.addColorStop(0, '#fff'); c.addColorStop(.25, 'rgba(255,255,255,.35)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 5 : 31; g.lineTo(32 + r * Math.cos(a), 32 + r * Math.sin(a)); } g.fill(); });
  const L = [[-3.75, -1.4, .5], [-3.45, -2.2, .7], [-3.2, -1.15, .8], [-2.95, -1.8, .55], [-2.65, -2.45, .6], [-2.5, -1.3, .75], [-2.15, -1.95, .8], [-1.9, -1.25, .5], [-1.75, -2.3, .6]].map(([x, y, d]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(d, d), kit.mat.glow('#ffffff', 1.8, { map, transparent: true, depthWrite: false, depthTest: false })); m.position.set(x, y, 1.25); m.renderOrder = 8; root.add(m); return m; });
  return { show(t, ...T) { L.forEach((m, i) => { let k = 0; for (const t0 of T) { const u = (t - t0 - i * .035) / .3; if (u > 0 && u < 1) k = Math.sin(PI * u); } m.visible = k > .01; m.scale.setScalar(Math.max(.01, k)); m.rotation.z = .5 * k + i; }); } };
}
/** arm reach for pointing: reachL / reachR(k, lift) stretch the arm sideways (Pip's own units) */
export const reachL = (k, lift = 0) => ({ p: [-1.6, .74 + lift, .5], k }), reachR = (k, lift = 0) => ({ p: [1.6, .74 + lift, .5], k });
/** the same, but low and in front of the neighbour: for a Pip that stands in the row. side -1 left, 1 right */
export const reachLow = (side, k) => ({ p: [side * 1.35, side < 0 ? .05 : .3, side < 0 ? 1.25 : .95], k });

export default async function (S) {
  const { cue, from, to, seg, keys, pulse, ease, wobble } = S, { back, out, sine } = ease, st = await setup(S), gl = glitter(S);
  const tHere = cue('l1', 'here.'), tSplit = cue('l1', 'split'), tThere = cue('l1', 'there.'), tWhat = cue('l2', 'what'), tBroke = cue('l2', 'broke'), tIt = cue('l2', 'it?');
  const LEFT = [-.35, -.22, -.25, -.28, -.9], RIGHT = [.6, .6, .65, 1.0, -.7], j0 = tWhat - .03, j1 = tBroke - .02, b0 = tIt + .08, b1 = to - .07;
  return {
    update(t) {
      const pips = ROW.map((_, i) => {
        const H = ROW_HOME[i], a = tHere - .17 + lag([3, 2, 4, 5, 1], i, .045), f = tSplit - .02 + lag([5, 4, 3, 2, 1], i, .04), b = tThere - .17 + lag([4, 3, 2, 1, 5], i, .05), n = (i === 3 ? tWhat - .3 : tWhat - .12 + lag([3, 2, 1, 5], i, .05)), e = tIt + .02 + i * .025;
        const kL = pulse(t, a, a + .16, f, f + .14, back), kR = i < 4 ? pulse(t, b, b + .17, n, n + .15, back) : 0;
        const turn = keys(t, [[a, H.turn], [a + .16, LEFT[i], back], [f, LEFT[i]], [f + .15, RIGHT[i] * .6, back], [b, RIGHT[i] * .6], [b + .16, RIGHT[i], back], [e, RIGHT[i]], [e + .2, 0, sine]]);
        let p = { ...H, turn, armL: H.armL + (.12 - H.armL) * (i === 4 ? seg(t, e, e + .2) : seg(t, f, f + .15)), eyes: t < a ? H.eyes : 'open' };
        p = add(p, idle(t, i, from, to), { sway: (.5 * wobble(t, a + .1, 4, 7) + .5 * wobble(t, b + .1, 4, 7) + .7 * wobble(t, f, 5, 7)) * edge(t, from, to, .1), squash: .15 * pulse(t, f, f + .06, f + .07, f + .22) - .06 * pulse(t, b - .05, b + .08, b + .1, b + .3) });
        p.L = i === 4 ? reachL(Math.max(kL, pulse(t, b, b + .17, n + .1, n + .25, back)), t > f ? -.4 : -.15) : reachLow(-1, i ? kL : 0); p.R = i === 3 ? reachR(kR, -.3) : reachLow(1, kR);
        p.lean += .1 * kL * (i > 0 && i < 4); if (t > f && t < b) p.eyes = 'wide';
        if (i === 0) p = add(p, shiver(t, .9 * pulse(t, .04, .2, f, f + .2)), t > .2 && t < f ? { eyes: 'effort' } : {});
        // all stretch to see what the detective sees
        const c = tBroke - .06 + lag([3, 2, 1, 5], i, .05), look = i === 3 ? 0 : pulse(t, c, c + .14, e, e + .15, back); p.squash -= .15 * look; p.lean += (i < 3 ? -.1 : .3) * look; p.sway += .15 * look;
        if (i === 3) {
          const at = { ...p, x: .12, squash: 0 }; if (t > j0 - .1) p = t < b0 ? hop(t, j0, j1, p, at, .45) : hop(t, b0, b1 - .12, at, p, .16);
          const in_ = pulse(t, j1, j1 + .08, tIt - .02, tIt + .08), ask = pulse(t, tIt - .04, tIt + .06, b0 + .05, b1); p.pitch = .16 * in_; p.turn = keys(t, [[j1, p.turn], [j1 + .1, .55], [tIt - .05, .55], [tIt + .07, -.05, back], [to - .1, 0]]); p.lean += .15 * ask; p.sway += .3 * ask; p.eyes = t > j1 && t < tIt ? 'effort' : t >= tIt && t < b1 - .04 ? 'wide' : t < j0 ? p.eyes : 'open';
          p.R = { p: [1.15, .5, .7], k: Math.max(kR * (t < n + .1), pulse(t, j0, j1, b0, b0 + .12)) }; p.squash *= edge(t, from, to, .06);
        }
        if (blink(t, i, from, to) && p.eyes === 'open') p.eyes = 'shut';
        return p;
      });
      const c0 = tWhat - .24, c1 = tWhat - .06, cap = { k: seg(t, c0, c0 + .07), y: .9 * (1 - seg(t, c0, c1, ease.in)) , rot: -.9 * (1 - seg(t, c0, c1)) + .1 * wobble(t, c1, 6, 10) * edge(t, from, to, .1) }; pips[3].squash += .18 * pulse(t, c1 - .02, c1 + .03, c1 + .03, c1 + .14);
      st.draw(t, { ...over(HOME, { fill: { drip: seg(t, tThere, tThere + .5, ease.linear) }, stage: { snow: edge(t, from, to, .3) } }), pips, cap, mag: { pip: 3, hand: 'R', aim: [1.25, -1.3, 1.35], k: pulse(t, j0 + .05, j1, b0 - .04, b0 + .07, back) } });
      gl.show(t, .12, tHere - .05);
    },
    camera(t, cam) {
      const out_ = b1 + .02, [z, x, y] = keys(t, [[0, [1, 0, 0]], [tSplit - .12, [1.06, -.42, -.12], sine], [tSplit + .2, [1.06, .5, -.1]], [tWhat - .05, [1.07, .55, -.1], sine], [tBroke + .06, [1.3, .55, -.5]], [tIt - .02, [1.32, .5, -.5], sine], [out_, [1, 0, 0]]]);
      cam.zoom = z; cam.tx = x; cam.ty = y;
    },
  };
}

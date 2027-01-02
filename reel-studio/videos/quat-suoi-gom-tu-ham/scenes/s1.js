// s1 HOOK: the heater warms up, then holds itself back. Pip has both hands in the air: nobody pressed.
// SHARED by every scene: full control sets, camera and prop poses, pin(), setup(), flow(), labels, Pip helpers.

// ---------- full control sets. Always spread one into each set() call: frames render out of order, omitted controls keep their value
export const ROOM = { night: 0, haze: 1, patch: 0 };   // pip shade: see shade()
export const CORD = { run: 0, density: .35, gauge: .35, ghost: 0, dim: 0, off: 0 };
export const HEATER = { glass: 0, on: 1, heat: 0, spin: 0, air: 0, airRun: 0, feed: 0, feedRun: 0, ring: 0, ringRot: 0, press: 0, outline: 0, pulse: 0, dim: 0, squash: 0, fanLit: 0 };
export const BED = { x: 7, sway: 0, tape0: 2.65, tape1: 19, tapeA: 0, ok: 0, sleep: 0, out: 0, tick: 0, tickSleep: null, tickOut: null, flashQuilt: 0, flashCurtain: 0, dim: 0 };
export const LENS = { disc: 1, ring: 1 };
export const GRAINS = { fence: .06, wave: null, run: 0, block: 0, stopRun: null, goRun: null, goShare: 0, heat: .05, edge: 0, pop: 0, cool: 0, coolRun: 0, level: .12, markPulse: 0, thermoOn: 1, focus: 0, hold: 0, tail: .5, shadow: 1 };
export const GRAINS_COLD = { ...GRAINS }, GRAINS_HELD = { ...GRAINS, fence: 1, heat: .9, level: .8, block: 1 };

// ---------- cameras: Object.assign(cam, CAM_ROOM). Pass the same numbers to pin()
export const DIST = 54.44, FLOOR = -4.2;
export const CAM_ROOM = { rx: .2, ry: 0, zoom: 1, tx: 0, ty: 0, tz: 0 }, CAM_WIDE = { rx: .2, ry: 0, zoom: .38, tx: 9.5, ty: 7.1, tz: 0 };
/** camera between two poses, k 0..1. Zoom moves evenly to the eye */
export const camMix = (a, b, k) => { const o = {}; for (const i in a) o[i] = a[i] + (b[i] - a[i]) * k; o.zoom = a.zoom * (b.zoom / a.zoom) ** k; const w = Math.abs(b.zoom - a.zoom) < 1e-6 ? k : (1 / o.zoom - 1 / a.zoom) / (1 / b.zoom - 1 / a.zoom); for (const i of ['tx', 'ty', 'tz']) o[i] = a[i] + (b[i] - a[i]) * w; return o; };
/** SCREEN(sx,sy,d): hold an object at a place on screen (units of 100 px from the middle) with a given size ON SCREEN, whatever the camera does. flat false = do not tilt it */
export function pin(o, sx, sy, d = 8, size = 1, cam = CAM_ROOM, flat = true) {
  const { rx, zoom: z, tx, ty, tz } = { ...CAM_ROOM, ...cam }, f = (1 - d * z / DIST) / z, c = Math.cos(rx), s = Math.sin(rx);
  o.position.set(tx + sx * f, ty + sy * f * c + d * s, tz - sy * f * s + d * c); o.scale.setScalar(Math.max(1e-4, size * f)); o.rotation.x = flat ? -rx : 0; return o;
}
/** world point [x,y,z] -> [sx,sy] on screen */
export function toScreen([x, y, z], cam = CAM_ROOM) { const C = { ...CAM_ROOM, ...cam }, c = Math.cos(C.rx), s = Math.sin(C.rx), a = x - C.tx, b = y - C.ty, e = z - C.tz, f = (1 - (b * s + e * c) * C.zoom / DIST) / C.zoom; return [a / f, (b * c - e * s) / f]; }

// ---------- joins. The scene that ends at a join owns the pose; these are the values from the board
export const PIP_HOME = { x: -3.9, y: FLOOR, z: 1, s: .9, turn: .35, lean: 0, squash: 0, armL: .8, armR: .8, eyes: 'wide', sway: 0 };
export const PIP_REST = { ...PIP_HOME, armL: .12, armR: .12, eyes: 'open' };
export const PIP_PRESS = { ...PIP_HOME, x: -2.85, z: 1.4, turn: .5, armL: .12, armR: .62, eyes: 'open' };
export const PIP_WIDE = { ...PIP_HOME, x: 15.3, z: 2.25, s: .9 / .38, turn: .3, armL: .5, armR: .5, eyes: 'happy' };   // end of s8, px (760,1400)
export const PIP_BED = { x: 3.5, y: -4.75, z: 4.8, s: .8, turn: -.4, lean: 0, squash: 0, armL: .12, armR: .12, eyes: 'open', sway: 0 };   // inside macro
/** ry = heater.rotation.y. Phases (run, airRun, spin, feedRun, ringRot) are NOT here: they come from flow() */
export const HOME = { ry: .5, heater: { ...HEATER, heat: .8, air: 1, ring: 1 }, cord: { ...CORD, gauge: .85, density: .85, ghost: 1 }, room: { ...ROOM }, pip: PIP_HOME };
export const END1 = { ry: .5, heater: { ...HEATER, heat: 1, air: .6, ring: 1 }, cord: { ...CORD, gauge: .35, density: .3, ghost: 1 }, room: { ...ROOM }, pip: PIP_REST };
export const END2 = { ry: 1, heater: { ...HEATER, glass: 1, heat: .1, air: .3, feed: .1 }, cord: { ...CORD, gauge: .35, density: .3 }, room: { ...ROOM }, pip: PIP_REST };
export const END7 = { ry: 1, heater: { ...HEATER, glass: 1, heat: .85, air: .7, feed: .4 }, cord: { ...CORD, gauge: .4, density: .35 }, room: { ...ROOM }, pip: { ...PIP_REST, eyes: 'happy' } };
export const END8 = { ry: .5, heater: { ...HEATER, heat: .8, air: .5 }, cord: { ...CORD, gauge: .4, density: .35 }, room: { ...ROOM }, bed: { ...BED, x: 19, tapeA: 1, ok: 1 }, pip: PIP_WIDE };   // CAM_WIDE

// ---------- lens and macro
export const LENS_SLAB = { x: .29, y: -1.31, size: 1 }, LENS_FULL = { x: 0, y: -1.3, size: 5.6 }, LENS_BUBBLE = { x: .17, y: -1.31, size: .85 };
export const K_SLAB = .36, K_BUBBLE = .306;   // macro size relative to full, inside those two lenses
export const placeLens = (lens, { x, y, size }, cam = CAM_ROOM) => { lens.visible = size > .002; return pin(lens, x, y, 6, size, cam); };
/** macro group: k = size relative to full (1 = MACRO-FULL exactly). Under 1 the bed's centre travels in a straight zoom from `at` (k = k0) to its place on the full stage */
export function placeMacro(macro, k = 1, at = LENS_SLAB, k0 = K_SLAB) {
  const w = Math.min(1, Math.max(0, (k - k0) / (1 - k0))), q = .816 * k; pin(macro, at.x, at.y, 10, 1, CAM_ROOM, false);
  const X = macro.position.x * (1 - w), Y = macro.position.y * (1 - w) + (10 * Math.sin(.2) - 1.9 * .816) * w, Z = macro.position.z * (1 - w) + 10 * Math.cos(.2) * w; macro.position.set(X, Y + 1.9 * q, Z); macro.scale.setScalar(Math.max(1e-4, q)); return macro;
}

// ---------- phases for the whole reel, a pure function of t: no jump at any join, and a whole number of turns at the end, so the loop closes
export function flow(S) {
  const { cue, duration: D } = S, gh = cue('l1', 'ghìm'), fan = cue('l4', 'cánh_quạt'), run = cue('l5', 'chạy'), g2 = cue('l12', 'ghìm'), off = cue('l14', 'phải_tắt'), on = cue('l15', 'kia'), d = cue('l15', 'dựng');
  const T = { run: [1, [[0, .2], [gh, .2], [gh + .3, .1], [run, .1], [run + .3, .22], [g2, .22], [g2 + .3, .11], [off, .11], [off + .15, 0], [on, 0], [on + .2, .24], [d, .24], [d + .3, .2], [D, .2]]],
    airRun: [1, [[0, .5], [gh, .5], [gh + .3, .34], [run, .34], [run + .4, .5], [g2, .5], [g2 + .3, .4], [off, .4], [off + .2, .1], [on, .1], [on + .2, .55], [D, .5]]],
    spin: [Math.PI * .4, [[0, 8], [gh, 8], [gh + .4, 4], [fan - .1, 4], [fan + .15, 9.5], [fan + .6, 9.5], [fan + 1.1, 5], [run, 5], [run + .4, 8], [off, 8], [off + .5, 0], [on, 0], [on + .4, 8], [D, 8]]],
    feedRun: [1, [[0, .1], [run - .05, .1], [run + .25, .3], [g2, .3], [g2 + .3, .18], [off, .18], [off + .2, 0], [on, 0], [on + .2, .25], [D, .1]]], ringRot: [Math.PI / 5, [[0, .6], [D, .6]]] };
  const area = (ks, t) => { let a = 0; for (let i = 1; i < ks.length; i++) { const [t0, r0] = ks[i - 1], [t1, r1] = ks[i]; if (t <= t0) break; const e = Math.min(t, t1), r = r0 + (r1 - r0) * (e - t0) / Math.max(1e-6, t1 - t0); a += (e - t0) * (r0 + r) / 2; } return a; };
  const fit = Object.entries(T).map(([n, [m, ks]]) => { const A = area(ks, D); return [n, m, ks, Math.max(1, Math.round(A / m)) * m / A]; });
  /** flow(t).heater / .cord: spread them LAST into the set() calls */
  return t => { const o = {}; for (const [n, m, ks, k] of fit) o[n] = (area(ks, t) * k) % m; return { heater: { spin: o.spin, airRun: o.airRun, feedRun: o.feedRun, ringRot: o.ringRot }, cord: { run: o.run }, ...o }; };
}

// ---------- labels
export const pill = (S, text, o = {}) => S.kit.label(text, { size: 46, weight: 700, bg: '#16171A', pad: 18, radius: 20, border: '#5E7C99', ...o });
/** the not-to-scale label, 40 px left of the middle so that it clears Pip. show(k 0..1) pops it; place it every frame */
export function noteLabel(S) { const m = S.kit.label('Minh hoạ, không đúng tỉ lệ', { size: 46, bg: '#16171A', pad: 18 }); m.show = (k = 1, cam = CAM_ROOM) => { m.visible = k > .001; pin(m, -.4, -5.55, 12, S.ease.back(S.clamp(k)), cam); }; return m; }
/** pop a pill at a screen place. k 0..1 linear, a = opacity */
export function pop(S, m, k, sx, sy, { d = 8, a = 1, cam = CAM_ROOM } = {}) { m.visible = k > .001 && a > .001; m.material.opacity = a; return pin(m, sx, sy, d, Math.max(.001, S.ease.back(S.clamp(k))), cam); }
/** 'Lúc mới bật': from the switch-on at the end of s2, through the cut, until 'qua' in s3. Both scenes call show(t), so it is the same picture at the join */
export function restartPill(S) { const m = pill(S, 'Lúc mới bật', { size: 56, border: '#7FE3FF' }), a = S.cue('l4', 'PTC') + .76, b = S.cue('l5', 'qua') + .235; S.root.add(m); m.show = t => pop(S, m, S.seg(t, a, a + .2, S.ease.linear) * (1 - S.seg(t, b - .1, b, S.ease.linear)), 3.1, .62); return m; }
/** thin line with a dot at its end, drawn flat to the screen from [sx,sy] to [sx,sy]. k = how far it is drawn, a = opacity */
export function leader(S, color = '#FCFAF8', w = .05) {
  const { THREE } = S, g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, depthTest: false }), l = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(.5, 0, 0), m), c = new THREE.Mesh(new THREE.CircleGeometry(.1, 24), m); l.renderOrder = c.renderOrder = 19; g.add(l, c);
  g.show = (k, [x0, y0], [x1, y1], { d = 8, a = 1, cam = CAM_ROOM } = {}) => { g.visible = k > .001 && a > .001; const L = Math.hypot(x1 - x0, y1 - y0); pin(g, x0, y0, d, 1, cam); l.rotation.z = c.rotation.z = Math.atan2(y1 - y0, x1 - x0); l.scale.set(Math.max(.001, L * k), w, 1); c.position.set((x1 - x0) * k, (y1 - y0) * k, 0); m.opacity = a; }; return g;
}

// ---------- Pip
/** rig.pose(poseArgs, {L:{p:[x,y,z],k}, R:{...}}) also aims a hand at a WORLD point (k 0..1). Pure. Pass whole pose objects (PIP_REST ...) */
export function pipRig(S, pip) {
  const { THREE } = S, arms = pip.hands.map(h => h.parent), v = new THREE.Vector3(), D = new THREE.Vector3(0, -1, 0), q = new THREE.Quaternion();
  return { pose(o, { L, R } = {}) {
    arms.forEach(a => { a.rotation.set(0, 0, 0); a.scale.set(1, 1, 1); }); pip.pose(o);
    [L, R].forEach((r, i) => { if (!r || r.k <= 0) return; pip.updateWorldMatrix(true, true); const a = arms[i]; v.set(...r.p); a.parent.worldToLocal(v).sub(a.position); const len = v.length(); q.setFromUnitVectors(D, v.divideScalar(len)); a.quaternion.slerp(q, r.k); a.scale.y = 1 + (S.clamp(len / .5, .7, 2.6) - 1) * r.k; });
  } };
}
/** sum of pose parts: numbers add up, other values (eyes, walk) replace. add(PIP_REST, idle(...), hop(...)) */
export const add = (...ps) => ps.reduce((o, p) => { for (const k in p) if (p[k] !== undefined) o[k] = typeof p[k] === 'number' && typeof o[k] === 'number' && k !== 'walk' ? o[k] + p[k] : p[k]; return o; }, {});
/** 0 at both scene edges, 1 inside */
export const edge = (S, t, from = S.from, to = S.to, d = .25) => S.seg(t, from, from + d, S.ease.sine) * (1 - S.seg(t, to - d, to - .02, S.ease.sine));
/** breathing, 0 at scene edges */
export const idle = (S, t, k = 1) => { const e = edge(S, t) * k; return { squash: .016 * Math.sin(t * 7) * e, sway: .09 * Math.sin(t * 5) * e, lean: .022 * Math.sin(t * 3.1) * e }; };
/** eyes with a blink about every 2.3 s, never at a scene edge. Only 'open' and 'wide' blink */
export const blink = (S, t, eyes = 'open') => ((eyes === 'open' || eyes === 'wide') && (t + .9) % 2.3 < .1 && t > S.from + .2 && t < S.to - .2 ? 'shut' : eyes);
/** jump that leaves the floor at a and lands at b: crouch before, squash after. Returns parts for add(), and `air` 0..1 for the floor shade */
export const hop = (S, t, a, b, h = .5) => { const k = S.clamp((t - a) / (b - a)), air = 4 * k * (1 - k); return { y: h * air, squash: .16 * S.pulse(t, a - .1, a - .03, a - .02, a + .04) - .08 * air + .2 * S.wobble(t, b, 4, 9), air }; };
/** run from x0 to x1 between a and b in whole steps. Returns x (absolute), walk, lean, k */
export const runTo = (S, t, a, b, x0, x1, steps = 4) => { const k = S.seg(t, a, b, S.ease.sine), on = t > a && t < b, dir = Math.sign(x1 - x0); return { x: S.lerp(x0, x1, k), walk: on ? k * steps : null, lean: -.14 * dir * Math.sin(Math.PI * k), k }; };
/** contact shade under Pip for room.set({pip: shade(pose)}): fades while Pip is in the air */
export const shade = (p, on = 1) => ({ x: p.x, z: p.z, k: on * Math.max(0, 1 - Math.max(0, p.y - FLOOR) * 1.2) });

/** Loads and places the props. setup(S) = room, cord, heater, Pip. setup(S, ['bedside','lens','grains']) adds those.
 *  Returns { room, cord, heater, bed, lens, grains, macro, pip, rig, flow }. The inside = macro (grains + thermo); move Pip in with macro.add(pip), back with root.add(pip). */
export async function setup(S, extra = []) {
  const { THREE, root, kit } = S, o = { flow: flow(S) }, base = extra.includes('only-macro') ? [] : ['room', 'cord', 'heater'];
  for (const n of [...base, ...extra.filter(n => n !== 'only-macro')]) { const p = await S.prop(n); o[n === 'bedside' ? 'bed' : n] = p; if (n !== 'grains' && n !== 'lens') p.position.set(0, FLOOR, 0); if (n !== 'grains') root.add(p); }
  if (o.heater) o.heater.rotation.y = .5;
  if (o.bed) root.add(o.bed.sleep, o.bed.out);
  if (o.grains) { const m = o.macro = new THREE.Group(); root.add(m); m.add(o.grains, o.grains.thermo); o.grains.position.set(0, -1.9, 0); o.grains.rotation.x = .3; o.grains.thermo.position.set(-4.35, -5, 4.6); placeMacro(m); }
  o.pip = kit.mascot(); o.rig = pipRig(S, o.pip); (extra.includes('only-macro') ? o.macro : root).add(o.pip); return o;
}

export default async function (S) {
  const { cue, to, seg, keys, pulse, ease: E, wobble, lerp } = S, { room, cord, heater, rig, flow: fl } = await setup(S);
  const gom = cue('l1', 'gốm'), nong = cue('l1', 'nóng'), tu = cue('l1', 'tự'), gh = cue('l1', 'ghìm'), ai = cue('l2', 'ai'), bam = cue('l2', 'bấm'), dau = cue('l2', 'gì_đâu');
  return {
    update(t) {
      const f = fl(t), A = HOME, B = END1, drop = seg(t, tu + .06, gh + .1, E.inOut), e = edge(S, t);
      heater.set({ ...HEATER, heat: keys(t, [[nong - .1, A.heater.heat], [nong + .25, 1, E.out]]), air: keys(t, [[nong - .1, 1], [nong + .12, 1.35, E.out], [tu, 1.15], [gh + .2, .6, E.inOut]]), squash: -.02 * pulse(t, nong - .1, nong + .1, nong + .2, nong + .5) + .03 * wobble(t, gh, 4, 8),
        ring: 1 + .28 * (pulse(t, bam - .08, bam + .02, bam + .04, bam + .15, E.sine) + .8 * pulse(t, bam + .17, bam + .25, bam + .27, bam + .4, E.sine)), ...f.heater });
      cord.set({ ...CORD, ghost: 1, gauge: lerp(.85, .35, drop) - .05 * wobble(t, gh + .1, 4, 7) + .012 * Math.sin(t * 9) * e, density: lerp(.85, .3, seg(t, tu, gh + .25, E.sine)), ...f.cord });
      // Pip: hands up, leans from the heat, jumps back on 'ghìm', shows empty palms, says no
      const back = seg(t, gh - .02, gh + .2, E.out) * (1 - seg(t, ai - .2, ai + .05)), show = pulse(t, ai - .14, ai + .06, to - .24, to - .04), rest = seg(t, to - .24, to - .04), look = pulse(t, gh + .2, gh + .32, ai - .2, ai - .05), h = hop(S, t, gh - .02, gh + .2, .45);
      const no = pulse(t, dau - .06, dau, dau + .3, dau + .38), P = add(PIP_HOME, idle(S, t), { y: h.y, squash: h.squash }, {
        x: -.0 * back, turn: -.35 * show + .3 * look + no * .55 * Math.sin((t - dau) / .15 * Math.PI), lean: .13 * pulse(t, nong - .08, nong + .12, tu, gh) + .1 * back, sway: .5 * wobble(t, gh + .2, 3.5, 5) + .3 * wobble(t, ai, 4, 6) - .4 * no * Math.sin((t - dau) / .15 * Math.PI),
        squash: .1 * wobble(t, ai - .05, 4, 8) + .08 * wobble(t, bam, 4, 8),
        armL: -.3 * look - .2 * show - .68 * rest, armR: -.3 * look - .2 * show - .68 * rest });
      P.armL = Math.max(.12, P.armL); P.armR = Math.max(.12, P.armR); P.eyes = t > to - .2 ? 'open' : blink(S, t, t > dau - .03 && t < dau + .32 ? 'effort' : 'wide');
      rig.pose(P); room.set({ ...ROOM, pip: shade(P) });
    },
    camera(t, cam) { Object.assign(cam, CAM_ROOM); cam.zoom = 1 + .04 * pulse(t, 0, gom + .15, nong + .15, tu + .05, E.sine); },
  };
}

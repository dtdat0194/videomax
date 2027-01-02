// s1 HOOK: same car twice, one white windshield, one clear, and a dial that never gets to 32. The shared stage of ALL scenes lives here.
// ===== SHARED (s2-s9 import this) =====
//   const st = await setup(S);                       both cars, street, sky, air and five Pips, placed and added to S.root
//   update(t){ st.draw(t, { open:{frost:.5}, dial:{air:40}, pips:[{}, {turn:.3}, ...] }) }      everything you leave out = HOME, on every call
//   camera(t,cam){ setCam(cam, CAM_OPEN, { zoom:1.25 }) }      sets rx every frame
import { HOME, OPEN, PORT, ROW, LOOK_UP, AIR_OFF, CAM_HOME, put } from '../props/poses.js';
const TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), io = k => (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);

/** full control sets. null = "not used" (air.soft, air.backK) */
const SETX = { slots: 0, lift: 0, soft: null, backK: null };
export const CAR0 = { frost: 0, dust: 0, chill: 0, gleam: 0, wiper: 0, sparkle: 0, burst: 0 };
export const AIR0 = { open: { ...AIR_OFF.open, ...SETX }, port: { ...AIR_OFF.port, ...SETX }, dots: 0, breeze: 0 };
export const SKY0 = { ...HOME.sky, wave: 0, underGlow: 0, cloud: HOME.cloud };

// ---------- time helpers for Pips
/** small life of Pip i. Whole cycles between `from` and `to`, so it is 0 at both edges and still never stands still there. amp 0..1 */
export function idle(S, t, i, amp = 1) { const d = S.to - S.from, u = (t - S.from) / d, n = f => Math.max(1, Math.round(f * d)), a = [.8, .68, .94, .75, .87][i]; return { rot: .035 * amp * Math.sin(TAU * n(a) * u), sway: -.2 * amp * Math.sin(TAU * n(a * 1.6) * u), squash: .018 * amp * Math.sin(TAU * n(a * 1.25) * u) }; }
/** true while Pip i blinks; never within .15 s of an edge */
export const blink = (S, t, i) => { const k = (t * .41 + i * .283 + .2) % 1; return k > .5 && k < .55 && t > S.from + .15 && t < S.to - .15; };
/** delay of Pip i (0..4) in an order written with the board's numbers: lag([4,5,3,2,1], i) */
export const lag = (order, i, d = .08) => order.indexOf(i + 1) * d;
/** turn (rad) of a Pip at x that looks at world x tx; face stays visible */
export const faceTo = (x, tx, d = 2.2, max = 1.1) => cl(Math.atan2(tx - x, d), -max, max);
/** squash of a landing at t0, gone in .3 s */
export const land = (t, t0, a = .25) => (t < t0 ? 0 : a * Math.min(1, (t - t0) / .03) * Math.exp(-(t - t0) * 13));
/** hop on the spot, feet leave at a, touch at b. Use: {y: ROW[i].y + h.y, squash: h.squash, armL: h.arm, armR: h.arm} */
export function hop(t, a, b, h = .4) { const k = cl((t - a) / (b - a)), air = 4 * k * (1 - k), pre = Math.max(0, 1 - Math.abs(t - a) / .1) * .16; return { y: h * air, air, squash: pre - .1 * air + land(t, b), arm: .12 + .35 * air }; }
/** jump from pose A to B ({x,y,z}) between a and b, h above the straight line. Gives x,y,z,squash,arm,air,k */
export function jump(t, a, b, A, B, h = .8) { const k = cl((t - a) / (b - a)), H = hop(t, a, b, h), m = c => A[c] + (B[c] - A[c]) * k; return { ...H, x: m('x'), y: m('y') + H.y, z: m('z'), k }; }
/** run from A to B between a and b. Gives x,y,z,walk,turn,lean,k. walk is null outside and whole steps inside, so both ends are the standing pose; turn is 0 at the ends */
export function run(t, a, b, A, B, { step = .42 } = {}) {
  const k = cl((t - a) / (b - a)), e = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2, dx = B.x - A.x, dz = B.z - A.z, n = Math.max(2, Math.round(Math.hypot(dx, dz) / step)), m = c => A[c] + (B[c] - A[c]) * e, on = k > 0 && k < 1, w = on ? Math.min(1, k * 6, (1 - k) * 6) : 0;
  return { x: m('x'), y: m('y'), z: m('z'), walk: on ? n * e : null, turn: w * Math.atan2(dx, dz), lean: -.1 * w * Math.sign(dx), k: e };
}
/** Pip with reach. Extra keys on top of pip.pose(): up 0..1 (looks up, LOOK_UP), pitch rad (+ toward us), L / R {p:[x,y,z], k 0..1, world:true|false}: hand target */
export function pipRig(S, pip) {
  const { THREE } = S, arms = pip.hands.map(h => h.parent), v = new THREE.Vector3(), D = new THREE.Vector3(0, -1, 0), q = new THREE.Quaternion();
  return ({ up = 0, pitch = 0, L, R, ...o }) => {
    arms.forEach(a => { a.rotation.set(0, 0, 0); a.scale.set(1, 1, 1); }); pip.pose(o); pip.rotation.x = LOOK_UP * up + pitch;
    [L, R].forEach((r, i) => { if (!r || r.k <= 0) return; const a = arms[i]; v.set(...r.p); if (r.world) { pip.updateWorldMatrix(true, true); a.parent.worldToLocal(v); } v.sub(a.position); const len = v.length(); q.setFromUnitVectors(D, v.divideScalar(len)); a.quaternion.slerp(q, cl(r.k)); a.scale.y = 1 + (cl(len / .5, .7, 1.8) - 1) * cl(r.k); });
  };
}

// ---------- labels
/** dark pill with white text at pos [x,y,z]. size 48 in CAM_HOME, 44 in CAM_OPEN. p.show(t, a, b): pops in from a in .12 s, gone at b + .1. Call show() on every update */
export function pill(S, text, pos, { size = 48, ...o } = {}) {
  const m = S.kit.label(text, { size, weight: 700, color: '#FFFFFF', bg: 'rgba(22,23,26,.82)', pad: 16, ...o }); m.material.depthTest = false; m.renderOrder = 30; m.position.set(...pos); m.rotation.x = -.12; m.visible = false; S.root.add(m);
  m.show = (t, a, b = 1e9) => { const k = cl((t - a) / .12), q = cl((t - b) / .1), s = S.ease.back(k) * (1 - q * q); m.visible = t > a && s > .02; m.scale.setScalar(Math.max(.01, s)); m.material.opacity = Math.min(1, k * 2.5); return m; };
  return m;
}

// ---------- camera
export const mixCam = (A, B, k) => Object.fromEntries(Object.keys(A).map(c => [c, A[c] + (B[c] - A[c]) * k]));
/** cam = pose + changes. rx stays .12 */
export const setCam = (cam, pose = CAM_HOME, o = {}) => Object.assign(cam, pose, o, { rx: .12 });

// ---------- the stage
export async function setup(S) {
  const { root, kit } = S, [open, port, street, sky, air] = await Promise.all(['car', 'car', 'street', 'sky', 'air'].map(n => S.prop(n))), giants = (await (await fetch(`${S.videoDir}/storyboard.json`)).json()).giants.map(G => [S.cue(...G.on), S.cue(...G.to) + (G.offset || 0)]);
  const pips = ROW.map(() => kit.mascot()), rigs = pips.map(p => pipRig(S, p)); put(open, OPEN); put(port, PORT); root.add(street, sky, open, port, air, ...pips);
  /** mid-sky stars go dark while ANY giant word is up. Read from the storyboard, so it also holds across a cut */
  const mid = t => giants.reduce((m, [a, b]) => Math.min(m, 1 - io(cl((t - a + .22) / .12)) * (1 - io(cl((t - b - .13) / .12)))), 1);
  return { open, port, street, sky, air, pips, mid,
    /** o: {open, port, dial, dialPose, flag, roofGlow, sky:{stars,mid,wave,cloud,underGlow}, air:{open,port,dots,breeze}, pips:[5]}. Missing = HOME */
    draw(t, o = {}) {
      const A = o.air || {}, K = o.sky || {};
      open.set({ ...CAR0, ...HOME.open, ...o.open, t }); port.set({ ...CAR0, ...HOME.port, ...o.port, t });
      street.set({ dial: { ...HOME.dial, ...o.dial }, flag: o.flag ?? HOME.flag, roofGlow: o.roofGlow ?? HOME.roofGlow, t }); put(street.dial, o.dialPose || HOME.dialPose);
      sky.set({ ...SKY0, mid: mid(t), ...K, cloud: { ...SKY0.cloud, ...K.cloud }, t, dur: S.duration });
      air.set({ ...AIR0, ...A, open: { ...AIR0.open, ...A.open }, port: { ...AIR0.port, ...A.port }, t });
      rigs.forEach((r, i) => r({ ...ROW[i], ...o.pips?.[i] }));
    } };
}

// ===== scene s1 =====
export default async function (S) {
  const { cue, from, to, seg, keys, pulse, ease, wobble, clamp } = S, { back, out, sine } = ease, st = await setup(S);
  const tW = cue('l1', "windshield's"), tF = cue('l1', 'frost'), tA = cue('l2', 'air'), tN = cue('l2', 'never'), tZ = cue('l2', 'freezing'), OUT = to - .2;
  const above = pill(S, 'Above 32 °F', [0, -2.35, 1.2]), ORD = [4, 5, 3, 2, 1];
  return {
    update(t) {
      const air = keys(t, [[tA, 37], [tA + .2, 41, back], [tZ - .05, 36.6, k => 1 - (1 - k) ** 2], [tZ + .06, 37.25, sine], [tZ + .15, 37, sine]]);
      const pips = ROW.map((R, i) => {
        const I = idle(S, t, i), a = tA - .05 + lag(ORD, i, .07), b = OUT - .12 + lag([1, 2, 4, 5, 3], i, .03), dial = seg(t, a, a + .2, back) * (1 - seg(t, b, to)), toDial = faceTo(R.x, 0);
        const cold = i < 2 ? (.6 + .4 * seg(t, tF - .05, tF + .1)) * (1 - seg(t, a, a + .25)) : 0, shiver = cold * Math.sin(TAU * 7 * t), hug = cold * seg(t, 0, .2);
        const look = [0, 0, keys(t, [[0, 0], [.13, .75, out], [tW + .05, .75], [tW + .25, -.55, back], [tF + .1, -.55], [tF + .4, -.3]]), keys(t, [[0, 0], [tW + .12, -.3, back]]), 0][i];
        const point = i === 3 ? pulse(t, tW - .1, tW + .1, tA - .25, tA - .05, back) : 0, shrug = i === 2 ? pulse(t, tZ + .08, tZ + .24, OUT - .08, to, back) : 0, proud = i === 4 ? pulse(t, .1, .35, tA - .1, tA + .1) : 0;
        const turn = (R.turn + look * (1 - seg(t, a, a + .2))) * (1 - dial) + toDial * dial, jolt = land(t, tF + .02 + i * .03, .1);
        const H = i === 2 ? hop(t, tZ + .02, tZ + .17, .22) : i === 3 ? hop(t, tF - .1, tF + .06, .25) : { y: 0, squash: 0 };
        return { x: R.x + .045 * shiver, y: R.y + H.y, z: R.z + .55 * shrug, rot: I.rot * (1 - .6 * cold), sway: I.sway + .25 * shiver + .4 * wobble(t, tZ + .05 + i * .03, 4, 9) * (1 - seg(t, OUT, to)), turn: turn * (1 - shrug), squash: I.squash + .1 * hug + jolt - .06 * proud - .05 * shrug + H.squash,
          L: i === 3 ? { p: [-1.05, 1.5, .1], k: point } : null,
          armL: .12 + .4 * shrug + .1 * proud + .07 * hug, armR: .12 + .4 * shrug + .1 * proud + .07 * hug,
          eyes: shrug > .3 ? 'open' : cold > .5 && t > tF && t < tF + .45 ? 'effort' : proud > .5 ? 'happy' : t > a + .1 && t < tZ ? 'wide' : blink(S, t, i) ? 'shut' : 'open' };
      });
      st.draw(t, { open: { gleam: clamp((t - tF + .03) / .42), sparkle: pulse(t, tF - .05, tF + .1, tA - .1, tA + .15) }, pips,
        dial: { air, glow: pulse(t, tA - .08, tA + .07, OUT - .05, to - .03), mark: pulse(t, tZ, tZ + .06, tZ + .12, tZ + .19) + pulse(t, tZ + .22, tZ + .28, tZ + .34, tZ + .42) } });
      above.show(t, tN, OUT);
    },
    camera(t, cam) { const k = seg(t, from, tN, sine) * (1 - seg(t, tZ, to - .1, sine)); setCam(cam, CAM_HOME, { zoom: 1 + .04 * k, ry: -.03 * k }); },
  };
}

// s1 HOOK: leaves are torn off beside a card that promises a blossom on Tết. Bare branch, seven empty outlines.
// SHARED WITH ALL SCENES: everything exported below. Places are world units (100 px = 1, y up), times come only from cue().

// ---------- full control sets: draw() spreads them into every set() call, so nothing leaks between frames
export const BRANCH = { age: -1, bud: 0, bloom: 0, ghost: 0, twitch: 0, glow: 0, petals: null, sway: 0, dim: 0, seed: 1 };
export const BARE = { ...BRANCH, age: 9 };
export const GROUND = { pile: 0, petals: 0 };
export const SKY = { warm: 0, cold: 0, drift: 0 };
export const CAL = { now: null, from: null, leafAt: null, leafK: 1, tet: 1, pulse: 0, span: 0, days: 0, swing: 0 };   // `end` is always computed
export const LENS = { leaf: 0, spot: 0, tag: 0, path: 0, pathFrom: 0, notes: [], fall: 0, bud: 0, breathe: 0, tight: 0, eyes: 'none', eyesK: 1, zzz: null, ring: 0, focus: 1, tilt: 0, twitch: 0, shiver: 0 };
export const WEATHER = { what: 'sun', on: 0, turn: 0, wind: 0, windT: 0 };

// ---------- places
export const TREE = [-3.3, -4.9, 0], TREE_L = [-13.8, -4.9, 0], TREE_R = [7.2, -4.9, 0], CAL_HOME = { pos: [3.1, -1.45, .5], scale: 1 };
export const CAM = { ZERO: { zoom: 1, tx: 0, ty: 0 }, L: { zoom: 1, tx: -10.5, ty: 0 }, R: { zoom: 1, tx: 10.5, ty: 0 }, BUD: { zoom: 1.18, tx: -.08, ty: -1 }, BLOOM: { zoom: 1.08, tx: .75, ty: .1 }, FLOWERS: { zoom: 1.25, tx: 1.12, ty: -.9 } };
export const LENS_ON = [-1.5, -1.9, 2.4], LENS_OFF = [-9.5, -1.9, 2.4], NOTE_AT = [-1.5, -5.7, 2.6];           // SCREEN(sx, sy, depth)
export const SUN_HI = [-3.3, 2.5, -3], CLOUD_HI = [3.1, 2.6, -3], SUN_LOW = [-3.5, .1, -3], CLOUD_LOW = [-3.5, .1, -3];
export const PIP_SIT = { x: 2.8, y: -1.62, z: .8, s: .7, turn: -.3, lean: 0, squash: 0, armL: .12, armR: .12, eyes: 'open' };
export const PIP_GROUND = { x: .5, y: -4.9, z: 1.2, s: .9, turn: .2, lean: 0, squash: 0, armL: .12, armR: .12, eyes: 'open' };
/** seconds since leaf u was pulled, on frame 0 and on the last frame */
export const homeAge = u => (.42 - u) * 2.5, HOME_U = .42, HOME_PILE = .4;

const mixN = (a, b, k) => a + (b - a) * k, cl = x => Math.min(1, Math.max(0, x));
/** camera between two poses; use the same value for the camera and for onScreen */
export const camMix = (a, b, k) => ({ zoom: mixN(a.zoom, b.zoom, k), tx: mixN(a.tx, b.tx, k), ty: mixN(a.ty, b.ty, k) });
/** SCREEN(sx, sy, d): keep o at a fixed place and size on screen under camera C */
export const onScreen = (o, C, sx, sy, d, size = 1) => { const f = (1 - d * C.zoom / 54.44) / C.zoom; o.position.set(C.tx + sx * f, C.ty + sy * f, d); o.scale.setScalar(Math.max(1e-4, size * f)); };
/** numbers of two Pip poses mixed; eyes come from a until k > .5 */
export const mixPose = (a, b, k) => { const o = { ...a }; for (const q in b) o[q] = typeof b[q] === 'number' ? mixN(a[q] ?? 0, b[q], k) : k > .5 ? b[q] : a[q]; return o; };
/** Pip jumps from pose a to pose b: k 0..1, h = height of the arc. Stretch in the air; the landing squash is yours: wobble(t, land, 4, 9) */
export const hop = (a, b, k, h = 1) => { k = cl(k); const air = Math.sin(Math.PI * k), o = mixPose(a, b, k); return { ...o, y: o.y + h * 4 * k * (1 - k), squash: (o.squash || 0) - .1 * air, armL: o.armL + .3 * air, armR: o.armR + .3 * air, lean: (o.lean || 0) - .12 * air * Math.sign(b.x - a.x) }; };
/** Pip runs on the ground from a to b: k 0..1, n = number of steps */
export const run = (a, b, k, n = 4) => { k = cl(k); const o = mixPose(a, b, k), e = Math.sin(Math.PI * k) ** .5, d = Math.sign(b.x - a.x); return { ...o, walk: k > 0 && k < 1 ? k * n : null, turn: mixN(o.turn, .8 * d, e), lean: -.16 * d * e, armL: .2 + .12 * e * Math.sin(k * n * Math.PI), armR: .2 - .12 * e * Math.sin(k * n * Math.PI) }; };

/** Pip with reach: pose(poseArgs, {L:{p:[x,y,z],k}, R:{...}}) aims a hand at a world point (k 0..1). Pure. */
export function pipRig(S, pip) {
  const { THREE } = S, arms = pip.hands.map(h => h.parent), v = new THREE.Vector3(), D = new THREE.Vector3(0, -1, 0), q = new THREE.Quaternion();
  return { pose(o, { L, R } = {}) {
    arms.forEach(a => { a.rotation.set(0, 0, 0); a.scale.set(1, 1, 1); }); pip.pose(o);
    [L, R].forEach((r, i) => { if (!r || r.k <= 0) return; pip.updateWorldMatrix(true, true); const a = arms[i]; v.set(...r.p); a.parent.worldToLocal(v).sub(a.position); const len = v.length(); q.setFromUnitVectors(D, v.divideScalar(len)); a.quaternion.slerp(q, r.k); a.scale.y = 1 + (S.clamp(len / .5, .7, 2.8) - 1) * r.k; });
  } };
}

/** Builds and places the stage that never leaves: branch, ground, sky, calendar, Pip (+ lens, label). S.root gets everything.
 *  const st = await setup(S, { lens: true, note: 'Minh hoạ' });
 *  update: st.draw(t, { branch, ground, sky, cal, lens, lensK, cam, note }) then st.rig.pose(...). Every key is optional; what you leave out is the DEFAULT above, not the last frame.
 *    branch/ground/sky/cal/lens: controls. cal may also carry pos [x,y,z] and scale. lensK 0..1 = LENS_OFF..LENS_ON (hidden at 0), lensAt [sx,sy,d] overrides it, lens y/x jolt goes there.
 *    cam: the camera value you give in camera(). note 0..1 = size of the label. Fog drift is global in t, leave it alone. */
export async function setup(S, { lens = false, note = null } = {}) {
  const { root, kit, from, to, seg, drift, duration } = S, st = { branch: await S.prop('branch'), ground: await S.prop('ground'), sky: await S.prop('sky'), cal: await S.prop('calendar'), pip: kit.mascot() };
  st.branch.position.set(...TREE); st.ground.position.set(0, -4.9, 0); root.add(st.sky, st.ground, st.branch, st.cal, st.pip); st.rig = pipRig(S, st.pip);
  if (lens) { st.lens = await S.prop('lens'); root.add(st.lens); }
  if (note) { st.note = noteLabel(S, note); root.add(st.note); }
  /** window for idle motion: 0 at both edges of the scene. Multiply every sway, breath and shake by it */
  st.idle = (t, d = .25) => seg(t, from, from + d, S.ease.sine) * (1 - seg(t, to - d, to - .02, S.ease.sine));
  /** add to a Pip pose: weight shift and breathing, 0 at scene edges. {lean, squash, sway} */
  st.breath = (t, k = 1) => { const w = st.idle(t) * k; return { lean: w * .035 * drift(t, 3, .8), squash: w * .014 * Math.sin(t * 6.5), sway: w * .09 * Math.sin(t * 5) }; };
  /** idle sway of the branch, 0 at scene edges (.6 deg) */
  st.sway = t => st.idle(t, .35) * .0105 * Math.sin(t * 2.9);
  /** idle swing of the card, 0 at scene edges */
  st.swing = t => st.idle(t, .35) * .012 * Math.sin(t * 2.3 + 1);
  /** eyes: a blink of .11 s about every 2.1 s, never within .2 s of an edge: eyes: st.blink(t, 'happy') */
  st.blink = (t, eyes = 'open') => t > from + .2 && t < to - .2 && (t + .7) % 2.1 < .11 ? 'shut' : eyes;
  st.draw = (t, { branch = {}, ground = {}, sky = {}, cal = {}, lens: L = {}, lensK = 0, lensAt = null, cam = CAM.ZERO, note: n = 0 } = {}) => {
    st.branch.set({ ...BRANCH, ...branch }); st.ground.set({ ...GROUND, ...ground }); st.sky.position.set(cam.tx, 0, -7); st.sky.set({ ...SKY, ...sky, drift: 15 * t / duration });
    const { pos = CAL_HOME.pos, scale = 1, ...c } = cal; st.cal.position.set(...pos); st.cal.scale.setScalar(scale); st.cal.set({ ...CAL, ...c, end: calEnd(st.branch, st.cal) });
    if (st.lens) { const a = lensAt || LENS_OFF.map((v, i) => mixN(v, LENS_ON[i], lensK)); st.lens.visible = !!lensAt || lensK > .003; onScreen(st.lens, cam, ...a); st.lens.set({ ...LENS, ...L }); }
    if (st.note) { st.note.visible = n > .01; onScreen(st.note, cam, ...st.note.userData.at, n); }
  };
  return st;
}
/** calendar control `end`: where the string is tied on the branch, in calendar units. Call AFTER branch.set (it uses the sway) and after the card is placed. u .873 is the point straight above CAL-HOME */
export function calEnd(branch, cal, u = .873) { const p = branch.at(u); const k = cal.scale.x; return [(branch.position.x + p.x - cal.position.x) / k, (branch.position.y + p.y - .05 - cal.position.y) / k, (branch.position.z - cal.position.z) / k]; }
/** label pill: white on ink, drawn over everything. Pop it with onScreen(o, C, x, y, 2.6, ease.back(seg(...))) */
export const pill = (S, text, size = 46) => { const l = S.kit.label(text, { size, weight: 700, color: '#fff', bg: 'rgba(22,23,26,.94)', pad: 20, radius: 26, border: 'rgba(255,255,255,.28)' }); l.renderOrder = 32; l.material.depthTest = false; return l; };
/** note without a pill on the dark soil: 'Minh hoạ' at y 1530 px. Shown as long as anything in the picture is a metaphor or not to scale */
export const noteLabel = (S, text = 'Minh hoạ', at = NOTE_AT) => { const l = S.kit.label(text, { size: 46, weight: 700, color: 'rgba(255,255,255,.88)' }); l.renderOrder = 22; l.material.depthTest = false; l.userData.at = at; return l; };

/** Pip hangs under the branch with both hands at u: -> [pose, hands] for rig.pose(...). Call after branch.set. o = pose changes, added to x y lean turn */
export function hangAt(branch, u, { x = 0, y = 0, turn = 0, lean = 0, squash = 0, eyes = 'effort', sway = 0, k = 1 } = {}) {
  const B = branch.position, p = branch.at(u), a = branch.at(u - .03), b = branch.at(u + .03), l = Math.hypot(b.x - a.x, b.y - a.y), dx = (b.x - a.x) / l, dy = (b.y - a.y) / l, h = s => ({ p: [B.x + p.x + s * .5 * dx, B.y + p.y + s * .5 * dy + .02, .24], k });
  return [{ x: B.x + p.x + .02 + x, y: B.y + p.y - 1.95 + y, z: .5, s: .9, turn: .3 + turn, lean: -.12 + lean, squash, armL: .9, armR: .9, eyes, sway }, { L: h(-1), R: h(1) }];
}
/** Stripping: uAt(t) = place of the hands, must never go back, between t0 and t1. Returns age(u) for time t: seconds since the hands passed u */
export function strip(uAt, t0, t1) {
  const seen = new Map(), reach = u => { if (!seen.has(u)) { let a = t0, b = t1; const v = Math.min(u, uAt(t1) - 1e-3); for (let i = 0; i < 24; i++) { const m = (a + b) / 2; uAt(m) < v ? a = m : b = m; } seen.set(u, b); } return seen.get(u); };
  return t => u => t - reach(u);
}

export default async function (S) {
  const { cue, to, seg, keys, pulse, wobble, ease: E, lerp, clamp } = S, st = await setup(S), D = Math.PI / 180;
  const no = cue('l1', 'nở'), tet = cue('l1', 'Tết'), vat = cue('l1', 'vặt'), trui = cue('l1', 'trụi'), l2 = cue('l2', 0), canh = cue('l2', 'cành'), kia = cue('l2', 'kia'), gi = cue('l2', 'gì'), no2 = cue('l2', 'nở');
  const z0 = vat - .05, z1 = trui + .04, j0 = l2 - .1, land = canh;
  const uAt = t => keys(t, [[0, HOME_U], [.16, .45, E.out], [no + .12, .452], [no + .3, .485, E.out], [tet + .2, .487], [tet + .36, .52, E.out], [z0, .525], [z1, .96, k => k * k * (1.9 - .9 * k)]]), rip = strip(uAt, 0, z1);
  return {
    update(t) {
      const w = st.idle(t), u = uAt(t), ages = rip(t), zip = seg(t, z0, z1, x => x), tug = a => wobble(t, a, 2.6, 7);
      const weight = -.034 * zip * (1 - seg(t, j0, j0 + .06)), sway = weight + .05 * wobble(t, j0 + .03, 2.4, 3.6) * w + .014 * (tug(.02) + tug(no + .14) + tug(tet + .2)) * (1 - zip) + .022 * wobble(t, kia - .1, 2.2, 4) * w + st.sway(t);
      const ghost = v => { const k = E.back(seg(t, gi - .06 + .3 * v, gi + .12 + .3 * v, x => x)); return k * (1 - .3 * pulse(t, no2 - .04, no2 + .06, no2 + .06, no2 + .22)); };
      st.draw(t, {
        branch: { age: v => (v <= HOME_U ? homeAge(v) + t : ages(v)), ghost, sway },
        ground: { pile: lerp(HOME_PILE, 1, seg(t, trui + .1, trui + 1.15, E.sine)) },
        cal: { pulse: pulse(t, no - .1, no + .04, no + .2, no + .5), swing: w * (3 * D * wobble(t, no - .04, 1.8, 2.6) + 5 * D * wobble(t, land, 2, 3)) + st.swing(t) },
      });
      if (t < j0) {
        const look = pulse(t, tet - .08, tet + .06, tet + .2, tet + .34), load = pulse(t, z0 - .16, z0 - .03, z0, z0 + .08), swing = Math.sin(t * 5.2) * (1 - zip) * seg(t, 0, .3);
        st.rig.pose(...hangAt(st.branch, u, { x: .1 * swing - .22 * load - .25 * Math.sin(Math.PI * zip), y: -.05 * Math.abs(swing), turn: .45 * look + .25 * zip, lean: -.07 * swing + .1 * load + .28 * Math.sin(Math.PI * zip) - .25 * wobble(t, z1, 2, 4), squash: -.05 * load - .07 * Math.sin(Math.PI * zip) + .1 * tug(.02) + .1 * tug(no + .14) + .1 * tug(tet + .2), eyes: look > .5 ? 'wide' : t > z1 + .08 ? 'happy' : 'effort', sway: .25 * swing + .5 * wobble(t, z1, 3, 4) }));
      } else {
        const k = clamp((t - j0) / (land - j0)), [A] = hangAt(st.branch, .96, { turn: .25 }), look = pulse(t, kia - .22, kia - .06, gi - .1, gi + .06), shrug = pulse(t, no2 - .08, no2 + .06, to - .24, to - .03), follow = seg(t, gi - .05, gi + .3, E.sine) * (1 - seg(t, gi + .3, no2)), b = st.breath(t);
        const p = hop({ ...A, armL: .5, armR: .5 }, PIP_SIT, k, .55);
        st.rig.pose({ ...p, turn: p.turn - .5 * look * (1 - follow) + .25 * shrug, lean: p.lean + .1 * look - .1 * follow + b.lean, squash: p.squash + .3 * wobble(t, land, 4, 8) + .1 * pulse(t, no2 - .1, no2, no2, no2 + .14) + b.squash, armL: p.armL + .23 * shrug, armR: p.armR + .23 * shrug, eyes: k < 1 ? 'happy' : t > gi - .02 && t < to - .06 ? 'wide' : st.blink(t), sway: .5 * wobble(t, land, 3.5, 5) * w + b.sway });
      }
    },
    camera(t, cam) { cam.x = .05 * wobble(t, z0, 9, 9); cam.y = .03 * wobble(t, z0 + .02, 11, 9); },
  };
}

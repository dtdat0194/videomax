/** s4: the torn halves fly off, a sheet waits for its twin under a dashed outline, the twin fills it, lands, and the pair goes through the rolls together.
 *  Also holds the mill helpers that s2 and s3 share. */
import { pipRig, FOIL, BENCH } from './s1.js';
import { onScreen, CAM, NOTE } from './s5.js';
/** bench labels stand on a dark pill: without it the bolts look like extra marks on the letters */
export const tag = (S, s) => S.kit.label(s, { size: 46, bg: S.P.ink, pad: 18, radius: 34 });
export const PASS = -2.2, MILL = { ...BENCH, steel: 1, rise: 1 }, SIDE = { x: 4.3, y: -4.4, z: 1.6, s: .8, turn: -.5, lean: 0, squash: 0, armL: .12, armR: .12, eyes: 'open' };
/** roll travel at the joins s2/s3 and s3/s4, and roll speed at s2/s3 (units, units per second) */
export const RUN = { s3: 9.5, v3: 4, s4: 23.05 };
/** the single sheet at the moment it tears: s3 ends like this, s4 starts like this */
export const TORN = { w: 10.4, head: 4.3, x: 3.5, thick: .10, world: 2.6 };
/** smooth path through [time, value, speed]: position and speed never jump */
export const path = ks => t => { const n = ks.length - 1; if (t <= ks[0][0]) return ks[0][1]; if (t >= ks[n][0]) return ks[n][1]; let i = 0; while (t > ks[i + 1][0]) i++; const [a, p, m] = ks[i], [b, q, v] = ks[i + 1], d = b - a, k = (t - a) / d, k2 = k * k, k3 = k2 * k; return (2 * k3 - 3 * k2 + 1) * p + (k3 - 2 * k2 + k) * d * m + (3 * k2 - 2 * k3) * q + (k3 - k2) * d * v; };
/** SQUEEZE: half height of the stack at world x for a roll gap and the half height before the gap */
export const squeeze = (x, gap, h0) => x >= 0 ? gap / 2 : x <= -1.69 ? h0 : Math.min(h0, gap / 2 + 1.7 - Math.sqrt(2.89 - x * x));
export const flatUp = (o, px, y = PASS) => { o.position.set(px, y, 0); o.rotation.set(-Math.PI / 2, 0, 0); };
export const flatDown = (o, px, y = PASS) => { o.position.set(px, y, 0); o.rotation.set(Math.PI / 2, 0, 0); };
/** 0 inside the rolls, 1 where a sheet is free to move */
export const free = (S, x) => S.clamp((Math.abs(x + .2) - .5) / 1.6);

export default async function (S) {
  const { THREE, root, kit, cue, from, to, seg, pulse, keys, ease, drift, wobble, lerp, clamp } = S;
  const bench = await S.prop('bench'), [tl, tr, A, B, ghost] = await Promise.all([1, 2, 3, 4, 5].map(() => S.prop('foil'))), pip = kit.mascot(), rig = pipRig(S, pip), note = tag(S, NOTE);
  root.add(bench, tl, tr, A, B, ghost, pip, note); bench.position.y = -4.4;
  // the torn sheet twice, each cut off in the middle of the tear, so that the halves can part
  const cutL = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), cutR = new THREE.Plane(new THREE.Vector3(1, 0, 0), 0);
  [[tl, cutL], [tr, cutR]].forEach(([g, p]) => g.traverse(o => { if (o.material) o.material.clippingPlanes = [p]; }));
  const cuoi = cue('l7', 'cuối'), nguoi = cue('l7', 'người'), chong = cue('l7', 'chồng'), hai = cue('l7', 'hai'), la = cue('l7', 'lá'), roi = cue('l7', 'rồi'), can = cue('l7', 'cán'), chung = cue('l7', 'chung');
  const W = 12, WAIT = -1.85, UP = -.55, head = path([[roi - .12, WAIT, 1.5], [can + .05, 0, 6], [chung + .28, 2.75, 1.8], [to, 3, 1]]), hop0 = chung + .03, hop1 = chung + .33;
  return {
    update(t) {
      const gap = keys(t, [[from, TORN.thick], [from + .2, .9, ease.back], [roi - .1, .9], [can + .02, .5, ease.inOut]]), hx = head(t), px = hx - W / 2, still = 1 - seg(t, to - .2, to - .02);
      bench.set({ ...MILL, gap, run: RUN.s4 + hx - WAIT, contact: seg(t, can - .02, can + .1), flash: 0, shake: .03 * wobble(t, can + .03, 9, 9) * still });
      // torn halves: a short recoil, then gone
      const go = t - from, offL = 9 * seg(t, from + .01, from + .2, ease.in), offR = 6 * seg(t, from + .03, from + .25, ease.in), pt = TORN.head - TORN.w / 2, gone = go > .29;
      tl.visible = tr.visible = !gone;
      if (!gone) { const q = { ...FOIL, w: TORN.w, h: 3, thick: TORN.thick, raw: 1, tear: { k: 1, x: TORN.x } }; tl.set(q); tr.set(q); flatUp(tl, pt - offL); flatUp(tr, pt + offR, PASS + .5 * seg(t, from, from + .25)); cutL.constant = TORN.world - offL; cutR.constant = -(TORN.world + offR); }
      // B slides in and stops; A fills the outline, then lands on B
      const bx = -7 * (1 - seg(t, cuoi - .09, cuoi + .13, ease.back)), dip = .09 * wobble(t, hai, 4.5, 8), rip = (t - la + .04) * 16 - 6.6, wave = x => .13 * Math.exp(-(((x - rip) / .55) ** 2)), idle = pulse(t, cuoi, cuoi + .2, chong, hai) * .03;
      const y0 = PASS, shape = { thick: x => squeeze(px + x, gap, .31) - seam }, seam = .01 + .17 * pulse(t, hai - .02, hai + .1, can - .12, can + .05), half = x => squeeze(x, gap, .31) / 2 + seam / 2;
      const look = { ...FOIL, w: W, h: 3, raw: 0, done: -px, hills: 1 };
      B.visible = t > cuoi - .09; B.set({ ...look, thick: shape.thick, lift: x => half(px + x) - wave(px + x) - idle * Math.sin((px + x) * 2.2 + t * 9) * free(S, px + x) }); flatDown(B, px + bx, y0 - dip);
      const fall = seg(t, chong - .3, chong + .03, ease.out), land = seg(t, hai - .13, hai + .01, ease.in), bob = .09 * Math.sin((t - nguoi) * 9), gy = UP + bob + 1.1 * (1 - ease.back(seg(t, nguoi - .12, nguoi + .1, x => x)));
      A.visible = t > chong - .3; A.set({ ...look, thick: shape.thick, lift: x => half(px + x) + wave(px + x) + (1 - land) * .07 * Math.sin((px + x) * 1.8 - t * 13) }); flatUp(A, px - 5.2 * (1 - fall), lerp(lerp(3.6, UP + bob * (1 - land), fall), y0 - dip, land)); A.rotation.y = .28 * (1 - fall);
      const show = seg(t, nguoi - .12, nguoi + .02) * (1 - seg(t, chong, chong + .1)); ghost.visible = show > 0; ghost.set({ ...FOIL, w: W, h: 3, ghostFrom: -W / 2, dashW: .085, ghostA: show }); flatUp(ghost, px, gy);
      onScreen(note, CAM.MILL, 0, -5.35, 2.6);
      // Pip
      const point = pulse(t, nguoi - .1, nguoi + .08, chong - .1, chong + .02), clap = pulse(t, hai - .16, hai, hai + .1, hai + .28), ready = pulse(t, chong - .1, chong + .05, hai - .1, hai), j = clamp((t - hop0) / (hop1 - hop0)), air = Math.sin(Math.PI * j), ride = t > hop1 ? lerp(2.22, 2.3, seg(t, hop1, to)) : lerp(SIDE.x, 2.22, ease.sine(j));
      const open = .16 * (1 - seg(t, hai - .05, hai, ease.in)), at = s => [SIDE.x - .36, -3.85 + s * (.07 + open * 1.6), 2.6], dance = still * drift(t, 3, .8);
      rig.pose({ ...SIDE, x: t < hop0 ? SIDE.x : ride, y: t < hop0 ? SIDE.y : lerp(SIDE.y, -1.95, ease.sine(j)) + 1.1 * air, z: SIDE.z * (1 - seg(j, .25, .95)), turn: lerp(SIDE.turn, -.3, j), lean: still * (.16 * point + .05 * dance - .12 * air - .1 * pulse(t, can, can + .08, hop0 - .05, hop0)),
        squash: still * (.2 * (1 - seg(t, from, from + .25)) + .18 * pulse(t, hop0 - .12, hop0 - .02, hop0, hop0 + .06) + .22 * wobble(t, hop1, 4, 12) + .09 * wobble(t, hai, 4, 8) + .012 * Math.sin(t * 8)), armL: t > hop0 ? lerp(.2, .3, j) + .35 * air : .12 + .1 * ready, armR: t > hop0 ? lerp(.2, .3, j) + .35 * air : .12 + .3 * point,
        eyes: t < from + .2 ? 'effort' : t < nguoi - .05 ? 'open' : t < chong ? 'wide' : t < la ? 'happy' : t < roi - .05 ? 'open' : t < hop0 ? 'wide' : 'happy', sway: still * (.3 * wobble(t, nguoi, 3, 5) + .35 * wobble(t, hai, 3.5, 5) + .3 * wobble(t, hop1, 4, 8) + .07 * Math.sin(t * 6)) },
        { L: point > 0 ? { p: [2.9, -1.75 + .1 * bob, 2.0], k: point } : { p: at(1), k: clap }, R: { p: at(-1), k: clap } });
    },
    camera(t, cam) { Object.assign(cam, CAM.MILL); },
  };
}

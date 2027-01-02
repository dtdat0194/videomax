// s2: who holds it back? Pip knocks, then the case turns to glass: behind the fan sits one piece of ceramic, PTC.
import { setup, ROOM, CORD, HEATER, CAM_ROOM, PIP_REST, END1, END2, add, idle, blink, edge, runTo, hop, shade, pill, restartPill, pop, leader, toScreen } from './s1.js';
export default async function (S) {
  const { THREE, root, cue, from, to, seg, keys, pulse, ease: E, wobble, lerp, clamp } = S, { room, cord, heater, rig, flow: fl } = await setup(S);
  const ai = cue('l3', 'ai'), gh = cue('l3', 'ghìm'), no = cue('l3', 'nó'), lai = cue('l3', 'lại'), xu = cue('l4', 'xuyên'), tr = cue('l4', 'trong'), nhe = cue('l4', 'nhé'), fan = cue('l4', 'cánh_quạt'), mg = cue('l4', 'miếng_gốm'), gom = cue('l4', 'gốm'), ptc = cue('l4', 'PTC');
  const re = ptc + .5, pR = restartPill(S);   // re: step back in time. Off, slab cold, on again = END2, the cold start of s3
  const pF = pill(S, 'Cánh quạt'), pS = pill(S, 'Miếng gốm'), lF = leader(S), lS = leader(S); root.add(lF, lS, pF, pS);
  const v = new THREE.Vector3(), at = (o, x, y, z) => { heater.updateWorldMatrix(true, true); return toScreen(o.localToWorld(v.set(x, y, z)).toArray()); };
  const K = [gh, no + .03], NEAR = -3.2;   // two knocks
  return {
    update(t) {
      const f = fl(t), glass = seg(t, xu, xu + .45, E.sine), ry = lerp(.5, 1, seg(t, tr - .1, tr + .4, E.inOut)) + .03 * wobble(t, tr + .36, 2.5, 7), kn = K.reduce((s, k) => s + wobble(t, k, 6, 11), 0), e = edge(S, t);
      const p1 = pulse(t, mg - .08, mg + .08, mg + .12, mg + .4, E.sine), p2 = .6 * pulse(t, gom - .06, gom + .08, gom + .1, gom + .32, E.sine), fl3 = pulse(t, ptc - .04, ptc + .06, ptc + .1, ptc + .26, E.sine);
      const line = Math.max(.75 * pulse(t, mg - .06, mg + .08, ptc - .02, ptc + .04), fl3) * (1 - seg(t, ptc + .2, ptc + .5)) + .75 * pulse(t, ptc + .04, ptc + .1, ptc + .3, ptc + .6);
      heater.rotation.y = ry;
      heater.set({ ...HEATER, glass, ring: 1 - seg(t, lai - .02, lai + .2), on: t > re && t < re + .28 ? 0 : 1, heat: lerp(1, .1, seg(t, re - .02, re + .26, E.sine)), air: keys(t, [[lai, .6], [xu + .3, .35, E.sine], [fan - .1, .35], [fan + .2, .6, E.out], [mg, .4, E.sine], [re - .02, .4], [re + .12, 0, E.sine], [re + .3, 0], [to - .03, .3, E.sine]]), feed: lerp(0, .1, seg(t, xu + .2, xu + .5)),
        squash: .07 * kn, fanLit: pulse(t, fan - .08, fan + .08, mg - .1, mg + .15), pulse: clamp(p1 + p2 + .5 * fl3), outline: clamp(line), ...f.heater });
      cord.set({ ...CORD, gauge: .35 * (1 - pulse(t, re, re + .12, re + .28, to - .04)) + .05 * kn + .012 * Math.sin(t * 9) * e, density: .3 * (1 - pulse(t, re, re + .12, re + .28, to - .04)), ghost: 1 - seg(t, lai - .02, lai + .2), ...f.cord });
      // ---- labels
      const aF = lerp(1, .5, seg(t, mg - .05, mg + .15)) * (1 - seg(t, re - .16, re - .06)), aS = 1 - seg(t, re - .16, re - .06), flt = (s, q) => .035 * Math.sin(t * 2.6 + q);
      const fy = .62 + flt(1, 0), sy = .62 + flt(1, 2);
      pop(S, pF, seg(t, fan - .1, fan + .16, E.linear), -2.95, fy, { d: 8, a: aF }); lF.show(seg(t, fan - .02, fan + .16, E.out), [-2.75, fy - .34], at(heater.fan, -1.0, .62, .15), { d: 8, a: aF });
      pop(S, pS, seg(t, mg - .1, mg + .16, E.linear), 2.95, sy, { d: 8, a: aS }); lS.show(seg(t, mg - .02, mg + .16, E.out), [2.3, sy - .34], at(heater.slab, .6, 1.05, .3), { d: 8, a: aS });
      pR.show(t);
      // ---- Pip: runs up, knocks twice, shrugs, runs back, points
      const go = runTo(S, t, from + .02, gh - .08, -3.9, NEAR, 2), bk = runTo(S, t, tr - .12, tr + .22, NEAR, -3.9, 2), x = t < tr - .12 ? go.x : bk.x, kArm = pulse(t, gh - .14, gh - .02, no + .08, no + .2), tap = K.reduce((s, k) => s + pulse(t, k - .09, k - .02, k + .01, k + .09, E.sine), 0);
      const shr = pulse(t, lai - .04, lai + .1, lai + .3, lai + .46), awe = pulse(t, xu - .05, xu + .12, tr - .1, tr), pt = pulse(t, ptc - .14, ptc + .02, to - .3, to - .05), lookF = pulse(t, fan - .1, fan + .1, to - .3, to - .05), h = hop(S, t, ptc - .08, ptc + .14, .35), h2 = hop(S, t, mg - .06, mg + .12, .16);
      const P = add(PIP_REST, idle(S, t), { y: h.y + h2.y, squash: h.squash + h2.squash }, { x: x - PIP_REST.x, walk: go.walk ?? bk.walk, lean: go.lean * (t < gh) + bk.lean * (t > tr - .12) + .1 * awe - .07 * lookF, turn: .3 * seg(t, from, ai) * (1 - seg(t, lai - .1, lai + .05)) - .35 * shr + .35 * awe - .4 * Math.sin(Math.PI * bk.k) + .22 * lookF,
        armL: .3 * shr + .16 * awe, armR: .3 * shr + .22 * awe + .3 * lookF, squash: -.05 * awe + .05 * tap + .1 * wobble(t, lai + .05, 4, 8) + .12 * wobble(t, xu, 4, 8), sway: .35 * wobble(t, gh, 4, 6) + .3 * wobble(t, re + .28, 4, 9) * e + .3 * wobble(t, lai, 4, 6) + .4 * wobble(t, xu, 4, 5) + .4 * wobble(t, ptc + .14, 4, 6) });
      P.eyes = blink(S, t, t > xu - .05 && t < nhe + .2 ? 'wide' : t > gh - .05 && t < no + .1 ? 'effort' : t > ptc && t < to - .15 ? 'happy' : 'open');
      const ck = pt, pz = -1.62 - .25 * (1 - tap);   // knocking hand meets the lower left edge of the case, under the button
      rig.pose(P, { R: ck > 0 ? { p: [-2.1, -2.0, 1.7], k: ck } : { p: [pz - .2, -3.25, 1.35], k: kArm } }); room.set({ ...ROOM, pip: shade(P) });
    },
    camera(t, cam) { Object.assign(cam, CAM_ROOM); },
  };
}

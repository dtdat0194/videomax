/** s8: holding back is not fire protection. Pip stops the quilt at the side, then pushes bed and curtain to 1 m, at true scale. */
import { setup, CAM_ROOM, CAM_WIDE, camMix, ROOM, HEATER, CORD, BED, END7, END8, PIP_REST, PIP_WIDE, add, idle, edge, blink, shade } from './s1.js';
import { poseMatrix } from './s6.js';

export default async function (S) {
  const { THREE, cue, from, to, seg, pulse, keys, ease: E, wobble, lerp, clamp } = S, { room, cord, heater, bed, rig, flow: fl } = await setup(S, ['bedside']), lin = k => k;
  const tu = cue('l13', 'tự_ghìm'), khong = cue('l13', 'không_phải'), chong = cue('l13', 'chống_cháy'), nhe = cue('l13', 'nhé'), l14 = cue('l14', 0), cach = cue('l14', 'cách'), chan = cue('l14', 'chăn_màn'), it = cue('l14', 'ít_nhất'), met = cue('l14', 'một_mét');
  const PAN = { ...CAM_ROOM, zoom: .86, tx: 1, ty: .68 }, REST = 5.97, GAP = 1.42, c0 = l14 - .06, c1 = l14 + .44, p0 = l14 - .04, p1 = it + .06;   // camera; push
  const camAt = t => t < c0 ? camMix(CAM_ROOM, PAN, seg(t, from + .05, khong, E.inOut)) : camMix(PAN, CAM_WIDE, seg(t, c0, c1, E.inOut));
  const bedAt = t => keys(t, [[from + .1, 8.4], [khong - .1, 4.9, E.sine], [khong + .1, REST + .15, E.out], [khong + .35, REST, E.sine], [p0, REST], [p1, END8.bed.x, E.sine]]);
  return {
    update(t) {
      const f = fl(t), e = edge(S, t), C = camAt(t), bx = bedAt(t), solid = seg(t, from, from + .35, E.sine), push = seg(t, p0, p0 + .12) * (1 - seg(t, p1, p1 + .18));
      heater.rotation.y = lerp(END7.ry, END8.ry, seg(t, from + .05, from + .45, E.inOut));
      heater.set({ ...HEATER, ...END8.heater, glass: 1 - solid, heat: lerp(END7.heater.heat, END8.heater.heat, solid), feed: END7.heater.feed * (1 - solid), air: keys(t, [[from, END7.heater.air], [khong, .35], [l14, .35], [met, END8.heater.air]]), ...f.heater });
      cord.set({ ...CORD, ...END8.cord, gauge: .4 + .012 * Math.sin(t * 9) * e, ...f.cord });
      bed.set({ ...BED, x: bx, sway: -.35 * pulse(t, tu - .05, tu + .15, khong - .06, khong + .06) + .9 * wobble(t, khong, 2.2, 4) * (1 - seg(t, l14 - .2, l14)) - .55 * push + .7 * wobble(t, p1, 2, 4) * (1 - seg(t, to - .2, to - .02)) + .05 * Math.sin(t * 4) * e,
        flashQuilt: pulse(t, chan - .04, chan + .05, chan + .16, chan + .34), flashCurtain: pulse(t, chan + .16, chan + .25, chan + .36, chan + .54), tapeA: seg(t, it - .03, it + .03, lin), tape1: lerp(BED.tape0, END8.bed.x, seg(t, it - .02, it + .26, E.out)), ok: seg(t, met - .1, met + .12, lin) });
      // ---------- Pip: runs round BEHIND the heater, palm against the quilt, shakes its head, then shoves the bed away
      const r0 = from + .03, r1 = khong - .12, k = seg(t, r0, r1, E.inOut), side = bx - GAP / C.zoom, no = pulse(t, chong - .08, chong + .04, nhe - .02, nhe + .1), stop = pulse(t, khong - .2, khong - .1, chong - .12, chong - .02, E.out), ready = seg(t, l14 - .2, l14 - .02), end = seg(t, p1, p1 + .22, E.back), guard = seg(t, khong, khong + .15);
      const spot = REST - GAP / PAN.zoom, x = t < r1 ? lerp(PIP_REST.x, spot - .35, clamp(k / .85)) : t < c0 ? spot - .35 * (1 - seg(t, r1, khong + .1, E.out)) : side, z = t < r1 ? keys(k, [[0, PIP_REST.z], [.16, -3.1, E.sine], [.8, -3.1], [1, 2.25, E.sine]]) : 2.25, swing = Math.sin((t - chong) / .13 * Math.PI);
      const P = add({ ...PIP_REST, turn: 0, armL: 0, armR: 0, x, z, s: .9 / C.zoom }, idle(S, t), {
        turn: t < r1 ? lerp(PIP_REST.turn, 1.3, seg(k, 0, .15)) : lerp(1.3, PIP_WIDE.turn, end) - .95 * seg(t, chong - .14, chong) * (1 - ready) + .5 * no * swing, lean: -.16 * Math.sin(Math.PI * k) * (t < r1) - .1 * stop - .26 * push, walk: t > r0 && t < r1 ? k * 6 : push > .05 && t < p1 ? seg(t, p0, p1, E.sine) * 6 : null,
        squash: .14 * wobble(t, khong, 4, 8) + .16 * wobble(t, p1, 4, 8) * (1 - seg(t, to - .2, to - .02)) + .08 * pulse(t, l14 - .14, l14 - .02, p0, p0 + .1) + .08 * wobble(t, met, 4, 9) * (1 - seg(t, to - .2, to - .02)), sway: .5 * wobble(t, khong, 4, 6) - .4 * no * swing + .3 * push + .4 * wobble(t, p1, 4, 7) * (1 - seg(t, to - .2, to - .02)),
        armL: lerp(.12, PIP_WIDE.armL, end) + .2 * stop, armR: lerp(.12, PIP_WIDE.armR, end) });
      P.eyes = t < from + .06 ? 'happy' : no > .3 || push > .2 ? 'effort' : t > khong - .1 && t < chong - .08 ? 'wide' : t > p1 + .05 ? 'happy' : blink(S, t);
      const M = poseMatrix(THREE, P), at = (a, b, c) => new THREE.Vector3(a, b, c).applyMatrix4(M).toArray(), on = stop + push, q = [bx - .02, P.y + 1.15 * P.s, P.z];
      rig.pose(P, no > .01 ? { L: { p: at(.34, .95, 1), k: no }, R: { p: at(-.34, .8, 1.05), k: no } } : { L: { p: [q[0], q[1] - .1 * P.s, q[2] - .5 * P.s], k: push }, R: { p: [q[0], q[1] + .1 * P.s, q[2] + .1 * P.s], k: clamp(on) } });
      room.set({ ...ROOM, pip: shade(P) });
    },
    camera(t, cam) { Object.assign(cam, camAt(t)); },
  };
}

// s9: off for the night and when you leave. In the morning it runs again, warms up, and the fences rise by themselves. Last frame = frame 0 of s1.
import { setup, ROOM, CORD, HEATER, BED, GRAINS, LENS, LENS_BUBBLE, K_BUBBLE, CAM_ROOM, CAM_WIDE, camMix, PIP_HOME, PIP_REST, PIP_PRESS, PIP_WIDE, noteLabel, add, idle, blink, edge, hop, shade, pill, pop, pin, toScreen, placeLens, placeMacro } from './s1.js';
export default async function (S) {
  const { THREE, root, cue, from, to, seg, keys, pulse, ease: E, wobble, lerp, clamp } = S, { room, cord, heater, bed, lens, grains, macro, rig, flow: fl } = await setup(S, ['bedside', 'lens', 'grains']);
  const hay = cue('l14', 'hay'), ra = cue('l14', 'ra_ngoài'), off = cue('l14', 'phải_tắt'), con = cue('l15', 0), kia = cue('l15', 'kia'), nong = cue('l15', 'nóng'), la = cue('l15', 'là'), rao = cue('l15', 'rào'), dung = cue('l15', 'dựng'), end = cue('l15', 'end');
  const day = pill(S, 'Sáng hôm sau, có người ở cạnh', { size: 54 }); const note = noteLabel(S); root.add(day, note);
  const c0 = hay - .04, c1 = hay + .41, on = kia + .02, v = new THREE.Vector3(), camAt = t => camMix(CAM_WIDE, CAM_ROOM, seg(t, c0, c1, E.inOut));
  const lai = cue('l15', 'lại'), w0 = lai - .02, w1 = lai + .2, sink = w1 + .52, shut = sink + .08, rest = to - .05;   // fences up by w1, held for half a second with little current, then they sink, the current is back and the lens closed by rest
  return {
    update(t) {
      const f = fl(t), cam = camAt(t), e = edge(S, t), night = .7 * seg(t, from + .02, from + .27, E.sine) * (1 - seg(t, con - .02, con + .23, E.sine)), kill = seg(t, off, off + .2, E.linear), live = seg(t, on, on + .3, E.out), dead = t >= off && t < on, hold = seg(t, lai + .025, w1 + .09, E.out) * (1 - seg(t, sink, rest, E.inOut));
      heater.set({ ...HEATER, on: t < off + .04 || t >= on ? 1 : 0, press: pulse(t, off - .07, off, off + .1, off + .22, E.sine) + pulse(t, on - .07, on, on + .1, on + .22, E.sine), dim: night, heat: t < on ? .8 * (1 - seg(t, off, off + .25, E.out)) : .8 * seg(t, on, on + .7, E.sine), air: t < on ? .5 * (1 - seg(t, off, off + .2)) : seg(t, on + .1, on + .6, E.sine),
        squash: .03 * wobble(t, off, 5, 10) + .03 * wobble(t, on, 5, 10), ring: seg(t, w1, w1 + .35, E.out), ...f.heater });
      cord.set({ ...CORD, dim: night, off: dead ? kill : 0, density: t < on ? .35 : lerp(.85 * live, .35, hold), gauge: t < on ? .4 * (1 - seg(t, off, off + .2, E.out)) : lerp(t < sink ? seg(t, on, on + .35, E.back) : .85, .4, hold) + .012 * Math.sin(t * 9) * e * live - .03 * wobble(t, w1 + .04, 4, 9) * e, ghost: seg(t, w0 + .05, w1), ...f.cord });
      const gone = seg(t, c0, c1, E.in), sg = 1 - seg(t, con - .04, con + .1, E.linear);
      bed.set({ ...BED, x: 19 + 5 * gone, tapeA: 1 - seg(t, from + .02, from + .22), ok: 1, dim: night, sway: .2 * wobble(t, from, 2, 4) * e, sleep: seg(t, from, from + .2, E.linear) * sg, out: seg(t, ra - .06, ra + .16, E.linear) * sg, tickSleep: seg(t, off + .02, off + .2, E.linear), tickOut: seg(t, off + .12, off + .3, E.linear) });
      bed.visible = t < c1; bed.sleep.visible = bed.out.visible = t < con + .12;
      pin(bed.sleep, 3.42, .02 + .05 * Math.sin(t * 3) * e, 8, .86, cam); pin(bed.out, 3.42, -1.6 + .05 * Math.sin(t * 3 + 2) * e, 8, .86, cam); bed.sleep.rotation.z = .06 * wobble(t, off + .05, 4, 6); bed.out.rotation.z = .06 * wobble(t, off + .15, 4, 6);
      pop(S, day, seg(t, con + .26, con + .48, E.linear) * (1 - seg(t, la - .05, la + .1, E.linear)), 0, 1.62 + .03 * Math.sin(t * 3), { d: 8 });
      // ---- bubble: grains already warm, then the fences rise
      const sz = seg(t, nong - .06, nong + .16, E.back) * (1 - seg(t, shut, rest, E.in)), warm = seg(t, nong, w0, E.sine), run = 12 + 7 * (t - nong), stop = 12 + 7 * (w0 + .1 - nong), up9 = t >= w0 + .1, wv = clamp((t - w0) / (w1 - w0)), shake = pulse(t, rao - .05, rao + .03, w0, w0 + .05);
      placeLens(lens, { ...LENS_BUBBLE, size: LENS_BUBBLE.size * sz }); lens.set(LENS); macro.visible = sz > .002; placeMacro(macro, K_BUBBLE * sz, LENS_BUBBLE, 1e-6 + K_BUBBLE);
      grains.set({ ...GRAINS, shadow: 0, thermoOn: 0, heat: lerp(.6, .9, warm), tail: lerp(1.1, .35, hold), run: up9 ? stop + 4 * (t - w0 - .1) : run, fence: t < w0 ? .06 + .22 * shake * (.5 + .5 * Math.sin(t * 60)) : lerp(1.5, .06, seg(t, sink, shut + .06, E.sine)), goRun: t > sink ? stop + 4 * (sink - w0 - .1) : null, goShare: t > sink ? 1 : 0, wave: t < w0 || wv >= 1 ? null : wv, block: up9 ? 1 : 0, stopRun: up9 ? stop : null });
      note.show(seg(t, nong - .02, nong + .2, E.linear) * (1 - seg(t, shut, shut + .12, E.linear))); note.position.x += .55;   // clear of the gauge
      // ---- Pip: runs to the button, clicks, sleeps a blink, clicks again, hops home, hands up
      heater.updateWorldMatrix(true, true); const B = heater.btn.localToWorld(v.set(-.24, 0, 0)).toArray();
      const A0 = toScreen([PIP_WIDE.x, PIP_WIDE.y, PIP_WIDE.z], CAM_WIDE), A1 = toScreen([PIP_PRESS.x, PIP_PRESS.y, PIP_PRESS.z]), r0 = from + .2, r1 = off - .17, k = seg(t, r0, r1, E.inOut), steps = 8, h = hop(S, t, on + .2, on + .48, .7), home = seg(t, on + .2, on + .48, E.sine), up = seg(t, w1, w1 + .2, E.back), calm = 1 - seg(t, rest - .25, rest, E.sine);
      let P;
      if (t < r1) {   // planned on screen, so the camera move cannot throw Pip about. It goes round BEHIND the heater: never in front of the grille
        const sx = k < .8 ? lerp(A0[0], -3.75, k / .8) : lerp(-3.75, A1[0], (k - .8) / .2), zW = lerp(PIP_WIDE.z, -3.1, seg(k, 0, .3)) + (PIP_PRESS.z + 3.1) * seg(k, .78, 1); let X = 0; { const a = toScreen([0, -4.2, zW], cam), b = toScreen([1, -4.2, zW], cam); X = (sx - a[0]) / (b[0] - a[0]); }
        P = add({ ...PIP_REST, x: X, y: -4.2, z: zW, s: .9 / cam.zoom }, { turn: lerp(.3, -1.0, seg(t, r0 - .1, r0 + .08)) + (1.5 - .35) * seg(t, r1 - .14, r1) - .0, armL: .38 * (1 - seg(t, r0, r0 + .15)) + .12 * Math.sin(k * steps * Math.PI) * (k > 0 && k < 1), armR: .38 * (1 - seg(t, r0, r0 + .15)) - .12 * Math.sin(k * steps * Math.PI) * (k > 0 && k < 1), lean: .18 * Math.sin(Math.PI * k), walk: k > 0 && k < 1 ? k * steps : null, squash: .12 * wobble(t, from + .03, 4, 8) });
        P.turn -= PIP_REST.turn; P.eyes = t < from + .05 ? 'happy' : 'open';
      } else {
        const dz = pulse(t, off + .22, off + .32, kia - .2, kia - .1), push = pulse(t, off - .1, off, off + .06, off + .2) + pulse(t, on - .1, on, on + .06, on + .2);
        P = add({ ...PIP_PRESS, armR: .12 }, { x: (PIP_HOME.x - PIP_PRESS.x) * home, z: (PIP_HOME.z - PIP_PRESS.z) * home, y: h.y, squash: h.squash }, idle(S, t), { turn: (PIP_HOME.turn - PIP_PRESS.turn) * home + .25 * pulse(t, nong, nong + .15, end, end + .15) + .15 * push, lean: -.1 * push - .04 * dz + .06 * pulse(t, dung - .05, dung + .1, end, end + .2),
          squash: .05 * dz * (1 + .5 * Math.sin(t * 8)) + .12 * wobble(t, off + .02, 4, 8) + .14 * wobble(t, dung + .05, 4, 8) * calm + .16 * wobble(t, w1 + .15, 4, 11) * calm, armL: .5 * h.air + .68 * up, armR: .5 * h.air + .68 * up + .2 * pulse(t, nong, nong + .15, rao, end), sway: .4 * wobble(t, off, 4, 6) + .4 * wobble(t, on, 4, 6) + .4 * wobble(t, dung, 4, 6) * calm + .3 * wobble(t, w1 + .1, 4, 8) * calm });
        P.eyes = t > off - .04 && t < off + .12 ? 'effort' : dz > .5 ? 'shut' : t > w0 ? 'wide' : t > on && t < nong ? 'happy' : 'open';
      }
      const reach = seg(t, off - .16, off - .03, E.out) * (1 - seg(t, on + .1, on + .2));
      rig.pose(P, { R: { p: B, k: reach } }); room.set({ ...ROOM, night, patch: seg(t, con, con + .25, E.sine) * (1 - seg(t, end + .1, rest - .05, E.sine)), pip: shade(P) });
    },
    camera(t, cam) { Object.assign(cam, camAt(t)); },
  };
}

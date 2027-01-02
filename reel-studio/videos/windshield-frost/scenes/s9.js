// s9: back to both cars. Check the sky (heat leaves the white glass), not just the thermometer (still above 32). The last frame is frame 0 of s1.
import { setup, pill, setCam, mixCam, idle, blink, lag, faceTo, hop, land } from './s1.js';
import { ROW, CAM_HOME, CAM_OPEN, RIBBONS_5 } from '../props/poses.js';
export default async function (S) {
  const { cue, from, to, seg, keys, pulse, ease, wobble, clamp, drift } = S, { back, out, sine } = ease, st = await setup(S), TAU = Math.PI * 2;
  const tChk = cue('l15', 'check'), tSky = cue('l15', 'sky'), tNot = cue('l15', 'not'), tJust = cue('l15', 'just'), tTh = cue('l15', 'thermometer'), LAB = tTh + .58, above = pill(S, 'Above 32 °F', [0, -2.35, 1.2]);
  return {
    update(t) {
      const rest = 1 - seg(t, to - .25, to - .02), pips = ROW.map((R, i) => {
        const I = idle(S, t, i), a = tSky - .1 + lag([3, 1, 4, 2, 5], i, .05), dn = tNot + .02 + lag([3, 1, 4, 2, 5], i, .035), d = tTh - .12 + lag([4, 5, 3, 2, 1], i, .06), e = LAB + .02 + lag([5, 4, 2, 1, 3], i, .04);
        const up = pulse(t, a, a + .16, dn, dn + .17, back), dial = pulse(t, d, d + .2, e, Math.min(to - .02, e + .24), back), sh = i === 2 ? pulse(t, LAB - .04, LAB + .12, to - .2, to - .02, back) : 0, peek = [.12, .2, .3, -.3, -.4][i] * pulse(t, from + .04 + i * .03, from + .22 + i * .03, a - .04, a + .1);
        const h = hop(t, tChk + .02 + lag([3, 2, 4, 1, 5], i, .05), tChk + .2 + lag([3, 2, 4, 1, 5], i, .05), .16), H = i === 2 ? hop(t, LAB - .06, LAB + .09, .2) : { y: 0, squash: 0 }, cold = i < 2 ? .6 * seg(t, LAB, LAB + .2) : 0, shiver = cold * Math.sin(TAU * 7 * (t - to));
        return { x: R.x + .045 * shiver, y: R.y + h.y + H.y, z: R.z + .55 * sh, rot: I.rot, sway: I.sway + .25 * shiver + .4 * wobble(t, a + .1, 4, 8) * rest, up, turn: (R.turn + peek + (faceTo(R.x, 0) - R.turn) * dial) * (1 - sh), squash: I.squash + h.squash + H.squash - .07 * up + land(t, d + .1, .06),
          armL: .12 + .08 * up + .4 * sh, armR: .12 + .08 * up + .4 * sh, eyes: up > .4 ? 'wide' : t > d + .1 && t < LAB - .1 && !(blink(S, t, i)) ? 'wide' : blink(S, t, i) ? 'shut' : 'open' };
      });
      const q = tTh + .02, quiver = t < q ? 0 : .2 * Math.sin((t - q) * 42) * Math.exp(-(t - q) * 5) * rest;
      st.draw(t, { pips, air: { open: { ...RIBBONS_5.open, n: seg(t, tChk + .05, tSky + .18, out), x0: -2.7, x1: -2.7, lift: seg(t, tSky + .25, tJust + .12, ease.in), k: 1 - seg(t, tJust - .02, tJust + .14) } },
        dial: { air: 37 + quiver, glow: pulse(t, tTh - .06, tTh + .08, LAB, to - .1), mark: pulse(t, tTh + .12, tTh + .2, tTh + .3, tTh + .42) }, sky: { stars: .8 + .2 * pulse(t, tSky - .1, tSky + .1, tJust, tTh), wave: clamp((t - tSky + .1) / .8) } });
      above.show(t, tTh, LAB);
    },
    camera(t, cam) { setCam(cam, mixCam(CAM_OPEN, CAM_HOME, seg(t, from, from + .6)), { ry: .03 * pulse(t, from + .3, tNot, tTh, to - .1, sine), roll: .004 * (drift(0, 5, .22) - drift(t, 5, .22)) * seg(t, from + .8, to - .03, sine) }); },   // the engine's slow roll ends where frame 0 starts
  };
}

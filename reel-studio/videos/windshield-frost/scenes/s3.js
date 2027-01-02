// s3: "Look up. That's where its heat went." One warm ribbon leaves the white glass, then the night rewinds: bare glass, five ribbons rise, two Pips grab at them and catch nothing.
import { CAM_OPEN, ROW, RIBBONS_5 } from '../props/poses.js';
import { setup, pill, setCam, idle, blink, lag, jump, hop } from './s1.js';

/** the label that s3 and s4 share across their cut */
export const illustration = S => pill(S, 'Illustration', [-5.33, 1.6, -1], { size: 38 });
/** RIBBONS-5, a little closer together than the board says, so that the fifth ribbon stays clear of the giant HEAT. s4 starts from it */
export const FIVE = { ...RIBBONS_5.open, slots: 5, x1: -2.5 };
/** bonnet places of P2 and P3 (feet) */
const BON = [null, { x: -3.42, y: -2.12, z: -.35 }, { x: -2.18, y: -2.12, z: -.35 }];

export default async function (S) {
  const { cue, from, to, seg, pulse, ease, clamp } = S, { back, out, sine, linear } = ease, st = await setup(S), ill = illustration(S);
  const up = cue('l5', 'up'), heat = cue('l5', 'heat'), went = cue('l5', 'went'), L6 = cue('l6'), gives = cue('l6', 'gives'), hot = cue('l6', 'heat'), cant = cue('l6', "can't"), see = cue('l6', 'see');
  const LOOK = [2, 3, 1, 4, 5], J = [0, gives + .02, gives + .12], home = [0, to - .36, to - .33], TR = .29;
  return {
    update(t) {
      const one = t < L6, grow = 5 * seg(t, gives - .12, hot - .02, linear);
      const open = one ? { ...RIBBONS_5.open, x0: -2.7, x1: -2.7, width: 1.15, n: seg(t, heat - .12, went + .06, out), lift: seg(t, went + .1, L6 - .04, ease.in) }
        : { ...FIVE, n: grow, k: .7 + .3 * seg(t, hot - .06, hot + .06), width: 1 + .22 * pulse(t, hot - .06, hot + .08, hot + .25, cant + .2) };
      const gone = seg(t, L6 - .02, L6 + .36, linear);
      const pips = ROW.map((R, i) => {
        const I = idle(S, t, i), a = from + .03 + lag(LOOK, i, .07), b = went + .34 + lag(LOOK, i, .05), look1 = seg(t, a, a + .17, back) * (1 - seg(t, b, b + .18));
        const c = gives + .1 + lag([1, 5, 4, 2, 3], i, .08), look2 = i === 1 || i === 2 ? 0 : .8 * seg(t, c, c + .2, back) * (1 - seg(t, to - .3, to - .06));
        const o = { rot: I.rot, sway: I.sway, squash: I.squash, up: look1 + look2, turn: R.turn * (1 - .55 * look1), eyes: (look1 > .5 && t < went + .3) || look2 > .5 ? 'wide' : blink(S, t, i) ? 'shut' : 'open' };
        // the hop on "up" keeps the row alive while the ribbon climbs
        const h = hop(t, up + lag(LOOK, i, .05), up + .2 + lag(LOOK, i, .05), i % 2 ? .1 : .16); o.y = R.y + h.y; o.squash += .6 * h.squash; 
        if (i !== 1 && i !== 2) return { ...o, armL: .12 + .12 * look2, armR: .12 + .12 * look2 };
        if (t < J[i] - .12) return o;
        const B = BON[i], go = t < home[i] - .1, j = go ? jump(t, J[i], J[i] + TR, R, B, .55) : jump(t, home[i], home[i] + TR - .06, B, R, .5), edge = 1 - seg(t, to - .09, to - .01);
        // swipes: the hand goes from left to right through the ribbon, and the ribbon does not care
        const s0 = cant - .06 + (i - 1) * .15, sw = seg(t, s0, s0 + .17, sine), reach = pulse(t, s0 - .14, s0 - .02, s0 + .2, s0 + .3), leap = hop(t, s0 - .06, s0 + .22, .69), stare = pulse(t, see - .02 + (i - 1) * .12, see + .09 + (i - 1) * .1, home[i] - .06, home[i] + .06);
        const face = seg(t, J[i], J[i] + .2), turnHome = seg(t, see - .02 + (i - 1) * .12, see + .12 + (i - 1) * .1), side = i === 1 ? 1 : -1;
        const hx = B.x + side * (-.62 + 1.24 * sw), up3 = [hx, B.y + leap.y + 1.55 - .25 * Math.abs(sw - .5), B.z + .2], palm = { p: [side * .5, 1.0, .95], k: stare };
        const hand = reach > stare ? { p: up3, k: reach, world: true } : palm;
        return { ...o, x: j.x, y: j.y + leap.y, z: j.z, squash: (I.squash + j.squash + .5 * leap.squash) * edge, up: 0, rot: o.rot - side * .12 * (1 - sw) * reach + side * .16 * sw * reach,
          turn: (R.turn * (1 - face) + side * 1.15 * face) * (1 - turnHome) + (go ? 0 : R.turn * j.k) * turnHome + side * .25 * stare, armL: .12 + (j.arm - .12) * edge, armR: .12 + (j.arm - .12) * edge, [side > 0 ? 'R' : 'L']: hand,
          lean: -side * .1 * stare, eyes: reach > .4 ? 'effort' : stare > .4 || j.air > .2 ? 'wide' : o.eyes };
      });
      st.draw(t, { open: { frost: 1 - gone, dust: 1 - gone }, air: { open }, pips,
        sky: { stars: .8 + .2 * pulse(t, up - .05, up + .15, went + .3, L6 + .1), wave: t < L6 ? clamp((t - up) / .9) : 1 - clamp((t - L6) / .7) } });
      ill.show(t, heat, 1e9);
    },
    camera(t, cam) { const n = seg(t, up - .12, up + .38, sine) * (1 - seg(t, up + .5, up + 1.05, sine)), p = seg(t, L6, cant, sine) * (1 - seg(t, see, to - .04, sine)); setCam(cam, CAM_OPEN, { ty: .25 * n, zoom: CAM_OPEN.zoom + .03 * p, ry: .03 * p }); },
  };
}

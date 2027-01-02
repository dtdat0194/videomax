/** s3: who sings the bud to sleep? The lens rocks like a cradle, time winds back, the leaf returns beside the bud and gets a tag: suspect, not culprit.
 *  Also holds what s4 and s5 share: the Pip seat and the state of the glass at the joins. */
import { setup, PIP_SIT, LENS } from './s1.js';
/** seconds on the 'z' clock at the join s2/s3 */
export const Z_IN = 1;
/** the glass at the join s3/s4: leaf back, tagged, lit; bud asleep */
export const GLASS = { ...LENS, leaf: 1, tag: 1, spot: 1, tight: 1, eyes: 'shut' };
/** Pip on the card: PIP_SIT plus breathing plus changes that are added */
export const sit = (st, t, { eyes = 'open', hands = {}, ...add } = {}) => { const o = { ...PIP_SIT, sway: 0 }, b = st.breath(t); for (const q of [b, add]) for (const k in q) o[k] += q[k]; st.rig.pose({ ...o, eyes: st.blink(t, eyes) }, hands); };

export default async function (S) {
  const { cue, from, to, seg, pulse, wobble, ease: E } = S, st = await setup(S, { lens: true, note: 'Minh hoạ' }), lin = x => x;
  const ru = cue('l5', 'ru'), ngu = cue('l5', 'ngủ'), nghi = cue('l5', 'Nghi_phạm'), so = cue('l5', 'số_một'), may = cue('l5', 'mấy'), chiec = cue('l5', 'chiếc'), la = cue('l5', 'lá');
  return {
    update(t) {
      const w = st.idle(t), rock = pulse(t, ru - .1, ru + .05, ngu + .02, ngu + .26, E.sine), hit = wobble(t, so + .03, 4, 9);
      // leaves come back from the soil, trunk first; the pile empties as they leave it
      const back = u => 1.2 - 2.2 * seg(t, nghi - .08 + .16 * u, nghi + .46 + .16 * u, E.sine);
      const spot = seg(t, chiec - .06, chiec + .1, E.out), shiver = .055 * Math.sin((t - la) * 44) * pulse(t, la - .05, la + .01, la + .14, to - .03);
      st.draw(t, {
        branch: { age: back, sway: st.sway(t) + .02 * w * wobble(t, nghi + .4, 2.4, 4), glow: pulse(t, may, may + .16, to - .2, to - .02) },
        ground: { pile: 1 - seg(t, nghi - .1, nghi + .2, E.sine) },
        cal: { swing: st.swing(t) + .03 * w * wobble(t, nghi, 2, 3) },
        lens: { ...GLASS, leaf: seg(t, nghi - .1, nghi + .27, E.out), tag: seg(t, so - .1, so + .1, lin), spot, shiver, breathe: .8 * w * Math.sin((t - from) * 4.5), zzz: Z_IN + t - from, tilt: .07 * rock * Math.sin((t - ru + .1) * 12.6) + w * (.022 * hit + .006 * Math.sin(t * 2.6)) },
        lensAt: [-1.5, -1.9 + w * (.04 * Math.sin(t * 3.1) - .05 * hit), 2.4], note: 1,
      });
      const left = pulse(t, ngu, ngu + .14, ngu + .26, ngu + .4), right = pulse(t, ngu + .28, ngu + .42, nghi + .06, nghi + .2), awe = pulse(t, nghi, nghi + .14, so - .02, so + .12), peek = pulse(t, so + .12, so + .32, may + .02, may + .2), point = pulse(t, la - .16, la + .02, to - .17, to - .03), sing = rock * Math.sin((t - ru + .1) * 12.6);
      sit(st, t, { turn: -.55 * left + .75 * right - .25 * point - .1 * awe - .3 * peek, lean: .2 * peek + .1 * sing + .1 * left - .1 * right - .12 * awe + .16 * point, squash: -.07 * awe + .12 * w * wobble(t, so + .03, 4, 9) + .08 * pulse(t, la - .26, la - .16, la - .12, la), armL: .22 * awe, armR: .22 * awe + .1 * point, sway: .25 * sing + .4 * w * wobble(t, nghi, 3, 5),
        eyes: t < from + .05 ? 'open' : t < ngu - .02 ? 'shut' : t < so ? 'wide' : t < la - .1 ? 'open' : t < to - .05 ? 'wide' : 'open', hands: { L: { p: [PIP_SIT.x - 1.38, -.5, 1.7], k: point } } });
    },
  };
}

// s2: the lens slides over the bare branch. A flower bud lies ready, tiny, and it is asleep.
import { setup, BARE, PIP_SIT, LENS_ON, LENS_OFF, CAM, camMix, onScreen } from './s1.js';
export default async function (S) {
  const { cue, from, to, seg, pulse, wobble, lerp, ease: E } = S, st = await setup(S, { lens: true, note: 'Minh hoạ' }), lin = x => x, D = Math.PI / 180;
  const sat = cue('l3', 'sát'), canh = cue('l3', 'cành'), nhe = cue('l3', 'nhé'), mam = cue('l3', 'mầm_hoa'), san = cue('l3', 'sẵn'), l4 = cue('l4', 0), dang = cue('l4', 'đang'), ngu = cue('l4', 'ngủ'), xiu = cue('l4', 'xíu'), hit = sat + .14, roi = cue('l3', 'rồi', 'e');
  const camAt = t => camMix(CAM.ZERO, CAM.BUD, seg(t, canh - .1, mam - .06) * (1 - seg(t, roi, dang - .1)));   // close on the bud while the voice is at the bud
  return {
    update(t) {
      const w = st.idle(t), b = st.breath(t), x = lerp(LENS_OFF[0], LENS_ON[0], seg(t, from + .005, hit, k => 1 - (1 - k) ** 2)) + .22 * wobble(t, hit, 2.6, 7) * w, lean = pulse(t, nhe - .12, nhe + .06, nhe + .2, mam - .05);
      const wave = u => { const a = san + (u - .74) * 1.1; return pulse(t, a - .08, a, a + .05, a + .2); };
      st.draw(t, {
        cam: camAt(t),
        branch: { ...BARE, ghost: 1 - seg(t, from + .005, sat + .1, E.sine), twitch: u => (u < .72 ? 0 : wave(u)), sway: st.sway(t) + .012 * wobble(t, hit, 2.2, 4) * w },
        ground: { pile: 1 }, cal: { swing: st.swing(t) + w * 1.5 * D * wobble(t, hit, 1.8, 2.8) },
        lensAt: [x, LENS_ON[1] + w * .03 * Math.sin(t * 2.1), LENS_ON[2]],
        lens: { focus: lerp(.2, 1, seg(t, canh - .16, canh + .1)), tilt: w * (3 * D * lean + 1.2 * D * wobble(t, hit, 2.4, 5)), ring: seg(t, mam - .12, mam + .13) * (1 - seg(t, l4 - .1, l4 + .12)), twitch: pulse(t, mam + .1, mam + .2, mam + .24, mam + .42) + .5 * pulse(t, san + .1, san + .18, san + .2, san + .34),
          breathe: .9 * seg(t, l4, l4 + .2) * Math.sin((t - l4) / 1.4 * 2 * Math.PI) * (1 - seg(t, to - .25, to - .02)), tight: seg(t, ngu - .08, ngu + .1, E.back), eyes: t > dang - .1 ? 'shut' : 'none', eyesK: seg(t, dang - .1, dang + .08), zzz: t > dang ? (t - dang) / (to - dang) : null },
        note: E.back(seg(t, dang - .12, dang + .1, lin)),
      });
      onScreen(st.lens, CAM.ZERO, x, LENS_ON[1] + w * .03 * Math.sin(t * 2.1), LENS_ON[2]);   // the glass stays in the world, so the push makes it bigger
      const P = PIP_SIT, stop = pulse(t, sat - .08, hit, hit + .3, hit + .5), peer = pulse(t, canh - .05, canh + .12, l4 - .1, l4 + .1), pinch = pulse(t, xiu - .14, xiu + .02, xiu + .32, dang - .06), hush = pulse(t, ngu - .16, ngu, to - .24, to - .04), rim = [st.lens.position.x + 2.75 * .956, -1.05, 2.2], mouth = [P.x - .3, P.y + .78, P.z + .75];
      st.rig.pose({ ...P, turn: P.turn - .35 * peer - .15 * stop + .05 * hush, lean: b.lean - .1 * wobble(t, hit, 2, 5) * w + .12 * peer + .12 * lean - .04 * hush, squash: b.squash + .14 * wobble(t, hit, 4, 7) * w + .08 * pulse(t, mam - .06, mam + .04, mam + .06, mam + .2) + .05 * hush,
        armR: P.armR + .22 * pulse(t, mam - .05, mam + .08, mam + .3, san + .1), eyes: t > hit - .05 && t < canh ? 'effort' : t > mam && t < san ? 'wide' : t > san + .05 && t < l4 - .1 ? 'happy' : t > ngu - .02 && t < ngu + .28 ? 'shut' : st.blink(t), sway: b.sway + .5 * wobble(t, hit, 3, 5) * w },
      { L: { p: pinch > 0 ? [P.x - .16 - .03 * Math.sin(t * 9), P.y + .78, P.z + .8] : rim.map((v, i) => lerp(v, mouth[i], seg(t, hit + .6, ngu - .2))), k: Math.max(stop, hush, pinch) }, R: { p: [P.x + .12 + .03 * Math.sin(t * 9), P.y + .78, P.z + .8], k: pinch } });
    },
    camera(t, cam) { Object.assign(cam, camAt(t)); },
  };
}

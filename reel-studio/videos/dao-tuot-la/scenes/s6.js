// s6: the last note falls, nothing holds the bud any more. It wakes (still brown and shut). The card counts about 20 days, only then the pink tip shows; then it swells.
import { setup, onScreen, BARE, PIP_SIT } from './s1.js';
/** last frame of s6 = first frame of s7 */
export const FAT = { bud: .8 }, GROWN = { leafAt: 8, from: 8, now: 38 };

export default async function (S) {
  const { cue, from, to, seg, keys, pulse, wobble, ease: E, lerp } = S, st = await setup(S, { lens: true, note: 'Minh hoạ' }), lin = x => x;
  const nhan = cue('l8', 'lời_nhắn'), mam = cue('l8', 'mầm_hoa'), tinh = cue('l8', 'tỉnh_giấc'), thanh = cue('l9', 'Thanh_Hoá'), thi = cue('l9', 'thì'), hai = cue('l9', 'hai_mươi'), nhu = cue('l9', 'nhú'), nu = cue('l9', 'nụ'), l10 = cue('l10', 0), phong = cue('l10', 'phồng'), dan = cue('l10', 'dần'), len = cue('l10', 'lên');
  const stop = hai + .15, in1 = from + .26, drop0 = in1 + .06, drop1 = mam + .12, pumps = [phong + .02, dan, len];
  const budAt = t => keys(t, [[nhu - .1, 0], [nhu + .08, .24, E.out], [nu - .06, .25], [nu + .1, .35, E.back], [pumps[0] - .1, .35], [pumps[0] + .1, .5, E.back], [pumps[1] - .08, .5], [pumps[1] + .1, .65, E.back], [pumps[2] - .08, .65], [pumps[2] + .12, .8, E.back]]);
  // push in on the swelling bud: FIX stays where it is on screen (keeps the word TẾT whole; y = soil line, because the soil fades by screen height), zoom is 1 again at the join
  const FIX = [.8, -4.9], camAt = t => { const zoom = 1 + .35 * seg(t, phong - .1, dan + .04) * (1 - seg(t, len + .14, to - .03)), k = 1 - 1 / zoom; return { zoom, tx: FIX[0] * k, ty: FIX[1] * k }; };
  return {
    camera(t, cam) { Object.assign(cam, camAt(t)); },
    update(t) {
      const w = st.idle(t), bud = budAt(t), pump = pumps.reduce((a, p) => a + pulse(t, p - .1, p + .02, p + .04, p + .2), 0);
      const now = t < thanh ? null : keys(t, [[thi - .05, 8], [stop, 28, k => k * (1.6 - .6 * k)], [l10, 28], [to - .12, 38, lin]]), fall = seg(t, drop0, drop1, lin), awake = t > tinh - .04;
      const twitch = u => pulse(t, tinh + (u - .7) * .7 - .05, tinh + (u - .7) * .7 + .03, tinh + (u - .7) * .7 + .05, tinh + (u - .7) * .7 + .2);
      st.draw(t, {
        branch: { ...BARE, bud, twitch, sway: st.sway(t) + w * (.012 * wobble(t, tinh, 2.4, 4) + .006 * wobble(t, nu, 2.6, 5)) },
        ground: { pile: 1 }, note: seg(t, from + .04, in1, E.back), lensK: seg(t, from, in1, E.out),
        cal: { leafAt: 8, from: now == null ? null : 8, now, days: seg(t, stop - .06, stop + .16, lin) * (1 - seg(t, l10 - .02, l10 + .14, lin)), swing: st.swing(t) + w * .05 * wobble(t, stop, 2, 4) },
        lens: {
          tight: 1 - seg(t, mam - .02, mam + .3), path: 1, pathFrom: seg(t, nhan + .15, mam, E.sine), notes: fall < 1 ? [.35] : [], fall, bud,
          breathe: w * (.35 * Math.sin(t * 5) * seg(t, in1, in1 + .2)) + 1.1 * pulse(t, mam, mam + .3, tinh + .1, tinh + .4) + 1.5 * pulse(t, tinh - .04, tinh + .06, tinh + .08, tinh + .24) + 1.2 * pulse(t, nu - .06, nu + .05, nu + .08, nu + .24) + 1.6 * pump,
          eyes: t > thanh + .24 ? 'none' : awake ? 'open' : 'shut', eyesK: 1 - seg(t, thanh, thanh + .24, lin), twitch: pulse(t, tinh - .08, tinh + .03, tinh + .05, tinh + .22),
          tilt: w * (.006 * Math.sin(t * 2.1) + .02 * wobble(t, in1, 3, 7)),
        },
      });
      const [nx, ny, nz] = st.note.userData.at; onScreen(st.note, camAt(t), nx - .45 * seg(t, thi, stop - .1) * (1 - seg(t, l10 + .1, l10 + .35)), ny, nz, seg(t, from + .04, in1, E.back));   // the label makes room for the pill, and keeps its place while the camera is close
      // Pip: watches the note fall, cheers, counts along, holds his breath with the bud
      const b = st.breath(t), look = pulse(t, in1, in1 + .15, thi - .15, thi) + pulse(t, nhu - .2, nhu - .05, to - .25, to - .04), cheer = pulse(t, tinh - .12, tinh + .06, thanh - .1, thanh + .1), count = pulse(t, thi, thi + .12, stop + .25, nhu - .12), pop = pulse(t, nu - .08, nu + .04, nu + .2, nu + .4), arms = lerp(.12, .86, cheer) + .3 * pop + .16 * pump;
      st.rig.pose({ ...PIP_SIT, y: PIP_SIT.y + .25 * pulse(t, tinh - .05, tinh + .06, tinh + .06, tinh + .18) + .14 * pulse(t, nu - .05, nu + .05, nu + .05, nu + .16), turn: PIP_SIT.turn - .35 * look + .3 * count, lean: .1 * look - .1 * count + .1 * cheer * Math.sin(t * 15) + b.lean,
        squash: -.1 * pulse(t, mam, mam + .2, tinh - .12, tinh - .02) + .18 * w * wobble(t, tinh + .17, 4, 8) + .05 * count * Math.sin(t * 28) * (t < stop) + .16 * w * wobble(t, nu + .15, 4, 8) - .07 * pump + .1 * w * wobble(t, pumps[2] + .18, 3.5, 9) + b.squash,
        armL: arms, armR: arms, eyes: cheer > .4 || pop > .4 ? 'happy' : t < tinh && t > mam ? 'wide' : pump > .35 ? 'effort' : st.blink(t), sway: w * (.5 * wobble(t, tinh, 3.5, 5) + .4 * wobble(t, nu, 4, 6) + .25 * wobble(t, pumps[2], 4, 6)) + b.sway });
    },
  };
}

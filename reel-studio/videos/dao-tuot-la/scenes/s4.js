/** s4: the bud wants to wake, but the leaf keeps sending 'chờ'. Each note that lands pushes it back to sleep. */
import { setup, onScreen, CAM, NOTE_AT, PIP_SIT } from './s1.js';
import { sit, GLASS, Z_IN } from './s3.js';
/** the glass at the join s4/s5 */
export const ASLEEP = { ...GLASS, spot: 0, path: 1, zzz: .5 };

export default async function (S) {
  const { cue, from, to, seg, pulse, keys, wobble, ease: E } = S, st = await setup(S, { lens: true, note: 'Minh hoạ' });
  const do_ = cue('l6', 'đó'), cu = cue('l6', 'cứ'), nhan = cue('l6', 'nhắn'), khoan = cue('l6', 'khoan'), no = cue('l6', 'nở'), voi = cue('l6', 'vội'), z3 = Z_IN + from - cue('l5', 0);
  const land = [khoan + .02, no - .03, voi + .18], go = [cu - .06, khoan - .05, no - .1];   // over .45 of the path apart: no note covers another one's word
  /** out of the leaf fast, slow in the middle so that the word can be read, then it presses on the bud and melts */
  const note = (t, i) => t < go[i] || t > land[i] + .12 ? -1 : keys(t, [[go[i], 0], [go[i] + .14, .3, E.out], [land[i] - .12, .66, x => x], [land[i], .93, E.in], [land[i] + .12, 1, x => x]]);
  /** one push toward the notes and the bud; CAM-0 at both edges */
  const closeAt = t => { const k = seg(t, do_ + .1, cu + .2, E.sine) * (1 - seg(t, voi, to - .03, E.sine)), zoom = 1 + .2 * k, m = k ? (1 - 1 / zoom) / (1 - 1 / 1.2) : 0; return { ...CAM.ZERO, zoom, tx: -.25 * m, ty: -1.1 * m }; };
  return {
    update(t) {
      const w = st.idle(t), awake = pulse(t, do_ - .04, do_ + .16, khoan - .02, khoan + .1), press = land.reduce((a, b) => a + pulse(t, b - .03, b + .03, b + .05, b + .24), 0), hit = wobble(t, khoan + .01, 7, 9) + .6 * wobble(t, no - .03, 7, 10) + .6 * wobble(t, voi + .18, 7, 12);
      const up = t >= do_ && t < khoan + .03;
      st.draw(t, {
        branch: { sway: st.sway(t) + .012 * w * hit }, cal: { swing: st.swing(t) + .02 * w * hit },
        lens: { ...GLASS, spot: 1 - seg(t, from, from + .25), path: seg(t, from + .04, do_ + .1, x => x), notes: [0, 1, 2].map(i => note(t, i)), bud: 0, tight: 1 - awake, twitch: pulse(t, do_ - .04, do_ + .06, do_ + .08, do_ + .3),
          breathe: S.clamp(-press + w * (awake ? .9 * Math.sin((t - do_) * 11) * awake : .6 * Math.sin(t * 4.5)), -1, 1), eyes: up ? 'open' : 'shut', zzz: t < do_ ? z3 + t - from : t >= to - .5 ? .5 + t - to : null, tilt: w * (.006 * Math.sin(t * 2.6) + .012 * hit), shiver: .03 * (pulse(t, go[0] - .08, go[0], go[0] + .05, go[0] + .2) + pulse(t, go[1] - .08, go[1], go[1] + .05, go[1] + .2) + pulse(t, go[2] - .08, go[2], go[2] + .05, go[2] + .2)) },
        lensAt: [-1.5 + .05 * w * hit, -1.9 + .04 * w * Math.sin(t * 3.1), 2.4], note: 1,
      });
      onScreen(st.note, closeAt(t), ...NOTE_AT);   // the glass grows with the camera, the label stays where it is
      const peer = pulse(t, do_, do_ + .15, nhan, nhan + .15), stop = pulse(t, khoan - .13, khoan + .02, voi - .1, voi + .05), yawn = pulse(t, voi - .05, voi + .1, to - .17, to - .04);
      sit(st, t, { turn: -.2 * peer + .2 * stop, lean: .14 * peer - .1 * stop - .06 * yawn, squash: .14 * w * wobble(t, khoan + .01, 4, 9) + .05 * w * wobble(t, no - .03, 4, 9) - .09 * yawn, armL: .1 * peer, sway: .4 * w * wobble(t, khoan, 3.5, 5) - .2 * yawn,
        eyes: yawn > .3 ? 'shut' : t > do_ && t < khoan + .05 ? 'wide' : t < voi && t > khoan ? 'effort' : 'open', hands: { R: { p: [PIP_SIT.x + .75, -.45 + .05 * press, 1.75], k: stop }, L: { p: [PIP_SIT.x - .22, -.9, 1.45], k: yawn } } });
    },
    camera(t, cam) { Object.assign(cam, closeAt(t)); },
  };
}

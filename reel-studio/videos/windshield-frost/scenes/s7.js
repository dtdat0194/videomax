// s7: what keeps a glass warm. A cloud sends heat back down, and a carport roof does exactly the same: two loops side by side.
import { CAM_HOME, CAM_OPEN, CLOUD_ON, CLOUD_OFF, RIBBONS_CLOUD, ROW } from '../props/poses.js';
import { setup, idle, blink, lag, land, hop, pill, setCam, mixCam, faceTo } from './s1.js';
export default async function (S) {
  const { cue, from, to, seg, pulse, ease, lerp, wobble } = S, { back, sine, linear } = ease, st = await setup(S), c = w => cue('l12', w);
  const tSend = c('send'), tBack = c('back'), tDoes = c('does'), tPort = c('carport'), tRoof = c('roof'), OUT = to - .17, note = pill(S, 'Illustration', [3.5, 1.6, -.4]);
  return {
    update(t) {
      const gone = 1 - seg(t, OUT, to - .01, sine), k = seg(t, from, from + .4, k => 1 - (1 - k) ** 3), x = lerp(CLOUD_OFF.x, CLOUD_ON.x, k) + .1 * wobble(t, from + .34, 2, 7) * gone;
      const g1 = seg(t, tBack - .08, tBack + .12) * gone, g2 = seg(t, tPort - .05, tPort + .14) * gone, beat = .92 + .08 * Math.cos((t - tRoof) * 9), lag1 = [1, 2, 3, 4, 5];
      const pips = ROW.map((R, i) => {
        const I = idle(S, t, i), o = { ...I, turn: R.turn, x: R.x, y: R.y, armL: .12, armR: .12, eyes: blink(S, t, i) ? 'shut' : 'open' }, home = 1 - seg(t, OUT - .05 + .01 * i, to - .01);
        if (i < 4) { // look up at the cloud, then warm both hands in the heat that comes down
          const a = from + .1 + lag(lag1, i, .05), up = seg(t, a, a + .18, back), w = tBack + .06 + lag([2, 3, 1, 4], i, .07), warm = seg(t, w, w + .16, back) * home, look = pulse(t, tPort + .04 * i, tPort + .16 + .04 * i, tRoof + .2, OUT + .08);
          o.up = up * home * (1 - .35 * look); o.turn = lerp(R.turn, .25 * Math.sign(R.turn), up * home); o.turn = lerp(o.turn, faceTo(R.x, 2.2), .8 * look); o.armL += .6 * warm + .035 * warm * Math.sin(t * 15 + i); o.armR += .6 * warm - .035 * warm * Math.sin(t * 15 + i); o.squash += land(t, w + .05, .1); if (warm > .5) o.eyes = 'happy'; else if (up > .5 && t < w) o.eyes = 'wide';
        } else { // P5 presents its roof, then bows
          const d = tDoes - .05, a = tPort - .1, h = hop(t, d, d + .2, .25), p = pulse(t, a, a + .14, tRoof + .06, tRoof + .2, back), bow = pulse(t, tRoof + .07, tRoof + .2, tRoof + .26, OUT + .08), watch = pulse(t, from + .2, from + .38, d - .05, d + .1);
          o.turn = lerp(lerp(R.turn, faceTo(R.x, -2.7), watch), 0, seg(t, d, d + .15) * home); o.y += h.y; o.squash += h.squash; o.armR += .76 * p; o.armL += .3 * p; o.up = .6 * watch + .8 * p; o.pitch = .42 * bow; o.armL += .2 * bow; o.armR += .2 * bow; if (p > .5 || bow > .3) o.eyes = 'happy'; }
        return o;
      });
      const R = RIBBONS_CLOUD, set = (s, up, bk) => ({ ...s, n: 4 * up, slots: 4, k: gone, back: bk, backK: gone });
      st.draw(t, { open: { frost: 0, dust: 0, chill: 0 }, pips, dial: { glass: 36, showGlass: 1 }, roofGlow: g2 * beat, sky: { stars: lerp(.8, .5, seg(t, from, from + .35)), cloud: { ...CLOUD_ON, x, k: seg(t, from, from + .12, linear) }, underGlow: g1 * beat },
        air: { open: set(R.open, seg(t, tSend - .06, tSend + .26, sine), seg(t, tBack - .02, tBack + .28, sine)), port: set(R.port, seg(t, tDoes - .03, tDoes + .22, sine), seg(t, tPort + .06, tPort + .3, sine)) } });
      note.show(t, from + .2, OUT - .02);
    },
    camera(t, cam) { setCam(cam, mixCam(CAM_OPEN, CAM_HOME, seg(t, from, from + .4))); },
  };
}

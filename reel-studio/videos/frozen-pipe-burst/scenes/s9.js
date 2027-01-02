// s9: the same two pointing moves as the opening, ice left and trouble right; the last frame is frame 0 of s1.
import { setup, over, HOME, ROW_HOME, add, lag, edge, idle, blink, glitter, reachL, reachR, reachLow } from './s1.js';
export default async function (S) {
  const { cue, from, to, duration, seg, keys, pulse, ease, wobble, drift } = S, { back, sine } = ease, st = await setup(S), gl = glitter(S);
  const tIce = cue('l15', 'Ice'), tTr = cue('l15', 'Trouble'), tOth = cue('l15', 'other.');
  const LEFT = [-.35, -.22, -.25, -.28, -.9], RIGHT = [.6, .6, .65, 1, -.7], rel = Math.min(tOth + .25, to - .45);
  return {
    update(t) {
      const pips = ROW_HOME.map((H, i) => {
        const a = Math.max(from, tIce - .05) + lag([3, 2, 4, 5, 1], i, .05), b = tTr - .14 + lag([4, 3, 2, 1, 5], i, .05), c = rel + i * .03, e = Math.min(c + .32, to - .06);
        const kL = pulse(t, a, a + .16, b, b + .14, back), kR = pulse(t, b + .02, b + .19, c, e - .04, back);
        let p = { ...H, turn: keys(t, [[a, H.turn], [a + .17, LEFT[i], back], [b, LEFT[i]], [b + .18, RIGHT[i], back], [c, RIGHT[i]], [e, H.turn, sine]]) };
        if (i === 2) p.armL = .12 + (H.armL - .12) * (1 - pulse(t, b, b + .12, c, e));
        p = add(p, idle(t, i, from, to), { sway: (.5 * wobble(t, a + .1, 4, 7) + .7 * wobble(t, b + .1, 4, 6)) * edge(t, from, to, .12), squash: .12 * pulse(t, b - .06, b + .02, b + .03, b + .16) - .07 * pulse(t, b + .08, b + .2, c - .1, c + .1) });
        p.L = i === 4 ? reachL(Math.max(kL, kR), t > b ? -.4 : -.15) : reachLow(-1, i ? kL : 0); p.R = i === 3 ? reachR(kR, -.3) : reachLow(1, i < 4 ? kR : 0);
        p.lean += .1 * kL * (i > 0 && i < 4);
        p.eyes = t > a + .05 && t < b ? 'open' : t > b && t < b + .45 ? 'wide' : t > e - .1 || t < a + .05 ? H.eyes : 'open';
        if (blink(t, i, from, to) && p.eyes === 'open') p.eyes = 'shut'; return p;
      });
      st.draw(t, { ...over(HOME, { fill: { drip: seg(t, tTr + .02, tTr + .52, ease.linear) }, stage: { snow: edge(t, from, to, .25) } }), pips });
      gl.show(t, Math.max(from, tIce - .02));
    },
    camera(t, cam) {
      const [z, x, y] = keys(t, [[from, [1, 0, 0]], [tTr - .1, [1.03, -.3, -.1], sine], [tTr + .15, [1.05, .4, -.1]], [rel, [1.06, .42, -.1], sine], [to - .05, [1, 0, 0], sine]]);
      cam.zoom = z; cam.tx = x; cam.ty = y; cam.roll = .004 * (drift(0, 5, .22) - drift(t, 5, .22)) * seg(t, from, to - .04, sine);   // the engine's slow roll ends where frame 0 starts
    },
  };
}

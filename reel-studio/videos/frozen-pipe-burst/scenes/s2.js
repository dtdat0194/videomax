// s2: the detective suspects the frost; time runs back, the copper opens, and ice grows from the wall until it plugs the pipe.
import { setup, over, HOME, CUT_PLUG, ROW, add, mix, lag, edge, idle, blink, hop, run, nope, tag, illus } from './s1.js';
export default async function (S) {
  const { cue, from, to, seg, keys, pulse, ease, wobble } = S, { back, out, sine } = ease, st = await setup(S);
  const tIce = cue('l3', 'ice.'), tDir = cue('l3', 'directly.'), t4 = cue('l4', 0), tIce4 = cue('l4', 'ice'), tIce4e = tIce4 + .25, tGrow = cue('l4', 'grows'), tPlug = cue('l4', 'plugs');
  const early = tag(S, 'Earlier that night', 2.62, -3.6, 2.2), ill = illus(S);
  // room for the detective: shoulder to shoulder, every second one a step back
  const CROWD = [[-3.85, -.25], [-2.95, -.5], [-2, -.3], [-1.02, .05]].map(([x, z], i) => ({ ...ROW[i], x, z, turn: i < 3 ? .35 : -.45 }));
  const m0 = from + .01, m1 = tIce - .03, r0 = t4 - .04, r1 = t4 + .36, c0 = r1 + .02, c1 = tIce4e, CAP = tPlug;
  return {
    update(t) {
      const closed = t < c0 - .01, rw = seg(t, r0, r1, sine);
      const pips = ROW.map((R, i) => {
        let p = { ...R };
        if (i < 4) { const d = [0, .02, .04, .05][i]; if (t < r0) p = run(t, m0 + d, m1 - (3 - i) * .03, R, CROWD[i], [3, 4, 4, 4][i]); else p = run(t, r0 + i * .02, r1 - .03 + i * .01, CROWD[i], R, 3); }
        else p.turn = keys(t, [[from, 0], [from + .2, -.65, back], [r0, -.65], [r0 + .2, 0]]);
        if (i < 3) p = add(p, nope(t, tIce - .05 + i * .06, tDir - .08 + i * .06, 2));
        if (i === 4) p = add(p, nope(t, tIce + .05, tDir, 2));
        // look down into the pipe while the ice creeps in, jump when it closes
        const g = tGrow - .1 + lag([2, 1, 3, 4, 5], i, .07), j = tPlug - .02 + [0, .04, .1, .13, .18][i], look = pulse(t, g, g + .2, j - .02, j + .1, back), T = [.1, -.1, -.45, -.6, -.8][i];
        p.pitch = .3 * look; p.turn += T * look + T * .7 * pulse(t, j, j + .15, to - .4, to - .1); p.squash += -.05 * look;
        if (t > j - .1) { const q = hop(t, j, j + .24, p, p, i < 2 ? .32 : .1); q.squash *= edge(t, from, to, .1); q.sway *= edge(t, from, to, .1); p = q; }
        p = add(p, idle(t, i, from, to)); p.eyes = t > j && t < j + .4 ? 'wide' : look > .5 ? 'open' : blink(t, i, from, to) ? 'shut' : 'open';
        if (i === 3) { const w = pulse(t, m1 - .05, m1 + .09, r0 - .06, r0 + .06), nar = pulse(t, tDir - .08, tDir + .08, r0 - .06, r0 + .04); p.L = { p: [-1.05, .42, .7], k: w }; p.lean += .16 * w + .07 * nar; p.pitch += .1 * w; if (t > tDir - .02 && t < r0) p.eyes = 'effort'; p.rot += .03 * Math.sin((t - tDir) * 11) * nar; }
        return p;
      });
      const grow = keys(t, [[c0, 0], [tIce4, .12, ease.linear], [tGrow, .22, ease.linear], [tPlug - .13, .74, sine], [tPlug, 1, ease.in]]), e = edge(t, from, to, .25), bump = wobble(t, tPlug, 9, 11) * edge(t, from, to, .1);
      const o = closed
        ? over(HOME, { pipe: { heal: rw, split: 1 - seg(t, r0 + .1, r1 - .06), frost: 1 - .75 * seg(t, r0 + .1, r1) }, fill: t < r1 - .03 ? {} : { grow: 0, tip: -1.8, chips: 0 }, gauge: { needle: .04 + .06 * seg(t, r0, r1, back) }, stage: { pool: 1 - seg(t, r0, r1 - .08), snow: e } })
        : over(CUT_PLUG, { pipe: { cut: seg(t, c0, c1, sine), frost: keys(t, [[c0, .25], [tGrow, .28], [tPlug, .7, sine]]) }, fill: { grow, flash: pulse(t, tPlug - .03, tPlug + .03, tPlug + .1, tPlug + .4) }, gauge: { needle: .1 + .02 * bump }, stage: { snow: e } });
      const f = Math.max(0, t - CAP), cap = { k: f > .3 ? 0 : 1 - seg(f, .2, .3), x: 2.2 * f / .3, y: 5.2 * f - 9 * f * f, rot: -14 * f };
      const mk = pulse(t, m1 - .08, m1 + .06, r0 - .08, r0 + .02, back), sl = keys(t, [[m1, 0], [tDir, .0], [r0, 1, sine]]);
      st.draw(t, { ...o, pips, cap, mag: { pip: 3, hand: 'L', aim: [-2.15 - .25 * sl, -1.75 + .1 * Math.sin((t - m1) * 5), 1.45], k: mk } });
      st.LINE.position.y = .035 * bump;
      early.show(t, t4 - .02, tGrow); ill.show(t, tIce4 - .06, to);
    },
    camera(t, cam) {
      const [z, x, y] = keys(t, [[from, [1, 0, 0]], [tIce + .04, [1.15, -.75, -.3]], [tDir + .1, [1.17, -.8, -.3], sine], [t4 - .02, [1, 0, 0]], [tGrow - .05, [1, 0, 0]], [tPlug, [1.03, -.25, -.2], sine], [tPlug + .35, [1.03, -.25, -.2]], [to - .05, [1, 0, 0], sine]]);
      cam.zoom = z; cam.tx = x; cam.ty = y; cam.y = .03 * wobble(t, tPlug, 8, 10) * edge(t, from, to, .1);
    },
  };
}

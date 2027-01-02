/** s4: the ice keeps coming and takes the water's room. Then why: the same water, frozen in a tray, is about 9 % longer. */
import { setup, over, CUT_TRAPPED, ROW, SWIM, add, lag, edge, focus, tag, illus } from './s1.js';
import { dive, pin, alive, drops } from './s3.js';
export default async function (S) {
  const { root, cue, from, to, seg, pulse, keys, ease, wobble } = S, st = await setup(S), splash = drops(S, 12, 9), tray = await S.prop('sample'); tray.position.set(-.9, -5, 1.7); root.add(tray);
  const ice = cue('l7', 'ice'), grow = cue('l7', 'growing.'), it = cue('l7', 'It'), abt = cue('l7', 'about'), nine = cue('l7', 'nine'), room = cue('l7', 'room.');
  const slide = it - .2, out = room + .2, a3 = grow - .06, b3 = a3 + .36, tSame = tag(S, 'same water', -2.9, -4.6), tMore = tag(S, 'about 9% more', .9, -4.6), note = illus(S);
  return {
    update(t) {
      const inn = edge(t, from, to), q = keys(t, [[ice - .05, 0], [grow, .55, ease.sine], [grow + .2, 1, ease.out]]), creak = pulse(t, ice, ice + .1, grow + .1, grow + .35);
      const o = over(CUT_TRAPPED, { fill: { tip: -1.8 + .7 * q + .012 * creak * Math.sin(t * 47), flash: .35 * creak }, gauge: { needle: .15 + .15 * q + .02 * wobble(t, grow + .1, 5, 7) } });
      const pips = ROW.map((p, i) => {
        const d = lag([1, 2, 3, 4, 5], i, .06), down = pulse(t, nine - .1 + d, nine + .08 + d, to - .26, to - .04), early = pulse(t, slide + .05 + d, slide + .2 + d, nine, nine + .1), near = pulse(t, ice - .02 + d * .7, ice + .14 + d * .7, slide, slide + .15);
        const aim = [.55, .25, -.05, -.35, -.75][i], look = { turn: aim * (down + early * .8) + [.5, .4, 0, -.6, -.6][i] * near, pitch: .42 * down + .2 * early + (i < 4 ? .2 : 0) * near };
        if (i === 2) { // flees from the ice, pops out, a drop on its head
          const flee = seg(t, ice - .02, a3, ease.sine), home = { ...SWIM, x: SWIM.x + .42 * flee }, k = seg(t, a3, b3, ease.linear), float = 1 - seg(t, a3 - .12, a3), paddle = pulse(t, ice, ice + .08, a3 - .12, a3);
          let r = k > 0 ? dive(S, 1 - k, ROW[2], home) : add(home, { turn: -.9 * pulse(t, from + .04, from + .16, ice, ice + .1) + .75 * paddle, lean: -.12 * paddle, y: inn * float * .05 * Math.sin((t - from) * 9) + .05 * paddle * Math.sin(t * 34), armL: .3 * paddle * (1 + Math.sin(t * 34)), armR: .3 * paddle * (1 - Math.sin(t * 34)), rot: inn * float * .06 * Math.sin(t * 6) });
          r.eyes = t < from + .06 ? 'open' : t < b3 - .05 ? 'wide' : 'open'; if (k === 0) return r; const post = t > b3 ? Math.exp(-(t - b3) * 14) : 0; r = add(r, { squash: .25 * post * Math.min(1, (t - b3) / .03), sway: .5 * post * Math.sin((t - b3) * 30) }, k < 1 ? null : look); if (t > b3 && t < b3 + .22) r.eyes = 'shut'; if (down > .5) r.eyes = 'wide'; return alive(S, t, i, r, seg(t, b3, b3 + .25));
        }
        const r = add(p, look, { y: .12 * pulse(t, grow + d, grow + .07 + d, grow + .08 + d, grow + .18 + d) + .1 * pulse(t, nine + .12 + d, nine + .19 + d, nine + .2 + d, nine + .3 + d), armL: .2 * down, armR: .2 * down }); if (near > .5 || down > .5) r.eyes = 'wide'; return alive(S, t, i, r);
      });
      st.draw(t, { ...o, pips, ring: { k: 1 - seg(t, b3 - .1, b3 + .04, ease.in) } });
      splash(t, t < b3 - .02 ? a3 + .1 : b3, t < b3 - .02 ? [-.35, -1.15, .9] : [-1.1, .1, -.2]);
      tray.set({ slide: seg(t, slide, slide + .3, ease.out) * (1 - seg(t, out, out + .2, ease.in)), ice: keys(t, [[abt - .03, 0], [nine - .04, .5, ease.linear], [nine + .17, 1, ease.out]]), glow: .55 * pulse(t, nine, nine + .15, nine + .3, nine + .6) + pulse(t, room - .05, room + .05, room + .1, out) });
      tSame.show(t, slide + .2, nine - .05); tMore.show(t, nine, out + .02); note.show(t, from, to);
    },
    camera(t, cam) { focus(cam, 1 + .1 * seg(t, slide + .05, it + .3) * (1 - seg(t, out - .05, to - .03)), -.9, -2.9); pin(note, cam); },
  };
}

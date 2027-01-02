/** s5: the water does not give way, so the pressure climbs: arrows, needle, trembling copper, and at last a swelling where the pipe will split. */
import { setup, over, CUT_TIGHT, ROW, ROW_BACK, add, mix, lag, run, shiver, focus, tag, illus } from './s1.js';
import { pin, alive } from './s3.js';
export default async function (S) {
  const { cue, from, to, seg, pulse, keys, ease, wobble } = S, st = await setup(S);
  const sq = cue('l8', 'squeezes,'), pr = cue('l8', 'pressure'), cl = cue('l8', 'climbs.'), th = cue('l9', 'thousands'), lb = cue('l9', 'pounds'), sqr = cue('l9', 'square'), inch = cue('l9', 'inch.');
  const tPsi = tag(S, 'thousands\nof psi', 1.75, -3.8, 2.2, { size: 42 }), note = illus(S), calm = to - .05;
  const stamps = [[2, from + .2], [3, from + .42], [2, from + .64], [3, sq - .04]];   // landing times
  return {
    update(t) {
      const hum = pulse(t, pr, cl, calm - .2, calm), shake = (.3 + .25 * seg(t, th - .05, th + .05) + .45 * seg(t, inch - .1, inch + .05)) * hum, trem = pulse(t, inch - .05, inch + .05, calm - .18, calm) * Math.sin(t * 62);
      const o = over(CUT_TIGHT, {
        pipe: { frost: .7 + .3 * seg(t, th, th + .5), bulge: seg(t, lb, lb + .7, ease.sine) + .07 * trem, shake },
        fill: { tip: keys(t, [[sq - .06, -1.1], [sq + .04, -1.03, ease.out], [sq + .12, -1.13, ease.sine], [sq + .22, -1.09, ease.sine], [sq + .3, -1.1, ease.sine]]), push: keys(t, [[sq - .02, 0], [sq + .14, .34, ease.back], [pr - .06, .32], [pr + .1, .58, ease.back], [cl + .1, .68, ease.sine], [th - .05, .72], [th + .1, 1, ease.back]]), flash: .5 * pulse(t, sq - .02, sq + .04, sq + .08, sq + .25) },
        gauge: { needle: keys(t, [[sq - .02, .3], [sq + .14, .42, ease.out], [pr - .05, .4], [cl, .7, ease.sine], [th - .07, .72], [th + .06, .985, ease.in], [th + .16, .93, ease.sine], [th + .26, .95, ease.sine]]), hot: seg(t, th, th + .1), shake: hum * (.25 + .75 * seg(t, th, th + .1)) } });
      const pips = ROW.map((p, i) => {
        const d = lag([3, 4, 2, 5, 1], i, .07), g = lag([4, 3, 2, 1, 5], i, .06), a = sqr - .08 + g, b = a + .36, hold = pulse(t, cl - .04 + d, cl + .1 + d, a - .1, a), look = pulse(t, lb + .06 + g, lb + .2 + g, a - .12, a);
        if (t >= a) { const r = add(run(t, a, b, p, ROW_BACK[i]), { lean: (i < 4 ? .12 : -.12) * pulse(t, b - .05, b + .06, calm - .25, calm), y: .03 * Math.abs(trem) }); r.eyes = 'wide'; return alive(S, t, i, r, .7); }
        let q = { ...p }; const peer = pulse(t, from + .03 + d, from + .2 + d, pr, pr + .12);
        if (i === 2 || i === 3) for (const [w, hit] of stamps) if (w === i) { const u = pulse(t, hit - .2, hit - .07, hit - .065, hit, ease.sine), post = t > hit ? Math.exp(-(t - hit) * 16) * Math.min(1, (t - hit) / .02) : 0; q = add(q, { y: .26 * u, squash: -.1 * u + .22 * post, armL: .28 * u, armR: .28 * u, sway: .3 * post * Math.sin((t - hit) * 32), x: 0 }); if (t > hit - .08 && t < hit + .12) q.eyes = 'effort'; }
        q = add(q, { pitch: .25 * peer + .22 * look, turn: [.5, .4, .1, -.1, -.6][i] * peer + [.7, .7, .7, .55, -.7][i] * look, armL: .34 * hold, armR: .34 * hold, squash: .05 * hold }, hold > 0 ? shiver(t + i, hold * (.5 + .5 * seg(t, th, th + .1))) : null, { y: .1 * pulse(t, th + d * .5, th + .05 + d * .5, th + .06 + d * .5, th + .15 + d * .5) });
        if (hold > .4) q.eyes = look > .5 || (t > th && t < th + .3) ? 'wide' : 'effort'; else if (t > sq && t < sq + .35 && q.eyes === 'open') q.eyes = 'wide';
        return alive(S, t, i, q);
      });
      st.draw(t, { ...o, pips }); tPsi.show(t, th - .02, to - .01); note.show(t, from, to);
    },
    camera(t, cam) { const near = seg(t, lb - .08, lb + .32) * (1 - seg(t, inch + .1, calm)), mid = .06 * seg(t, pr - .05, cl + .1) * (1 - seg(t, inch, calm));
      focus(cam, 1 + mid, .3, -2.6); cam.zoom = S.lerp(cam.zoom, 1.7, near); cam.tx = S.lerp(cam.tx, 1.2, near); cam.ty = S.lerp(cam.ty, -1.95, near); cam.x = .035 * wobble(t, th, 10, 11) * (1 - seg(t, lb, lb + .1)); cam.y = .03 * stamps.reduce((s, [, h]) => s - wobble(t, h, 9, 16), 0) * (1 - seg(t, pr - .2, pr)); pin(note, cam); pin(tPsi, cam, 1.75, -3.8, 2.2); },
  };
}

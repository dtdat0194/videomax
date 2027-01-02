/** s6: the lens over the border between mirror and grey. Same five rays on both halves: side by side on the left, everywhere on the right. */
import { BENCH_Y, EDGE, NOTE, CAM, SLIDE, NOTE_LOW, camMix, onScreen, pairShape, lay, floor } from './s5.js';
export default async function (S) {
  const { root, kit, cue, from, to, seg, pulse, keys, ease, drift, lerp, wobble, clamp } = S, lin = x => x;
  const A = await S.prop('foil'), B = await S.prop('foil'), bench = await S.prop('bench'), lens = await S.prop('lens'), pip = kit.mascot(), note = kit.label(NOTE, { size: 46, bg: S.P.ink, pad: 18, radius: 34 });
  root.add(bench, A, B, lens, pip, note); bench.position.y = BENCH_Y; note.renderOrder = 22; const melt = floor(S);
  const ky = cue('l10', 'kỹ'), nhe = cue('l10', 'nhé'), anh = cue('l10', 'Ánh'), vao = cue('l10', 'vào'), mat = cue('l10', 'mặt'), mo = cue('l10', 'mờ'), ban = cue('l10', 'bắn'), tung = cue('l10', 'tứ_tung');
  const slide = t => seg(t, anh - .1, ban, ease.sine), camAt = t => camMix(CAM.OUT, CAM.END, slide(t));
  return {
    update(t) {
      const C = camAt(t), go = SLIDE * slide(t), px = .3 * seg(t, from, to, lin), e = pulse(t, from, from + .2, to - .2, to - .03);
      bench.set({ steel: 1, rise: 1, gap: .5, run: px + 30.9, flash: 0, contact: 0, heat: 0, tagL: 0, tagR: 0, shake: 0, endDim: 0 });
      const both = { w: 12, h: 3, ...pairShape(px), fold: 0, raw: 0, done: -px, hills: 1, glowF: 0, glowB: 0, sweep: 0, pipX: null, pipY: null, dashW: .03, ghostA: 1 };
      A.set({ ...both, ghostFrom: EDGE + go - px }); B.set({ ...both, ghostFrom: null }); lay(A, B, px);
      melt(C, 1); onScreen(note, C, 0, lerp(-5.35, NOTE_LOW, seg(t, from + .05, from + .3)), 2.6);
      // lens: stops with a small overshoot, then floats in the hand
      const sx = keys(t, [[from, 9.5], [from + .28, -.18, ease.out], [from + .42, 0, ease.sine]]), rz = .052 * pulse(t, nhe - .06, nhe + .1, nhe + .12, anh + .05) - .06 * wobble(t, from + .28, 4, 8) + e * .008 * drift(t, 4, .6) + .018 * wobble(t, tung + .05, 6, 7);
      onScreen(lens, C, sx, -1.9 + e * .05 * drift(t, 2, .6), 2.4, 1, rz);
      lens.set({ view: 'faces', hair: 0, bars: 0, rock: 0, focus: keys(t, [[from, .2], [ky - .08, .2], [ky + .12, 1]]), labels: seg(t, ky - .05, ky + .15), inS: seg(t, anh - .2, anh + .1, ease.in), outS: seg(t, anh + .12, vao, ease.out), inD: seg(t, mat - .08, mo, ease.in),
        outD: keys(t, [[ban - .08, 0], [ban + .1, .4, ease.out], [tung - .08, .42, lin], [tung + .1, 1.08, ease.out], [tung + .24, 1, ease.sine]]), pulse: pulse(t, tung + .25, tung + .38, tung + .42, to - .03) + .5 * pulse(t, anh + .06, anh + .12, anh + .14, anh + .3) + .5 * pulse(t, mo - .04, mo + .02, mo + .04, mo + .2) });
      const hold = pulse(t, from + .2, from + .32, tung - .06, tung + .02), peer = pulse(t, nhe - .1, nhe + .1, ban, tung - .05), duck = pulse(t, tung - .04, tung + .07, tung + .26, to - .05), jolt = pulse(t, from + .14, from + .26, from + .28, from + .45);
      pip.pose({ x: 3.95 + go + .03 * jolt, y: -2.21, z: 0, s: .25, turn: lerp(-.3, -.62, hold) + .12 * duck, lean: .1 * hold + .22 * peer + .03 * e * drift(t, 3, .8) - .12 * duck, squash: .35 * duck + .06 * jolt, armL: .12 + .36 * hold + .05 * hold * Math.sin(t * 6) + .62 * duck, armR: .12 + .1 * hold + .62 * duck,
        eyes: t < ky ? 'open' : t < anh - .1 ? 'effort' : t < tung - .05 ? 'wide' : t < tung + .34 ? 'effort' : 'open', walk: null, sway: e * (.25 * wobble(t, tung, 4, 5) + .1 * Math.sin(t * 6)) });
    },
    camera(t, cam) { Object.assign(cam, camAt(t)); },
  };
}

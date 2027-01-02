/** s7: the pair parts, each sheet shows one mirror and one grey face, and each wraps a potato a different way round. Both are right. */
import { BENCH_Y, PASS, OFF, EDGE, NOTE, CAM, SLIDE, NOTE_LOW, camMix, onScreen, pairShape, floor } from './s5.js';
export default async function (S) {
  const { root, kit, cue, from, to, seg, pulse, keys, ease, drift, lerp, wobble } = S, lin = x => x, PI = Math.PI;
  const F = [await S.prop('foil'), await S.prop('foil')], bench = await S.prop('bench'), lens = await S.prop('lens'), T = [await S.prop('potato'), await S.prop('potato')], pip = kit.mascot(), note = kit.label(NOTE, { size: 46, bg: S.P.ink, pad: 18, radius: 34 });
  root.add(bench, ...F, ...T, lens, pip, note); bench.position.y = BENCH_Y; note.renderOrder = 22; const melt = floor(S); T.forEach((p, i) => p.position.set(i ? 2.8 : -2.8, BENCH_Y, 0));
  const tach = cue('l11', 'tách'), ra = cue('l11', 'ra'), moi = cue('l11', 'mỗi'), la = cue('l11', 'lá'), bong = cue('l11', 'bóng'), mo = cue('l11', 'mờ');
  const vay = cue('l12', 'vậy'), quay = cue('l12', 'quay'), nao = cue('l12', 'nào'), bac = cue('l12', 'bạc'), mat2 = cue('l12', 'mặt#2'), nao2 = cue('l12', 'nào#2'), duoc = cue('l12', 'được');
  const camAt = t => t < fly0 ? camMix(CAM.END, OPEN, seg(t, from, from + .36)) : camMix(OPEN, CAM.ZERO, seg(t, fly0, fly1)), arc = k => 4 * k * (1 - k), HOP = .3, swap = bac - .06, fly0 = moi - .12, fly1 = la + .22, land = la + .12;
  const W = 3.6, SX = 2.8, OPEN = { zoom: 1.5, tx: 2.2, ty: -2, rx: .24 };

  return {
    update(t) {
      const C = camAt(t), e = 1 - seg(t, to - .2, to - .03);
      bench.set({ steel: 1 - seg(t, vay - .1, vay + .42, ease.sine), rise: 1 - seg(t, moi - .12, moi + .24, ease.in), gap: .5, run: 31.2 + 3 * (t - from), flash: 0, contact: 0, heat: 0, tagL: seg(t, vay + .1, vay + .3), tagR: seg(t, vay + .25, vay + .45), shake: 0, endDim: 0 });
      lens.visible = t < from + .24; onScreen(lens, C, lerp(0, 9.5, seg(t, from, from + .2, ease.in)), -1.9, 2.4);
      lens.set({ view: 'faces', hair: 0, bars: 0, rock: 0, focus: 1, labels: 1, inS: 1, outS: 1, inD: 1, outD: 1, pulse: 0 });
      melt(C, 1 - seg(t, from, from + .3)); onScreen(note, C, 0, NOTE_LOW, 2.6); note.material.opacity = 1 - seg(t, from, from + .14); note.visible = t < from + .14;

      // sheets: w and centre change while the tail runs out of the gap, the shape goes from PAIR to a thin flat sheet
      const cut = seg(t, tach - .08, ra - .04, ease.sine), w = lerp(12, W, cut), px = lerp(.3, SX, cut), thin = seg(t, tach, ra), open = ease.out(seg(t, tach - .1, ra - .05, lin)), gape = .6 * ease.back(seg(t, tach + .12, ra + .06, lin)) + .04 * Math.sin((t - ra) * 7) * seg(t, ra, ra + .1) * (1 - seg(t, fly0 - .1, fly0)), fly = seg(t, fly0, fly1), flat = seg(t, fly0, fly1 - .05), P0 = pairShape(px), pair = thin < 1;
      const bend = x => { const d = Math.max(0, px + x - .6), v = .35 * d * d; return 1.1 * (1 - Math.exp(-v / 1.1)); };
      const fold = 1.2 * keys(t, [[bong - .16, 0], [bong + .1, 1, ease.back], [mo - .32, 1], [mo - .18, 0]]), sweep = t > bong - .12 && t < bong + .5 ? seg(t, bong - .12, bong + .5, ease.sine) : 0;
      F.forEach((f, i) => {
        const s = i ? -1 : 1, X = i ? 2.8 : -2.8, flip = PI * seg(t, mo - .24, mo + .06, ease.inOut) + (i ? 0 : PI * seg(t, quay - .1, quay + .22, ease.inOut)), turning = Math.sin(flip), air = seg(t, fly1 - .1, fly1 + .15) * (1 - seg(t, swap - .15, swap - .01));
        // in front of the falling potato, back in place for the swap
        const room = .55 * pulse(t, quay + .1, quay + .35, swap - .2, swap - .01), back = seg(t, from, from + .16, ease.sine);
        f.visible = t < swap;
        f.set({ w, h: 3, thick: pair ? x => lerp(P0.thick(x), .04, thin) : .04, lift: flat < 1 ? x => lerp(P0.lift(x), 0, thin) + bend(x) * open * (1 - flat) : null, fold, raw: 0, done: pair ? -px : null, hills: 1 - thin, glowF: 0, glowB: 0, sweep, pipX: null, pipY: null, ghostFrom: i || back >= 1 ? null : lerp(EDGE + SLIDE - .3, 6, back), dashW: .03, ghostA: 1 });
        f.position.set(lerp(px + (i ? 0 : 1.1 * gape), X, fly), lerp(PASS + s * OFF + (i ? 0 : 1.1 * gape), -.95, fly) + s * .35 * arc(fly) * (i ? .4 : 1) + .05 * drift(t, i + 2, .7) * air, .64 * fly + (i ? 1.4 : 2.6) * arc(fly) + room);
        f.rotation.set(-s * (PI / 2 + gape * (i ? 1 : 1.75)) * (1 - fly), flip + .05 * drift(t, i + 5, .6) * air, (.05 * wobble(t, fly1 - .05, 3, 6) * s + .03 * turning) * (1 - seg(t, swap - .15, swap)));
      });
      // potatoes: both do exactly the same, only the face inside differs
      const hit = nao, drop = 2.5 * (1 - seg(t, hit - .24, hit, k => k * k)), wrap = t < swap ? null : seg(t, swap, mat2 - .04, ease.sine), sq = h => Math.exp(-(t - h) * 9) * Math.cos((t - h) * 22) * (t >= h);
      T.forEach((p, i) => {
        const h0 = (i ? nao2 : mat2) - .04, h1 = h0 + HOP, hop = t > h0 && t < h1 ? .35 * arc((t - h0) / HOP) : 0;
        p.set({ inside: i ? 'dull' : 'shiny', frame: seg(t, vay - .04, vay + .44, ease.sine), solid: seg(t, duoc - .05, duoc + .16, lin), body: t < hit - .24 ? 0 : 1, drop: drop + hop, wrap, squash: (sq(hit) + .8 * sq(h1)) * e, hot: 0, thermo: 0, level: 0, pulse: 0, phase: 0 });
      });

      // Pip: off the sheet, over the sinking rolls, down between the two sheets
      const j0 = fly0, k = seg(t, j0, land, lin), hopE = from + .42, h = seg(t, from + .05, hopE, lin), big = lerp(.25, .5, h), down = pulse(t, land - .02, land + .04, land + .06, land + .26), cheer = seg(t, duoc - .12, duoc + .06, ease.back), ready = pulse(t, duoc - .3, duoc - .16, duoc - .12, duoc), jump = t > duoc - .1 && t < duoc + .2 ? .45 * arc((t - duoc + .1) / .3) : 0;
      const point = pulse(t, bong - .16, bong, mo - .14, mo), ask = pulse(t, vay, vay + .15, nao + .1, nao + .3), look = i => pulse(t, (i ? nao2 : mat2) - .1, (i ? nao2 : mat2) + .04, (i ? nao2 : mat2) + .18, (i ? nao2 : mat2) + .3), air = pulse(t, j0, j0 + .1, land - .1, land), idle = seg(t, land, land + .3) * e;
      pip.pose({ x: lerp(lerp(3.95 + SLIDE, 5.02, h), 0, ease.sine(k)), y: lerp(lerp(-2.21, BENCH_Y, h * h), BENCH_Y, k) + .5 * arc(h) + 2.2 * arc(k) + jump, z: lerp(1.3 * h, .6, k) + 5.2 * arc(k), s: lerp(big, .8, ease.sine(k)), turn: lerp(lerp(-.3, -.6, h), 0, k) + .35 * pulse(t, quay - .05, quay + .1, quay + .25, nao) * Math.sin((t - quay) * 9) - .5 * look(0) + .5 * look(1), lean: idle * (.05 * drift(t, 3, .7) + .1 * ask * Math.sin((t - vay) * 8)) + .25 * air * (1 - k),
        squash: .3 * down + .16 * ready + .18 * pulse(t, duoc + .18, duoc + .22, duoc + .23, duoc + .36) - .06 * air, armL: lerp(.12 + .6 * air + .36 * point + .2 * ask + .32 * look(0) + .02 * idle * Math.sin(t * 7), .85, cheer), armR: lerp(.12 + .6 * air + .36 * point + .2 * ask + .32 * look(1) - .02 * idle * Math.sin(t * 7), .85, cheer),
        eyes: t < land - .05 ? (t > from + .1 ? 'wide' : 'open') : t < land + .1 ? 'effort' : t < bong - .1 ? 'open' : t < mo - .1 ? 'happy' : t < duoc - .1 ? 'open' : 'happy', walk: null, sway: e * (.35 * wobble(t, land, 4, 5) + .3 * wobble(t, duoc + .2, 5, 7) - .3 * air) });
    },
    camera(t, cam) { Object.assign(cam, camAt(t)); },
  };
}

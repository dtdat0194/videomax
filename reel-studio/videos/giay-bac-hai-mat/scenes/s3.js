/** s3: under the lens the finished foil is a thin line next to a hair. Then one thin sheet goes through the rolls alone, and tears. */
import { pipRig, FOIL } from './s1.js';
import { onScreen, CAM, NOTE } from './s5.js';
import { PASS, MILL, tag, SIDE, RUN, TORN, path, squeeze, flatUp } from './s4.js';
export default async function (S) {
  const { root, kit, cue, from, to, seg, pulse, keys, ease, drift, wobble, clamp } = S, lin = x => x;
  const bench = await S.prop('bench'), old = await S.prop('foil'), foil = await S.prop('foil'), lens = await S.prop('lens'), pip = kit.mascot(), rig = pipRig(S, pip), note = tag(S, NOTE), same = tag(S, 'Cùng độ phóng to');
  root.add(bench, old, foil, lens, pip, note, same); bench.position.y = -4.4;
  const hon = cue('l5', 'hơn'), toc = cue('l5', 'sợi_tóc'), may = cue('l5', 'mấy'), lan = cue('l5', 'lần'), six = cue('l6', 0), mot = cue('l6', 'một'), mot2 = cue('l6', 'một#2'), de = cue('l6', 'dễ'), rach = cue('l6', 'rách');
  const HIT = rach + .05, head = path([[six + .08, -6.4, 16], [mot + .03, -3.3, 6], [mot2 - .16, -1.85, 2.5], [mot2 + .06, 0, 7], [mot2 + .22, 1.1, 6], [de, 2.5, 6], [HIT, TORN.head, 7]]), grip = mot2 + .06;
  const spin = path([[from, RUN.s3, RUN.v3], [grip, RUN.s4 - TORN.head, 7]]);
  return {
    update(t) {
      const inn = seg(t, from, from + .28, ease.back), out = seg(t, six - .05, six + .2, ease.in), on = 1 - out, hx = head(t), px = hx - TORN.w / 2, jolt = wobble(t, HIT, 10, 11);
      bench.set({ ...MILL, run: t < grip ? spin(t) : RUN.s4 - TORN.head + hx, gap: keys(t, [[from, .24], [six, .24], [six + .2, .4, ease.back], [mot2 - .12, .4], [mot2 + .06, TORN.thick, ease.in]]), contact: .6 * pulse(t, mot2, mot2 + .1, HIT - .05, HIT + .1), flash: 0, shake: .06 * jolt });
      // the strip of s2 runs out behind the lens
      const tail = -13 + 22 * seg(t, from, six - .1, k => k * k); old.visible = tail < 7; if (old.visible) { const e = 20, p = (tail + e) / 2; old.set({ ...FOIL, w: e - tail, h: 3, raw: 1, thick: x => 2 * squeeze(p + x, .24, .45), lift: x => .05 * clamp((p + x - .5) / 2.5) * Math.sin((p + x) * 2 - t * 15) }); flatUp(old, p); }
      // one thin sheet alone: it shakes more and more, a notch, then the tear runs across
      const k = keys(t, [[de - .06, 0], [de + .03, .13, ease.out], [rach - .04, .17], [HIT + .03, 1, ease.in]]), amp = keys(t, [[mot, .05], [mot2 + .2, .07], [de, .12], [rach, .15]]) * (1 - seg(t, HIT, HIT + .3, ease.out)), lip = .1 * wobble(t, HIT + .03, 5, 6) * (1 - seg(t, to - .1, to));
      foil.visible = t > six + .08; foil.set({ ...FOIL, w: TORN.w, h: 3, raw: 1, thick: x => 2 * squeeze(px + x, TORN.thick, .06), tear: k > 0 ? { k, x: TORN.x } : null, lift: x => { const X = px + x, f = X > 0 ? clamp((X - .25) / 1.4) : clamp((-X - .9) / 1.3); return f * (amp * Math.sin(X * 3.1 - t * 34) + .4 * amp * Math.sin(X * 5.3 + t * 47) + lip * (X > 0 ? 1 : .5)); } }); flatUp(foil, px);
      // lens
      const rest = pulse(t, from + .28, from + .5, six - .2, six - .05); lens.visible = on > .002; onScreen(lens, CAM.MILL, 9.5 * (1 - inn) + 9.5 * out, -1.9 + .05 * rest * Math.sin(t * 5), 2.4, 1, -.10 * (1 - inn) * 1 + .012 * rest * Math.sin(t * 3.7));
      const hair = seg(t, toc - .12, toc + .17, ease.back);
      lens.set({ view: 'hair', hair, bars: .4 * seg(t, hon, hon + .12, ease.back) + .6 * seg(t, may - .1, may + .1, ease.back), focus: keys(t, [[from, .2], [hon - .06, .2], [hon + .1, 1, ease.out]]), inS: 0, outS: 0, inD: 0, outD: 0, labels: seg(t, toc - .06, toc + .08), rock: .2 * wobble(t, lan, 2.6, 5) + .012 * Math.sin(t * 9) * rest, pulse: 0 });
      onScreen(note, CAM.MILL, 0, -5.35, 2.6); const nk = Math.max(1 - seg(t, from, from + .13), seg(t, six + .08, six + .2)); note.material.opacity = nk; note.visible = nk > .01;
      const sk = ease.back(seg(t, from + .15, from + .32, lin)) * (1 - seg(t, six - .05, six + .06, ease.in)); same.visible = sk > .01; onScreen(same, CAM.MILL, 0, -5.35, 2.6, Math.max(.01, sk));
      // Pip pushes the lens in, looks up at the hair, winces at the tear
      const push = pulse(t, from + .02, from + .12, from + .24, hon + .2), awe = pulse(t, toc + .05, toc + .2, six - .12, six + .02), send = pulse(t, six - .12, six - .02, six + .1, six + .25), worry = pulse(t, mot, mot2, HIT - .02, HIT), ouch = seg(t, HIT - .03, HIT + .06), shiver = ouch * Math.sin(t * 46) * (1 - seg(t, HIT, HIT + .35));
      const rim = lens.position.x + 3.1;
      rig.pose({ ...SIDE, x: SIDE.x - .12 * push - .15 * ouch * (1 - seg(t, to - .25, to)) + .03 * shiver, turn: SIDE.turn - .2 * awe, lean: .2 * push - .16 * awe - .22 * send + .1 * worry - .12 * ouch * (1 - seg(t, to - .2, to)) + .05 * drift(t, 3, .8), squash: .2 * ouch + .06 * worry + .12 * wobble(t, toc + .12, 4, 8) - .05 * awe + .16 * wobble(t, HIT, 4, 9) + .012 * Math.sin(t * 8),
        armL: .12 + .8 * (1 - seg(t, from, from + .1)) + .68 * awe + .05 * awe * Math.sin(t * 13) + .5 * send + .2 * worry + .1 * ouch, armR: .12 + .8 * (1 - seg(t, from, from + .1)) + .68 * awe - .05 * awe * Math.sin(t * 13) + .2 * worry + .1 * ouch,
        eyes: t < hon ? 'effort' : t < toc + .05 ? 'open' : t < six - .05 ? 'wide' : t < mot ? 'open' : t < HIT - .03 ? 'wide' : 'effort', sway: .35 * wobble(t, toc + .12, 3, 5) + .4 * wobble(t, HIT, 4, 6) + .07 * Math.sin(t * 6) },
        { L: { p: [Math.min(rim, 4.2), -3.2, 2.5], k: push } });
    },
    camera(t, cam) { Object.assign(cam, CAM.MILL); cam.x = .05 * wobble(t, rach + .05, 9, 14); cam.y = .05 * wobble(t, rach + .06, 11, 14); },
  };
}

/** s2: the kitchen table turns into a mill. The sheet swells back into the thick strip it once was, and the rolls squeeze it thin again. */
import { pipRig, FOIL, POT, HAND } from './s1.js';
import { onScreen, camMix, sweepAt, CAM, NOTE } from './s5.js';
import { PASS, MILL, tag, SIDE, RUN, path, squeeze, free } from './s4.js';
export default async function (S) {
  const { root, kit, cue, from, to, seg, pulse, keys, ease, drift, wobble, lerp, clamp } = S, lin = x => x;
  const bench = await S.prop('bench'), foil = await S.prop('foil'), pots = [await S.prop('potato'), await S.prop('potato')], pip = kit.mascot(), rig = pipRig(S, pip), note = tag(S, NOTE);
  root.add(bench, foil, ...pots, pip, note); bench.position.y = -4.4; pots.forEach((p, i) => p.position.set(i ? 2.8 : -2.8, -4.4, 0));
  const xuong = cue('l3', 'xưởng'), can = cue('l3', 'cán'), nhom = cue('l3', 'nhôm'), xem = cue('l3', 'xem'), chay = cue('l4', 'chạy'), truc = cue('l4', 'trục'), ep = cue('l4', 'ép'), mong = cue('l4', 'mỏng');
  // front end of the strip, world x. What has left the gap moves as fast as the roll surface.
  const head = path([[xem - .08, -1.75, 0], [xem + .08, -1.5, 0], [chay - .1, -1.5, 0], [chay + .1, -.25, 4], [truc + .03, 1.0, 1.7], [ep, 1.9, 1.5], [mong - .08, 2.35, 5], [mong + .14, 6, 13], [to, 8.6, RUN.v3]]), HEAD1 = 8.6;
  const spin = path([[can - .05, RUN.s3 - HEAD1 - 4.1, 0], [can + .4, RUN.s3 - HEAD1 - 3.3, 2.4], [chay + .1, RUN.s3 - HEAD1 - .25, 3.5]]), TAIL = -13, j0 = from + .05, j1 = can + .16;
  const gapAt = d => d < -.75 ? .9 : d < 0 ? lerp(.9, .5, ease.sine((d + .75) / .75)) : lerp(.5, .24, ease.sine(clamp((d - 1.9) / .4)));   // gap of the rolls when the front end is at d
  return {
    update(t) {
      const hx = head(t), gap = gapAt(hx), swell = seg(t, nhom - .1, nhom + .16, ease.back), sw = clamp(swell), lay = seg(t, can - .12, can + .24, ease.inOut), grip = seg(t, chay, chay + .12);
      const press = pulse(t, ep - .05, ep + .08, mong - .05, mong + .2);
      bench.set({ ...MILL, steel: seg(t, xuong - .05, xuong + .4, ease.sine), rise: seg(t, can - .08, can + .3, ease.back), gap, run: t < chay + .1 ? spin(t) : RUN.s3 - HEAD1 + hx, tagL: 1 - seg(t, from, from + .2), tagR: 1 - seg(t, from + .03, from + .23),
        flash: [0, .1].map(d => keys(t, [[truc - .06 + d, 0], [truc + .04 + d, 1, ease.out], [truc + .4 + d, 0, ease.sine]])), contact: .5 * grip * (1 - seg(t, mong + .1, to - .05)) + .5 * press, shake: .05 * wobble(t, ep + .06, 11, 6) });
      pots.forEach((p, i) => p.set({ ...POT, inside: i ? 'dull' : 'shiny', frame: 1 - seg(t, from + .03 * i, from + .22 + .03 * i, ease.sine) }));
      // the sheet: thrown, tipped flat beside the gap, then thick, then squeezed
      const tail = lerp(lerp(hx - 3.6, -6.2, sw), TAIL, seg(t, nhom + .05, xem, lin)), w = hx - tail, px = (hx + tail) / 2, h0 = lerp(.02, .45, swell), toss = .5 * Math.sin(Math.PI * clamp((t - from) / (can - from + .05)));
      const thick = x => { const X = px + x, out = X > 0 ? gapAt(hx - X) / 2 : squeeze(X, gap, h0); return 2 * (out + .05 * press * Math.exp(-(((X + 1.25) / .35) ** 2))); };
      const shineX = t > nhom + .2 && t < chay ? lerp(-8, 0, seg(t, nhom + .2, chay, ease.sine)) : t > mong + .1 && t < to - .02 ? lerp(-1, 8, seg(t, mong + .1, to - .02, ease.sine)) : null;   // light running along the metal
      const air = .10 * Math.sin(Math.PI * clamp((t - from) / .5)), lift = x => { const X = px + x, f = clamp((X - .5) / 2.5); return air * Math.cos(x * 1.7) + f * (.05 * seg(t, truc, truc + .3) * Math.sin(X * 2 - t * 15) + .16 * wobble(t, mong + .14, 4, 5) * Math.sin(X * 1.1)); };
      foil.set({ ...FOIL, w, h: 3, thick: hx < -1.69 ? 2 * h0 : thick, lift, raw: sw, sweep: sw < .5 ? seg(t, from + .02, can + .1, ease.sine) : shineX === null ? 0 : sweepAt(shineX, px, w) });
      foil.rotation.set(-Math.PI / 2 * lay, 0, .25 * Math.sin(Math.PI * clamp((t - from) / .45)) * (1 - lay)); const fly = seg(t, xuong - .05, can + .14, ease.inOut);
      foil.position.set(lerp(0, px, fly), lerp(-.95, PASS, lay) + toss + .05 * (1 - grip) * seg(t, can + .2, nhom + .2) * Math.sin((t - nhom) * 7), HAND.pos[2] * (1 - lay) + 1.6 * Math.sin(Math.PI * fly));
      const C = camMix(CAM.ZERO, CAM.MILL, seg(t, from, nhom + .05, ease.inOut)); onScreen(note, C, 0, -5.35, 2.6, ease.back(seg(t, nhom - .06, nhom + .14, lin))); note.visible = t > nhom - .06;
      // Pip: throws, leaps clear of the rolls, beckons, catches the thin end
      const j = clamp((t - j0) / (j1 - j0)), up = Math.sin(Math.PI * j), still = seg(t, from, from + .1), beck = pulse(t, xem - .2, xem - .05, chay, chay + .15), push = pulse(t, mong + .1, mong + .2, mong + .22, to - .02, ease.sine), held = seg(t, mong + .02, mong + .1), reach = pulse(t, ep - .05, mong - .02, mong + .3, to, ease.sine), K = HAND.pip;
      const x = lerp(K.x, SIDE.x, ease.sine(j)) + .3 * push, grab = i => [x + .5 * i - .1, PASS - .2, 1.75 + .1 * i];
      rig.pose({ x, y: -4.4 + 1.5 * up, z: lerp(K.z, SIDE.z, seg(j, 0, .5, ease.out)) + .6 * up, s: lerp(K.s, SIDE.s, j), turn: lerp(K.turn, SIDE.turn, seg(j, .2, 1)), lean: -.2 * up + .1 * beck * (1 + Math.sin(t * 18)) - .14 * push + .05 * still * drift(t, 3, .8) + .1 * pulse(t, truc - .1, truc + .1, ep - .1, ep),
        squash: .2 * pulse(t, from, j0, j0, j0 + .07) - .1 * up + .26 * wobble(t, j1, 4, 9) + .14 * wobble(t, mong + .12, 4, 8) + .1 * press * (t < mong) + .012 * still * Math.sin(t * 8),
        armL: j < 1 ? lerp(K.armL, .3, seg(j, .3, 1)) : lerp(.14, .9, reach) + beck * (.35 + .12 * Math.sin(t * 22)), armR: j < 1 ? lerp(K.armR, .3, seg(j, .3, 1)) : lerp(.14, .9, reach),
        eyes: t < can - .05 ? 'open' : t < nhom - .1 ? 'wide' : t < nhom + .35 ? 'wide' : t < ep - .05 ? 'happy' : t < mong ? 'effort' : t < mong + .22 ? 'wide' : 'happy', sway: .4 * wobble(t, j1, 3.5, 5) + .4 * wobble(t, mong + .12, 3.5, 5) + .07 * still * Math.sin(t * 6) },
        j < 1 ? { L: { p: HAND.L.p, k: 1 - seg(t, from, from + .07) }, R: { p: HAND.R.p, k: 1 - seg(t, from, from + .07) } } : { L: { p: grab(-1), k: held * reach }, R: { p: grab(1), k: held * reach } });
    },
    camera(t, cam) { Object.assign(cam, camMix(CAM.ZERO, CAM.MILL, seg(t, from, nhom + .05, ease.inOut))); },
  };
}

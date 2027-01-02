// s8: two equal potatoes bake, both thermometers stop level. Then the non-stick box: turn it round, read the line.
import { pipRig, POT, BENCH } from './s1.js';
/** last frame of s8 = first frame of s9 */
export const BOX = { x: -.7, pip: { x: 2.75, y: -4.4, z: 1.6, s: .9, turn: -.4, lean: 0, squash: 0, armL: .5, armR: .12, eyes: 'open' }, L: { p: [1.28, -3.12, .97], k: 1 } };
export default async function (S) {
  const { THREE, root, kit, P, cue, from, to, seg, keys, pulse, ease, wobble, lerp, clamp } = S, E = ease, D = Math.PI / 180;
  const bench = await S.prop('bench'), pots = [await S.prop('potato'), await S.prop('potato')], box = await S.prop('box'), pip = kit.mascot(), rig = pipRig(S, pip);
  bench.position.y = -4.4; root.add(bench, ...pots, box, pip);
  const nhu = cue('l13', 'như'), khac = cue('l13', 'chẳng_khác') + .24, gi = cue('l13', 'gì'), l14 = cue('l14', 0), dinh = cue('l14', 'chống_dính'), dung = cue('l14', 'dùng'), nao = cue('l14', 'nào'), xem = cue('l14', 'xem'), vo = cue('l14', 'vỏ_hộp');
  // level line between the two red tips
  const N = 13, X0 = 2.42, line = new THREE.Group(), dashes = [...Array(N)].map((_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(.24, .07, .03), new THREE.MeshBasicMaterial({ color: P.white })); m.position.x = -X0 + (i + .5) * 2 * X0 / N; line.add(m); return m; }); line.position.z = .3; root.add(line);
  const out0 = l14 - .1, out1 = l14 + .14, in0 = l14 + .02, hit = dinh + .03, LV = .8;
  return {
    update(t) {
      const heat = seg(t, from, from + .25, E.sine) * (1 - seg(t, out0, l14 + .15, E.sine)), th = seg(t, from + .02, from + .2, E.linear), gone = clamp((t - out0) / (out1 - out0)), go = 7 * gone ** 2 - .22 * pulse(t, out0 - .12, out0, out0, out0 + .08);
      const level = keys(t, [[from, .06], [nhu - .04, .1], [khac + .02, LV, E.sine]]) + .03 * wobble(t, khac + .02, 4, 9);   // one function for both
      pots.forEach((p, i) => { const s = i ? 1 : -1; p.visible = gone < 1; p.position.set(s * (2.8 + go), -4.4, 0); p.rotation.z = -s * .08 * gone + .012 * Math.sin((t - from) * 9) * seg(t, from, from + .2) * (1 - seg(t, khac, khac + .2));
        p.set({ ...POT, inside: i ? 'dull' : 'shiny', frame: 1, solid: 1, body: 1, wrap: 1, hot: .55 * heat, thermo: th, level, phase: t, squash: .25 * wobble(t, from + .16, 4, 8) + .35 * wobble(t, khac, 4, 8) }); });
      const ln = seg(t, khac - .03, khac + .16, E.out), lo = 1 - seg(t, out0 - .1, out0, E.in); line.visible = ln > 0 && lo > 0; line.position.y = -4.4 + pots[0].tipY(LV); line.scale.y = 1 + .9 * pulse(t, gi - .02, gi + .06, gi + .1, gi + .3);
      dashes.forEach((m, i) => { const c = Math.abs(i - (N - 1) / 2) / ((N - 1) / 2), k = clamp((ln * 1.3 - (1 - c)) / .3) * clamp((lo * 1.3 - c) / .3 + .001); m.scale.set(Math.max(.001, k), 1, 1); m.visible = k > .01; });   // from both tips to the middle
      const tag = 1 - seg(t, out0, l14 + .05, E.in); bench.set({ ...BENCH, heat: heat * (1 + .08 * Math.sin(t * 13)), tagL: tag, tagR: tag });
      // ---- box
      const k = clamp((t - in0) / (hit - in0)), turn = t < dung ? 0 : Math.PI * seg(t, dung, nao + .02, E.inOut) + .09 * wobble(t, nao + .02, 3, 8), w = vo - .01, tap2 = vo + .2;
      box.visible = t > in0; box.position.set(lerp(-11.5, BOX.x, 1 - (1 - k) ** 1.6) + .16 * wobble(t, hit, 3, 8) + .12 * pulse(t, dung - .03, dung + .05, dung + .08, dung + .25), -4.4 + .22 * Math.sin(Math.PI * clamp((t - dung) / (nao - dung))), 0);
      box.rotation.set(0, 0, -.06 * (k < 1 ? k : 0) - .05 * wobble(t, hit, 3, 7) - 2.2 * D * (pulse(t, w, w + .05, w + .07, w + .2) + .6 * pulse(t, tap2, tap2 + .05, tap2 + .07, tap2 + .2)) + .006 * Math.sin((t - nao) * 6) * pulse(t, nao + .1, nao + .25, vo - .2, vo) + .008 * Math.sin((t - hit) * 11) * pulse(t, hit + .2, hit + .35, dung - .1, dung));
      box.set({ turn, tongue: seg(t, nao + .01, nao + .2, E.back), mark: seg(t, vo, vo + .24, E.out), squash: .3 * wobble(t, hit, 4, 8) + .2 * wobble(t, nao, 4, 8) });
      // ---- Pip
      const j0 = l14 + .02, j1 = hit, j = clamp((t - j0) / (j1 - j0)), h0 = xem - .12, h1 = xem + .08, h = clamp((t - h0) / (h1 - h0)), air = Math.sin(Math.PI * j) * (j < 1) + .42 * Math.sin(Math.PI * h) * (h < 1);
      const hide = pulse(t, from + .04, from + .2, khac - .22, khac - .06), shrug = pulse(t, gi - .05, gi + .08, l14 - .18, l14 - .04, E.inOut), push = pulse(t, dung - .1, dung + .03, dung + .1, dung + .26), watch = seg(t, khac - .16, khac - .05);
      const look = keys(t, [[khac - .16, 0], [khac - .06, -1, E.back], [khac + .05, -1], [khac + .16, 1, E.back], [gi + .04, 1], [gi + .14, 0, E.back], [j0, 0], [j1, -1, E.back], [nao + .05, -1], [xem - .2, -1.1], [to - .25, -.85], [to, -.8]]);
      const x = keys(t, [[j0, 0], [j1, 3.9, E.sine], [h0, 3.9], [h1, BOX.pip.x, E.sine]]), s = lerp(.8, .9, j), tap = pulse(t, vo - .12, vo, vo, vo + .1) + pulse(t, vo + .1, vo + .2, vo + .2, vo + .3), z = keys(t, [[j0, .6], [j1, .9], [h0, .9], [h1, 1.6]]);
      const reach = seg(t, h1 - .04, h1 + .12, E.back), hp = BOX.L.p, off = .3 * (pulse(t, h1, h1 + .1, vo - .05, vo) + pulse(t, vo + .05, vo + .12, vo + .13, vo + .2));
      rig.pose({ x, y: -4.4 + .8 * air, z, s, turn: .5 * look, lean: .06 * hide * Math.sin(t * 30) * .4 + .14 * Math.sin((t - gi) * 9) * shrug * .5 + .22 * push + .1 * air * (j < 1 ? -1 : 1) + .05 * tap + .13 * Math.sin((t - hit) * 11) * pulse(t, hit + .12, hit + .25, dung - .14, dung - .02),
        squash: .1 * hide + .22 * wobble(t, j1, 4, 8) + .16 * wobble(t, h1, 4, 9) * (1 - seg(t, to - .2, to)) + .1 * pulse(t, j0 - .1, j0 - .01, j0, j0 + .05) + .06 * shrug + .014 * Math.sin(t * 7) * pulse(t, from, from + .1, to - .2, to),
        armL: lerp(lerp(.85, .12, seg(t, from, from + .14)), .5, j >= 1 ? seg(t, vo - .2, vo) : 0) + .44 * hide + .28 * shrug + .45 * air * (j < 1) + .4 * push + .3 * pulse(t, xem - .1, xem, vo - .1, vo), armR: lerp(.85, .12, seg(t, from, from + .14)) + .44 * hide + .28 * shrug + .45 * air * (j < 1) + .1 * tap,
        eyes: t < from + .05 ? 'happy' : t < khac - .18 ? 'effort' : t > khac - .05 && t < gi ? 'wide' : t > nao && t < nao + .25 ? 'wide' : t > vo + .22 && t < to - .1 ? 'happy' : 'open', sway: .4 * wobble(t, khac - .06, 4, 6) + .4 * wobble(t, j1, 4, 6) + .35 * wobble(t, dung, 4, 6) + .3 * wobble(t, vo, 5, 7) },
      { L: push > 0 && t < nao ? { p: [lerp(2.6, 2.35, push), -3.1, .5], k: push } : { p: [hp[0] + off, hp[1] + off * .5, hp[2] + off], k: clamp(reach) } });
    },
  };
}

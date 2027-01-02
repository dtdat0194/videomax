/** s3: current pours in, the slab warms; a lens opens on it, grows and becomes the stage: a bed of tightly packed grains. */
import { setup, CAM_ROOM, ROOM, HEATER, CORD, GRAINS_COLD, LENS, LENS_SLAB, LENS_FULL, K_SLAB, END2, PIP_BED, placeLens, placeMacro, noteLabel, restartPill, add, idle, edge, blink, hop, shade } from './s1.js';
import { grainRun } from './s4.js';
/** hands at two points given in Pip's own space, for rig.pose(o, near(...)) */
export const near = (S, pip, o, l, r, k) => { pip.pose(o); pip.updateWorldMatrix(true, false); const w = p => new S.THREE.Vector3(...p).applyMatrix4(pip.matrixWorld).toArray(); return { L: { p: w(l), k }, R: { p: w(r), k } }; };

export default async function (S) {
  const { cue, root, from, to, seg, pulse, keys, ease: E, wobble, lerp, clamp } = S, o = await setup(S, ['lens', 'grains']), { room, cord, heater, lens, grains, macro, pip, rig, flow: fl } = o, note = noteLabel(S), G = grainRun(S), lin = k => k;
  const pR = restartPill(S); root.add(note); note.material.depthTest = false; heater.rotation.y = END2.ry;
  const chay = cue('l5', 'chạy'), qua = cue('l5', 'qua'), nong = cue('l5', 'nóng'), soi = cue('l6', 0), gan = cue('l6', 'gần'), mieng = cue('l6', 'miếng_gốm'), hat = cue('l6', 'hạt'), li = cue('l6', 'li_ti'), dinh = cue('l6', 'dính'), vao = cue('l6', 'vào');
  const t0 = soi - .17, g0 = gan - .2, g1 = mieng - .12, IN = g0 + (g1 - g0) * .72, OUT = g1 - .01;   // lens pops; grows g0..g1; Pip changes sides once the lens covers the room; room off once the ring is out
  return {
    update(t) {
      pR.show(t); const f = fl(t), e = edge(S, t), z = seg(t, g0, g1, E.inOut), inside = t >= IN, full = t >= OUT;
      const flowIn = seg(t, from + .01, chay + .18, E.sine), warm = seg(t, nong - .22, nong + .4, E.sine);
      room.visible = heater.visible = cord.visible = !full;
      heater.set({ ...HEATER, ...END2.heater, heat: lerp(.1, .8, warm), air: lerp(.3, 1, warm), feed: lerp(.1, 1, flowIn), outline: 0, pulse: .7 * pulse(t, nong - .05, nong + .1, nong + .15, nong + .45), ...f.heater });
      cord.set({ ...CORD, ...END2.cord, density: lerp(.3, 1, flowIn), gauge: lerp(.35, 1, seg(t, chay - .08, chay + .25, E.back)) + .012 * Math.sin(t * 11) * e * flowIn, ...f.cord });
      // lens and the small bed in it
      const s = seg(t, t0, t0 + .25, E.back) * (LENS_FULL.size / LENS_SLAB.size) ** z, w = (s - 1) / (LENS_FULL.size - 1), c = clamp(w);
      placeLens(lens, { x: lerp(LENS_SLAB.x, LENS_FULL.x, c), y: lerp(LENS_SLAB.y, LENS_FULL.y, c), size: t < t0 ? 0 : s }); if (t > g1 + .12) lens.visible = false;
      lens.set({ ...LENS, disc: 1 - seg(t, g1, g1 + .1, lin), ring: full ? 0 : 1 });
      const k = K_SLAB * (1 / K_SLAB) ** z; placeMacro(macro, t < g0 ? K_SLAB * seg(t, t0 + .03, t0 + .27, E.back) : k); macro.visible = t > t0 + .03;
      const pin0 = seg(t, IN, IN + .25, E.back);
      grains.set({ ...GRAINS_COLD, run: G.run(t), pop: seg(t, hat - .1, hat + .5, lin), edge: keys(t, [[dinh - .06, 0], [vao - .1, 1, E.sine], [vao + .12, 1], [to - .05, 0, E.sine]]), thermoOn: inside ? pin0 : 0, shadow: full ? 1 : 0 });
      note.show(seg(t, t0 + .03, t0 + .27, lin));   // on from the first grain in the lens
      // Pip
      if (!inside) {
        root.add(pip); const hp = hop(S, t, chay + .02, chay + .24, .35), cosy = pulse(t, nong - .1, nong + .12, soi - .2, soi - .05), look = seg(t, soi - .15, soi + .1);
        const P = add(END2.pip, idle(S, t), { y: hp.y, squash: hp.squash + .06 * wobble(t, soi, 4, 7), turn: .45 * seg(t, chay - .1, chay + .15) + .12 * look, lean: .1 * cosy - .1 * look, armL: .22 * cosy + .3 * hp.air, armR: .3 * cosy + .3 * hp.air, sway: .4 * wobble(t, chay, 4, 5) + .4 * wobble(t, soi, 4, 5), eyes: t > soi - .12 || (t > chay - .05 && t < qua + .2) ? 'wide' : t > nong && t < soi - .2 ? 'happy' : blink(S, t) });
        rig.pose(P); room.set({ ...ROOM, pip: shade(P) });
      } else {
        macro.add(pip); const a = clamp((t - IN) / .3), tiny = pulse(t, li - .14, li + .04, dinh - .06, dinh + .06), push = pulse(t, vao - .22, vao - .04, to - .24, to - .06), jolt = pulse(t, vao - .04, vao + .04, vao + .05, vao + .16);
        const P = add(PIP_BED, idle(S, t), { s: PIP_BED.s * (Math.max(.001, E.back(a)) - 1), y: 1.1 * (1 - a * a), squash: .24 * wobble(t, IN + .3, 4, 9) + .15 * jolt + .08 * wobble(t, hat, 4, 8), turn: -.5 * pulse(t, hat - .12, hat + .05, li - .12, li + .02) + .3 * tiny - .85 * push, z: -.28 * push - .08 * jolt, lean: -.12 * tiny + .2 * push + .06 * jolt, armR: .25 * push, sway: .4 * wobble(t, IN + .3, 4, 5) + .3 * wobble(t, hat, 4, 6), eyes: push > .5 ? 'effort' : tiny > .5 ? 'happy' : t > hat - .05 && t < li - .05 ? 'wide' : blink(S, t) });
        const gap = .40 + .06 * Math.sin((t - li) * 16); rig.pose(P, near(S, pip, P, [-gap, 1.02, 1.0], [gap, 1.02, 1.0], tiny)); room.set({ ...ROOM, pip: shade(END2.pip, 0) });
      }
    },
    camera(t, cam) { Object.assign(cam, CAM_ROOM); },
  };
}

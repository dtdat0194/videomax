/** s7: it cools a little, the fences sink, more current runs again, it settles by itself. The lens closes: not the button, the ceramic holds it back. */
import { setup, CAM_ROOM, ROOM, HEATER, CORD, GRAINS_COLD, LENS, LENS_SLAB, LENS_FULL, K_SLAB, END7, PIP_BED, PIP_REST, placeLens, placeMacro, noteLabel, pill, pop, leader, pin, toScreen, add, idle, edge, blink, hop, shade } from './s1.js';
import { grainRun, macroGauge, GAUGE_HELD } from './s4.js';
import { END6 } from './s6.js';

export default async function (S) {
  const { THREE, cue, root, from, to, seg, pulse, keys, ease: E, wobble, lerp, clamp } = S, o = await setup(S, ['lens', 'grains']), { room, cord, heater, lens, grains, macro, pip, rig, flow: fl } = o, note = noteLabel(S), G = grainRun(S), mg = await macroGauge(S), lin = k => k;
  const tag = pill(S, 'Ghìm điện:\nkhông nhờ nút này'), line = leader(S), cross = new THREE.Group(), cm = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false, depthWrite: false }); root.add(note, tag, line, cross); heater.rotation.y = END7.ry; note.material.depthTest = false;
  const bars = [1, -1].map(s => { const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(1, .1).translate(.5, 0, 0), cm); m.renderOrder = 18; m.position.x = -.8; g.rotation.z = -s * Math.PI / 4; g.add(m); cross.add(g); return m; });
  const bot = cue('l11', 'bớt'), rao = cue('l11', 'rào'), ha = cue('l11', 'hạ'), can = cue('l12', 'cần'), cong = cue('l12', 'công_tắc'), nao = cue('l12', 'nào'), chinh = cue('l12', 'Chính'), mieng = cue('l12', 'miếng'), gom = cue('l12', 'gốm'), ghim = cue('l12', 'ghìm'), lai = cue('l12', 'lại');
  const g0 = can - .16, g1 = g0 + .3, shut = g1 + .12, sink = ha - .17;   // lens travels g0..g1 and is gone at shut
  const run = t => { const a = Math.max(0, t - sink), r = Math.min(a, .25); return G.run(t) + 4 * (r * r / .5 + (a - r)); };   // 4 -> 8 units/s once the fences are down
  return {
    update(t) {
      const f = fl(t), e = edge(S, t), z = 1 - seg(t, g0, g1, E.inOut), out = t >= g0 + .005, gone = t >= shut;
      room.visible = heater.visible = cord.visible = out; macro.visible = !gone;
      // ---------- inside
      const s = (LENS_FULL.size / LENS_SLAB.size) ** z * (1 - seg(t, g1, shut, E.in)), c = clamp(((LENS_FULL.size / LENS_SLAB.size) ** z - 1) / (LENS_FULL.size - 1)), off = 1 - seg(t, g1, shut, E.in);
      placeLens(lens, { x: lerp(LENS_SLAB.x, LENS_FULL.x, c), y: lerp(LENS_SLAB.y, LENS_FULL.y, c), size: t < g0 - .1 ? 0 : s }); lens.set({ ...LENS, disc: seg(t, g0 - .1, g0, lin), ring: out ? 1 : 0 });
      placeMacro(macro, t < g1 ? K_SLAB * (1 / K_SLAB) ** z : K_SLAB * off);
      const trem = pulse(t, rao - .06, rao, sink, sink + .08), fence = keys(t, [[sink, 1], [ha + .03, .42, E.inOut], [ha + .13, .45, E.sine], [g0 + .02, .45], [g1, .7, E.sine]]) - .05 * trem * (.5 - .5 * Math.cos((t - rao) * 55));
      grains.set({ ...GRAINS_COLD, ...END6, run: run(t), stopRun: G.R5, goRun: t >= sink ? run(sink) : null, goShare: .5, fence, heat: keys(t, [[from + .05, END6.heat], [rao, .68, E.sine], [g0, .68], [g1, .82, E.sine]]), level: keys(t, [[from + .05, END6.level], [rao, .66, E.sine], [g0, .66], [g1, .76, E.sine]]),
        cool: pulse(t, from, from + .18, sink, ha + .15, E.sine), coolRun: .9 * (t - from), focus: END6.focus * (1 - seg(t, sink, ha)), tail: lerp(.5, .9, seg(t, sink, ha)), thermoOn: 1 - seg(t, g0 - .02, g0 + .08, E.in), shadow: out ? 0 : 1 });
      note.show(1 - seg(t, shut - .02, shut + .08, lin));
      mg.show(1 - seg(t, g0 - .03, g0 + .09, lin), { ...GAUGE_HELD, gauge: lerp(GAUGE_HELD.gauge, .55, seg(t, sink, ha + .08, E.back)) + .014 * Math.sin(t * 11) * e });
      // ---------- the heater again
      const dip = seg(t, ghim - .04, ghim + .2, E.inOut), ring = seg(t, shut - .08, cong + .1, E.back) * (1 - seg(t, nao - .06, nao + .14, E.in));
      heater.set({ ...HEATER, ...END7.heater, heat: .85, feed: lerp(.55, .4, dip), ring: Math.max(0, ring), pulse: .8 * pulse(t, gom - .08, gom + .05, gom + .1, gom + .35), outline: pulse(t, mieng - .05, mieng + .1, lai, to - .06), ...f.heater });
      cord.set({ ...CORD, ...END7.cord, gauge: lerp(.55, .4, dip) - .04 * wobble(t, ghim + .16, 4, 9) * e + .012 * Math.sin(t * 9) * e, density: lerp(.5, .35, dip), ...f.cord });
      heater.updateWorldMatrix(true, true); const B = toScreen(heater.btn.getWorldPosition(new THREE.Vector3()).toArray());
      const k1 = seg(t, cong + .08, cong + .17, E.out), k2 = seg(t, cong + .15, cong + .24, E.out), co = 1 - seg(t, nao - .04, nao + .08); cross.visible = k1 > .001 && co > .001; cm.opacity = co; pin(cross, B[0], B[1], 9); [k1, k2].forEach((k, i) => bars[i].scale.set(Math.max(.001, 1.6 * k), 1, 1));
      const tk = seg(t, cong - .04, cong + .16, lin), ta = 1 - seg(t, mieng - .1, mieng + .04, lin); pop(S, tag, tk, -2.9, .35 + .02 * Math.sin(t * 4), { d: 9, a: ta }); line.show(seg(t, cong + .06, cong + .2), [-3.1, -.25], [B[0] - .58, B[1] + .3], { d: 8.9, a: ta });
      // ---------- Pip: ducks with the fences, leaps out of the lens over the heater, then shows who did it
      const j0 = g0 - .02, j1 = g1 + .06;
      let P; if (t < j1) {
        const duck = pulse(t, sink - .02, ha + .05, j0 - .12, j0), cold = pulse(t, from + .06, from + .2, rao - .1, rao + .05), k = clamp((t - j0) / (j1 - j0)), W = { x: PIP_BED.x * .816, y: 10 * Math.sin(.2) + PIP_BED.y * .816, z: 10 * Math.cos(.2) + PIP_BED.z * .816, s: PIP_BED.s * .816 };
        const A = add({ ...PIP_BED, ...W }, idle(S, t), { x: .02 * cold * Math.sin(t * 70) + .12 * duck, turn: -.3 * cold - .2 * duck, squash: .2 * duck + .05 * cold + .06 * wobble(t, rao, 5, 7), lean: .06 * duck, armL: -.05 * cold, armR: .1 * duck - .05 * cold, sway: -.3 * cold + .1 * cold * Math.sin(t * 26) });
        const q = k ** 3, air = 4 * k * (1 - k); P = k <= 0 ? A : { ...A, x: lerp(W.x, PIP_REST.x, k), y: lerp(W.y, PIP_REST.y, k) + 4.6 * air ** .8, z: lerp(W.z, PIP_REST.z, q), s: lerp(W.s, PIP_REST.s, k), turn: lerp(PIP_BED.turn, -.6, air) * (1 - k) + PIP_REST.turn * k, lean: .35 * air, squash: -.08 * air, armL: .12 + .6 * air, armR: .12 + .6 * air };
        P.eyes = t > sink - .05 || k > 0 ? 'wide' : cold > .5 ? 'shut' : 'open';
      } else {
        const no = pulse(t, cong - .02, cong + .1, nao + .05, nao + .2), h = hop(S, t, gom - .1, gom + .14, .55), show = pulse(t, mieng - .08, mieng + .1, ghim + .1, ghim + .3), nod = pulse(t, lai - .06, lai + .04, lai + .05, lai + .17) + .6 * pulse(t, lai + .14, lai + .22, lai + .22, to - .02), look = pulse(t, chinh - .1, chinh + .08, to - .2, to - .03);
        P = add(PIP_REST, idle(S, t), { y: h.y, squash: .26 * wobble(t, j1, 4, 9) + h.squash + .07 * nod, turn: no * .5 * Math.sin((t - cong) * 17) + .3 * look, lean: -.08 * show - .1 * nod, armL: .55 * no + .6 * show, armR: .5 * no + .42 * show, sway: .5 * wobble(t, j1, 4, 6) + .4 * wobble(t, gom + .14, 4, 6) * e - .3 * no * Math.sin((t - cong) * 17) });
        P.eyes = no > .4 ? 'effort' : t > mieng - .05 ? 'happy' : blink(S, t);
      }
      root.add(pip); rig.pose(P); room.set({ ...ROOM, pip: shade(P, out ? 1 : 0) });
    },
    camera(t, cam) { Object.assign(cam, CAM_ROOM); },
  };
}

/** FOR C (s6, s7): the current gauge of the macro view is `macroGauge(S)` below.
 *    const mg = await macroGauge(S);  mg.show(k, { ...GAUGE_HELD }, cam)   in every update; k 0..1 pops it in or out, cam only if the camera moves.
 *    s5 ends with GAUGE_HELD (needle .35, pale needle + arrow on) and with END5.focus = 1: s6 must start with both. focus 1 = parked electrons at 35% opacity, passers full.
 *  s4: cold ceramic: the electrons race from grain to grain, hardly noticing the low kerbs, and it warms up fast.
 *  Also holds the travel of the electrons for s3, s4, s5 and after: one function, so position and speed never jump. */
import { setup, CAM_ROOM, GRAINS_COLD, PIP_BED, pin, noteLabel, add, idle, edge, blink } from './s1.js';

/** run(t): travel in units for the whole grain story, 3.0 at s3/s4, goes on at V5 units/s after the stop. R4 = at s4/s5, R5 = stopRun, stop = its time, rise = [start, end] of the wave */
export function grainRun(S) {
  const { cue } = S, d = cue('l8', 'dựng_lên'), b = cue('l7', 'băng_băng'), c = cue('l7', 'chạy'), t7 = cue('l7', 0), t8 = cue('l8', 0), hat = cue('l8', 'hạt'), stop = d - .05, V5 = 4;
  const ks = [[t7 - 9, .9], [t7 - .3, .9], [t7, 1.4], [c - .12, 2], [c + .08, 6], [b - .06, 7], [b + .1, 14], [cue('l7', 'các') - .05, 14], [cue('l7', 'các') + .1, 15.5], [t8 - .8, 13], [t8, 12], [hat - .12, 12], [hat + .12, 8], [stop, 8], [stop + .3, V5], [stop + 99, V5]];
  const area = t => { let a = 0; for (let i = 1; i < ks.length; i++) { const [p, u] = ks[i - 1], [q, v] = ks[i]; if (t <= p) break; const e = Math.min(t, q), r = u + (v - u) * (e - p) / (q - p); a += (e - p) * (u + r) / 2; } return a; }, A = area(t7), run = t => 3 + area(t) - A;
  return { run, R4: run(t8), R5: run(stop), stop, rise: [d - .12, d + .23], V5 };
}
/** needle values at the joins: s4>s5 and s5>s6 */
export const GAUGE_RACE = { gauge: .85, ghost: 0 }, GAUGE_HELD = { gauge: .35, ghost: 1 };
/** the cord's own gauge as a screen instrument: 170 px wide, centre px (850, 972): under the giants, over the far right corner of the bed, left of x 940 */
export async function macroGauge(S) {
  const c = await S.prop('cord'), g = new S.THREE.Group(), q = c.gauge; q.removeFromParent(); q.position.set(0, -.65, 0); q.rotation.set(0, 0, 0); q.traverse(o => { o.castShadow = o.receiveShadow = false; }); g.add(q); S.root.add(g);
  g.show = (k, { gauge, ghost = 0 } = GAUGE_RACE, cam = CAM_ROOM) => { g.visible = k > .001; c.set({ run: 0, density: 0, gauge, ghost, dim: 0, off: 0 }); pin(g, 3.1, -.12, 15, 1.31 * S.ease.back(S.clamp(k)), cam); }; return g;
}
/** last frame of s4 = first frame of s5 (run: grainRun(S).R4) */
export const END4 = { ...GRAINS_COLD, heat: .65, level: .62, tail: 1.2 };

export default async function (S) {
  const { cue, root, from, to, seg, pulse, keys, ease: E, wobble, clamp } = S, { grains, rig, pip, macro } = await setup(S, ['only-macro', 'grains']), note = noteLabel(S), G = grainRun(S), mg = await macroGauge(S); root.add(note); note.material.depthTest = false;
  const dien = cue('l7', 'điện'), ngu = cue('l7', 'nguội'), chay = cue('l7', 'chạy'), bang = cue('l7', 'băng_băng'), cac = cue('l7', 'các'), am = cue('l7', 'ấm'), nhanh = cue('l7', 'nhanh');
  return {
    update(t) {
      const e = edge(S, t), fast = seg(t, bang - .12, bang + .12), blow = fast * (1 - seg(t, am - .2, am + .05)), cosy = pulse(t, am - .05, am + .2, to - .24, to - .05), cold = pulse(t, ngu - .1, ngu, chay - .14, chay - .02);
      grains.set({ ...GRAINS_COLD, run: G.run(t), tail: keys(t, [[chay - .1, .5], [bang + .1, 1.2]]), heat: keys(t, [[cac - .1, .05], [cac + .3, .25], [am - .12, .27], [am + .25, .55], [nhanh + .1, .65, E.out]]), level: keys(t, [[cac, .12], [am - .1, .17], [am + .22, .5], [nhanh + .12, .62, E.back]]) - .035 * cold * (.5 - .5 * Math.cos((t - ngu) * 20)) });
      note.show(1);
      mg.show(seg(t, dien - .08, dien + .16, k => k), { ...GAUGE_RACE, gauge: keys(t, [[chay - .08, .3], [chay + .1, .48], [bang - .08, .5], [bang + .14, .85, E.back]]) + .022 * Math.sin(t * 23) * fast * e });
      rig.pose(add(PIP_BED, idle(S, t), { x: .035 * cold * Math.sin(t * 75) + .14 * blow, turn: -.35 * cold - .25 * pulse(t, chay - .1, chay + .08, bang - .05, bang + .1) - .2 * cosy, lean: -.2 * blow - .03 * blow * Math.sin(t * 24), squash: .07 * cold + .1 * wobble(t, bang, 4, 7), sway: -.75 * blow + .2 * blow * Math.sin(t * 31) + .4 * wobble(t, am, 4, 6),
        armL: -.04 * cold + .1 * blow + .24 * cosy + .03 * cosy * Math.sin(t * 11), armR: -.04 * cold + .36 * blow + .05 * blow * Math.sin(t * 27) + .3 * cosy + .03 * cosy * Math.sin(t * 11 + 1),
        eyes: cold > .4 ? 'shut' : t > bang - .05 && t < bang + .3 ? 'wide' : blow > .5 ? 'effort' : cosy > .4 ? 'happy' : blink(S, t) }));
    },
    camera(t, cam) { Object.assign(cam, CAM_ROOM); },
  };
}

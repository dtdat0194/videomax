/** s6: behind the fences nearly everybody is stuck, a few slip through the gaps. So the ceramic stops getting hotter: the column holds just over the mark. */
import { setup, CAM_ROOM, GRAINS_COLD, GRAINS_HELD, PIP_BED, noteLabel, add, idle, edge, blink, hop } from './s1.js';
import { grainRun, macroGauge, GAUGE_HELD } from './s4.js';
import { END5, PIP_END5 } from './s5.js';
import { layout, LOOP } from '../props/grains.js';
/** last frame of s6 = first frame of s7. Add run and stopRun from grainRun(S). focus 1: the parked crowd stays faded, only the few passers stand out */
export const END6 = { ...GRAINS_HELD, focus: 1 };

/** every time a passer goes through a gap between a and b: [{ t, x, z }] in grains space. Same paths and offsets as props/grains.js */
export function slips(S, run, a, b) {
  const { THREE, rng } = S, lanes = [0, 1, 2, 3, 4, 5, 6, 7, 3], out = [];
  layout(rng).ways.forEach((w, n) => {
    const c = new THREE.CatmullRomCurve3(w.map(q => new THREE.Vector3(q[0], 0, q[1])), false, 'centripetal'); c.arcLengthDivisions = 600; const P = c.getSpacedPoints(400), l = lanes[n], off = (l * 5 + (n === 8 ? 3 : 0)) % 6 * 2 + (l % 3) * .62 + .2;
    for (let i = 3; i < w.length - 2; i += 3) { const j = P.reduce((m, p, k) => (Math.hypot(p.x - w[i][0], p.z - w[i][1]) < Math.hypot(P[m].x - w[i][0], P[m].z - w[i][1]) ? k : m), 0), u = j / 400 * LOOP; let t0 = a, t1 = b; const turns = Math.ceil((run(a) + off - u) / LOOP), goal = u - off + turns * LOOP; if (goal > run(b)) continue;
      for (let k = 0; k < 30; k++) { const m = (t0 + t1) / 2; if (run(m) < goal) t0 = m; else t1 = m; } out.push({ t: t0, x: w[i][0], z: w[i][1] }); } });
  return out.sort((p, q) => p.t - q.t);
}

export default async function (S) {
  const { THREE, cue, root, from, to, seg, pulse, keys, ease: E, wobble, clamp, lerp } = S, { grains, macro, rig } = await setup(S, ['only-macro', 'grains']), note = noteLabel(S), G = grainRun(S), mg = await macroGauge(S); root.add(note); note.material.depthTest = false;
  const van = cue('l9', 'vẫn'), lot = cue('l9', 'lọt'), it = cue('l9', 'ít_hẳn'), di = cue('l9', 'đi'), l10 = cue('l10', 0), gom = cue('l10', 'gốm'), ko = cue('l10', 'không_nóng'), nua = cue('l10', 'nữa');
  // a white ring flashes at the gap as one gets through: one at a time, so it reads as 'a few'
  const S1 = slips(S, G.run, lot, it + .1).filter(s => s.z > -3).reduce((L, s) => (!L.length || s.t > L[L.length - 1].t + .15 ? [...L, s] : L), []), mat = () => new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false, depthWrite: false }), rings = S1.map(s => { const m = new THREE.Mesh(new THREE.RingGeometry(.84, 1, 40), mat()); m.renderOrder = 7; m.position.set(s.x, .3, s.z); m.rotation.x = -.5; grains.add(m); return m; });
  return {
    update(t) {
      const e = edge(S, t);
      grains.set({ ...GRAINS_COLD, ...END5, run: G.run(t), stopRun: G.R5, heat: lerp(END5.heat, END6.heat, seg(t, from, gom, E.sine)), level: keys(t, [[from, END5.level], [l10, .79, E.sine], [ko - .05, .803, E.sine], [ko + .1, .812, E.out], [ko + .35, END6.level, E.sine]]), focus: END6.focus, tail: .5 + .5 * pulse(t, van, lot, di, l10 + .3),
        hold: pulse(t, ko - .04, ko + .1, to - .22, to - .04), markPulse: .7 * pulse(t, ko - .06, ko + .04, ko + .1, ko + .3) });
      rings.forEach((m, i) => { const k = clamp((t - S1[i].t + .04) / .32); m.visible = k > 0 && k < 1; m.scale.setScalar(.2 + .42 * E.out(k)); m.material.opacity = 1 - k * k; });
      note.show(1); mg.show(1, { ...GAUGE_HELD, gauge: GAUGE_HELD.gauge + (.012 * Math.sin(t * 9) - .04 * wobble(t, it, 3, 5)) * e });
      // Pip: roots for them, counts the few, checks the thermometer, wipes its brow
      const h = hop(S, t, lot - .04, lot + .2, .45), point = pulse(t, van - .1, van + .08, it + .1, it + .25), count = pulse(t, di - .12, di, l10 + .28, l10 + .4), nod = Math.max(0, Math.sin((t - di + .05) / .17 * Math.PI)) * count, check = pulse(t, gom - .14, gom + .06, nua - .1, nua + .06), wipe = pulse(t, nua - .08, nua + .05, to - .14, to - .02, E.sine);
      const P = add(PIP_BED, idle(S, t), { y: h.y, squash: h.squash + .05 * nod, turn: -.3 * point - .25 * count - .3 * check + .3 * wipe, lean: .06 * point + .12 * nod + .09 * check, armL: .36 * point + .3 * count - .14 * nod + .5 * h.air, armR: .5 * h.air + .12 * check, sway: .4 * wobble(t, lot + .2, 4, 6) * e + .3 * nod });
      P.eyes = t < van - .05 ? 'wide' : t < it ? (t > lot ? 'happy' : 'wide') : wipe > .3 && t < to - .08 ? 'happy' : blink(S, t);
      const w = new THREE.Vector3(.34 + .12 * Math.sin((t - nua) * 22) * wipe, 1.72, .78).applyMatrix4(poseMatrix(THREE, P, macro));
      rig.pose(P, { R: { p: w.toArray(), k: wipe } });
    },
    camera(t, cam) { Object.assign(cam, CAM_ROOM); },
  };
}
/** world matrix of Pip for a pose inside `parent`, without touching the mascot */
export function poseMatrix(THREE, P, parent) { const m = new THREE.Matrix4().compose(new THREE.Vector3(P.x, P.y, P.z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, P.turn, 0)), new THREE.Vector3(P.s, P.s, P.s)); if (parent) { parent.updateWorldMatrix(true, false); m.premultiply(parent.matrixWorld); } return m; }

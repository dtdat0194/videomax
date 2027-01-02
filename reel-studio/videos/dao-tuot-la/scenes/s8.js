// s8: back to the hero. The grower looks up at sun and cloud; the card comes close, the leaf tries two other days and settles.
import { setup, camMix, CAM, BARE, TREE_R, CAL_HOME, PIP_GROUND, SUN_HI, CLOUD_HI, CLOUD_LOW } from './s1.js';
import { FAT, GROWN } from './s6.js';
import { neighbour, weather2, LATE, LABEL_AT } from './s7.js';

export default async function (S) {
  const { THREE, kit, cue, from, seg, keys, pulse, wobble, ease: E, lerp } = S, st = await setup(S, { note: 'Minh hoạ' }), late = await neighbour(S, TREE_R), air = await weather2(S); st.note.userData.at = LABEL_AT;
  const phai = cue('l13', 'phải'), nhin = cue('l13', 'nhìn'), troi = cue('l13', 'trời'), ngay = cue('l13', 'ngày'), tuot = cue('l13', 'tuốt'), la = cue('l13', 'lá');
  const c1 = from + .42, set = ngay + .12, out = tuot + .08, far = la + .12;
  const BIG = { pos: [2.75, -.55, .9], scale: 1.3 };   // the close card of s5
  const ring = new THREE.Mesh(new THREE.RingGeometry(.2, .25, 48), new THREE.MeshBasicMaterial({ color: kit.color('#4E9A3A'), transparent: true, depthWrite: false })); ring.renderOrder = 26; st.cal.add(ring);
  const camAt = t => camMix(CAM.R, CAM.ZERO, seg(t, from, c1));
  return {
    update(t) {
      const w = st.idle(t), C = camAt(t), k = seg(t, from, c1), bye = seg(t, out, out + .28, E.in), back = seg(t, nhin - .1, troi + .02), big = seg(t, nhin + .02, troi + .08) * (1 - seg(t, far, far + .32));
      const leafAt = keys(t, [[troi + .09, GROWN.leafAt], [troi + .17, 13], [troi + .34, 13], [troi + .44, 11], [set - .12, 11], [set, GROWN.leafAt, E.back]]), leafK = 1 + big + .35 * pulse(t, set - .03, set + .05, set + .07, set + .26);
      st.draw(t, {
        cam: C, branch: { ...BARE, ...FAT, sway: st.sway(t) + w * (.014 * wobble(t, c1 - .06, 2.2, 4) + .01 * wobble(t, tuot + .1, 2.6, 4)) * (1 - big), dim: .8 * big }, ground: { pile: 1 },
        sky: { warm: .2 * k * (1 - bye), cold: lerp(1, .3, k) * (1 - bye) }, note: 1 - seg(t, from, from + .14, E.in),
        cal: { pos: CAL_HOME.pos.map((v, i) => lerp(v, BIG.pos[i], big)), scale: lerp(1, BIG.scale, big), leafAt, leafK, now: back < 1 ? lerp(GROWN.now, GROWN.from, back) : null, from: back < 1 ? GROWN.from : null, swing: st.swing(t) + w * .05 * wobble(t, set, 2, 4) },
      });
      const r = seg(t, set, set + .4, E.out), [cx, cy] = st.cal.cellAt(GROWN.leafAt); ring.visible = r > 0 && r < 1; ring.position.set(cx, cy, .07); ring.scale.setScalar(2.2 + 1.2 * r); ring.material.opacity = 1 - r * r;
      late(C, LATE.branch, LATE.cal);
      const bs = .35 * pulse(t, troi - .08, troi + .05, troi + .06, troi + .24), bc = .35 * pulse(t, troi + .06, troi + .17, troi + .18, troi + .34), bob = .07 * Math.sin(t * 3.1) * w, sIn = seg(t, from + .2, c1 + .08, E.back), mid = i => lerp(CLOUD_LOW[i], CLOUD_HI[i], k);
      air(0, t, C, [SUN_HI[0] - 5 * (1 - sIn) - 5 * bye, SUN_HI[1] + bs + bob, SUN_HI[2]], { on: t > from + .2 && bye < 1 ? 1 : 0 });
      air(1, t, C, [mid(0) + 5 * bye, mid(1) + bc - bob, CLOUD_HI[2]], { on: bye < 1 ? 1 : 0, wind: 1 - seg(t, from, from + .25) });
      // Pip, the grower: hop, hand over the brow, points at the days, nods, pulls
      const G = { ...PIP_GROUND, x: PIP_GROUND.x - .95 * big }, b = st.breath(t), up = pulse(t, phai - .1, phai + .02, phai + .02, phai + .14), shade = pulse(t, nhin - .12, nhin + .04, troi + .2, troi + .32), sl = pulse(t, troi - .1, troi + .03, troi + .1, troi + .2), sr = pulse(t, troi + .06, troi + .17, troi + .22, troi + .32), pick = pulse(t, troi + .2, troi + .34, tuot - .1, tuot), nod = pulse(t, set, set + .07, set + .09, set + .2);
      const pull = keys(t, [[tuot - .06, 0], [tuot + .06, -1, E.out], [la + .03, 1, E.back], [la + .16, 1], [la + .36, 0]]), reach = pulse(t, tuot - .08, tuot + .05, la + .14, la + .34), lean = .12 * sl - .1 * sr + .1 * shade * (1 - sl - sr) - .1 * pick + .14 * pull + b.lean, px = G.x + .1 - 1.05 * pull, py = -2.5 - .12 * Math.abs(pull), cell = st.cal.cellAt(leafAt), day = [1.05 + .12 * cell[0], -2.95 + .3 * cell[1] + .3, 1.4];
      st.rig.pose({ ...G, y: G.y + .35 * up, turn: G.turn - .6 * sl + .25 * sr + .35 * pick - .1 * shade, lean, squash: .2 * w * wobble(t, phai + .13, 4, 8) - .08 * shade + .12 * nod + .08 * Math.max(0, pull) + b.squash, armL: .12 + .2 * up + .1 * shade, armR: .12 + .2 * up, eyes: pick > .3 ? 'open' : pull > .2 ? 'happy' : pull < -.3 && nod < .1 ? 'effort' : st.blink(t), sway: w * (.35 * wobble(t, phai + .13, 3.5, 5) + .3 * wobble(t, set, 4, 6) + .4 * wobble(t, tuot + .1, 4, 6)) + b.sway },
        { L: { p: [px - .3, py, 1.5], k: reach }, R: reach > .01 ? { p: [px + .3, py, 1.5], k: reach } : shade > pick ? { p: [G.x + .3 - lean * 1.4, -3.2, 2.1], k: shade } : { p: day, k: pick } });
    },
    camera(t, cam) { Object.assign(cam, camAt(t)); },
  };
}

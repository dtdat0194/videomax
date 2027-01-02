// s9: the empty outlines of s1 are filled. Whole branch in flower, then time winds back to frame 0 of s1 (HOME).
import { setup, BARE, CAM, camMix, PIP_GROUND, HOME_U, HOME_PILE, homeAge, hangAt, hop } from './s1.js';
import { leafGeometry, COL } from '../props/branch.js';
export default async function (S) {
  const { THREE, kit, root, cue, from, to, seg, pulse, wobble, lerp, clamp, drift, ease: E } = S, st = await setup(S, { note: 'Minh hoạ, thời gian rút ngắn' }), lin = x => x; st.note.userData.at = [0, -5.85, 2.6];
  const leaf = kit.mesh(leafGeometry(THREE), new THREE.MeshStandardMaterial({ vertexColors: true, color: COL.leafB, side: THREE.DoubleSide, roughness: .6 })); root.add(leaf);
  const vat = cue('l14', 'vặt'), la = cue('l14', 'lá'), wake = cue('l14', 'đánh_thức'), hoa = cue('l14', 'hoa'), l15 = cue('l15', 0), ngam = cue('l15', 'ngắm'), dao = cue('l15', 'đào'), nho = cue('l15', 'nhớ'), trui = cue('l15', 'trụi');
  const open = u => wake - .06 + .44 * u, shut = u => nho + .12 + .2 * (1 - u), back = trui + .1, j0 = trui - .3, jump = hoa - .1, fl = la - .02, G0 = [1.3, -4.72, 1.6];
  const camAt = t => t < l15 + .08 ? camMix(CAM.ZERO, CAM.BLOOM, seg(t, la, wake + .1)) : t < dao ? camMix(CAM.BLOOM, CAM.FLOWERS, seg(t, l15 + .08, ngam + .12)) : camMix(CAM.FLOWERS, CAM.ZERO, seg(t, nho - .1, nho + .18)), v = new THREE.Vector3(), hand = new THREE.Vector3();
  return {
    update(t) {
      const w = st.idle(t), b = st.breath(t), C = camAt(t), rise = seg(t, wake - .05, hoa + .2, E.sine), wind = seg(t, nho + .1, nho + .52, E.inOut), k = seg(t, back, to - .03, x => 1 - (1 - x) ** 2.4);
      const bloom = u => seg(t, open(u), open(u) + .3, lin) * (1 - seg(t, shut(u), shut(u) + .2, E.sine)), fall = t < hoa ? null : t < nho + .1 ? t - hoa : Math.max(0, (nho + .1 - hoa) * (1 - seg(t, nho + .1, nho + .5, E.sine))) || null;
      st.draw(t, {
        cam: C,
        branch: { ...BARE, age: u => (t < back ? 9 : homeAge(u) + 2.8 * (1 - k)), bud: .8 * (1 - seg(t, trui - .2, trui + .04)), bloom,
          ghost: u => seg(t, from + .02 + .14 * u, from + .16 + .14 * u, E.back) * (1 + .3 * pulse(t, open(u), open(u) + .1, open(u) + .1, open(u) + .25)) * (1 - seg(t, open(u) + .12, open(u) + .3)),
          petals: fall, sway: .022 * rise * (1 - wind) + .012 * wobble(t, hoa + .1, 1.6, 2.5) * w - .05 * wobble(t, trui, 2.2, 4) * w + st.sway(t) },
        ground: { pile: lerp(1, HOME_PILE, seg(t, back, to - .05, E.sine)) }, sky: { warm: rise * (1 - wind) },
        cal: { leafAt: t < trui ? 8 : null, leafK: 1 - seg(t, trui - .2, trui - .02), from: t > la && t < trui - .05 ? 8 : null, now: t > la && t < trui - .05 ? lerp(8, 48, seg(t, la, hoa, E.sine) * (1 - seg(t, nho + .1, trui - .06))) : null,
          pulse: pulse(t, hoa - .06, hoa + .08, nho - .2, nho) * (.8 + .2 * Math.cos((t - hoa) * 6)), swing: st.swing(t) + w * .05 * wobble(t, hoa, 1.6, 2.4) + w * .05 * wobble(t, trui, 1.8, 3) },
        note: E.back(seg(t, wake - .1, wake + .12, lin)) * (1 - seg(t, nho - .06, nho + .1, E.in)),
      });
      // ---- Pip
      const P = PIP_GROUND, bend = pulse(t, from + .03, vat - .03, vat + .01, vat + .16), show = pulse(t, vat, vat + .16, fl - .06, fl), flick = pulse(t, fl - .06, fl + .06, fl + .12, fl + .34), gaze = pulse(t, wake - .16, wake, jump - .08, jump), look = pulse(t, l15 - .1, l15 + .15, nho - .05, nho + .1), breath = pulse(t, dao - .2, dao + .1, nho - .06, nho + .1, E.sine), rew = pulse(t, nho, nho + .12, j0 - .1, j0);
      const jk = clamp((t - jump) / .46), air = 4 * jk * (1 - jk), land = jump + .46;
      let pose, hands = {};
      if (t < j0) {
        const joy = pulse(t, jump - .04, jump + .1, l15 + .1, l15 + .5), crouch = pulse(t, jump - .14, jump - .03, jump - .03, jump + .05) + .9 * pulse(t, j0 - .16, j0 - .02, j0, j0 + .1);
        pose = { ...P, y: P.y + 1.05 * air, turn: P.turn + .35 * bend - .5 * flick + .15 * gaze - .1 * look - .3 * rew, lean: b.lean - .2 * bend + .16 * flick + .07 * gaze + .12 * look + .1 * breath + .05 * joy * Math.sin(t * 9), squash: b.squash + .14 * bend + .2 * crouch - .1 * air + .26 * wobble(t, land, 4, 8) - .07 * breath + .06 * wobble(t, fl + .05, 4, 8),
          armL: P.armL + .1 * show + .25 * flick + .22 * gaze + .68 * joy + .2 * look * (1 - joy), armR: P.armR + .25 * flick + .22 * gaze + .68 * joy + .2 * look * (1 - joy), eyes: t < wake - .1 ? st.blink(t) : t < jump ? 'wide' : t < nho ? 'happy' : 'wide', sway: b.sway + .4 * wobble(t, land, 3.5, 5) + .4 * wobble(t, fl, 4, 6) };
        const up = seg(t, vat + .01, vat + .18, E.out), reach = [lerp(G0[0], P.x + 1.25, up), lerp(G0[1] + .06, P.y + 1.75, up), lerp(G0[2], 1.6, up)], thr = seg(t, fl - .05, fl + .05);
        hands = { R: { p: [lerp(reach[0], P.x + .2, thr), lerp(reach[1], P.y + 2.5, thr), lerp(reach[2], .9, thr)], k: seg(t, from + .04, vat - .03) * (1 - seg(t, fl + .1, fl + .34)) } };
      } else {
        const [A, h] = hangAt(st.branch, HOME_U), q = clamp((t - j0) / (trui - j0)), sw = wobble(t, trui, 1.4, 3.2) * w;
        pose = hop({ ...P, turn: P.turn, squash: 0, eyes: 'happy' }, A, E.sine(q), .35); if (q >= 1) pose = { ...A, x: A.x + .3 * sw, lean: A.lean - .22 * sw, squash: A.squash + .14 * wobble(t, trui, 3, 6) * w, sway: .5 * sw, eyes: 'effort' };
        const g = seg(q, .6, 1, lin); pose.squash += .18 * (1 - seg(q, 0, .3)); hands = { L: { ...h.L, k: g }, R: { ...h.R, k: g } };
      }
      st.rig.pose(pose, hands);
      // ---- the leaf he picks up and flicks away
      st.pip.updateWorldMatrix(true, true); st.pip.hands[1].getWorldPosition(hand); const got = t >= vat - .03, f = Math.max(0, t - fl), turn = f * 13;
      leaf.visible = t < fl + .62; if (f > 0) { v.set(P.x + .2, P.y + 2.5, 1.1); leaf.position.set(v.x - 4.6 * f, v.y + 3.4 * f - 6 * f * f, v.z + .6 * f); } else if (got) leaf.position.set(hand.x, hand.y, hand.z + .12); else leaf.position.set(...G0);
      const u = seg(t, vat - .03, vat + .15); leaf.rotation.set(lerp(-1.35, -.05, u), 0, lerp(1.2, -.35 + .12 * Math.sin(t * 16), u) + turn); leaf.scale.setScalar(1.15 * seg(t, from, from + .1) * (1 - seg(t, fl + .45, fl + .62)) + 1e-4);
    },
    // the engine adds a slow camera roll that does not loop: ease into its value at t = 0
    camera(t, cam) { Object.assign(cam, camAt(t)); cam.roll = .004 * seg(t, back, to - .03) * (drift(0, 5, .22) - drift(t, 5, .22)); },
  };
}

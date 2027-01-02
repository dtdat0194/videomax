// s7: same buds, two skies. Camera runs left: warm, the tree flowers before the blossom on its card. Whips right: cold, the marker passes the blossom and every bud is shut.
import { setup, calEnd, onScreen, camMix, hop, CAM, BARE, BRANCH, CAL, WEATHER, TREE_L, TREE_R, CAL_HOME, NOTE_AT, PIP_SIT, PIP_GROUND, SUN_HI, SUN_LOW, CLOUD_HI, CLOUD_LOW } from './s1.js';
import { FAT, GROWN } from './s6.js';
/** label of the two what-if trees, SCREEN */
export const LABEL_AT = [0, NOTE_AT[1], NOTE_AT[2]];
/** last frame of s7 = first frame of s8 */
export const LATE = { branch: { ...BARE, seed: 3, bud: .6 }, cal: { leafAt: 8, from: 8, now: 51, tet: .35 } };
/** a second tree with its own card. draw(cam, branch, cal): skipped while it is outside the picture */
export async function neighbour(S, at) {
  const b = await S.prop('branch'), c = await S.prop('calendar'); b.position.set(...at); c.position.set(CAL_HOME.pos[0] + at[0] + 3.3, CAL_HOME.pos[1], CAL_HOME.pos[2]); S.root.add(b, c);
  return (cam, B, C) => { const on = Math.abs(at[0] + 3.5 - cam.tx) < 9.8; b.visible = c.visible = on; if (!on) return; b.set({ ...BRANCH, ...B }); c.set({ ...CAL, ...C, end: calEnd(b, c) }); };
}
/** sun (0) and cloud (1): draw(i, t, cam, [sx, sy, d], controls). Rays and wind run on global time, so they go on over a cut */
export async function weather2(S) {
  const o = [await S.prop('weather'), await S.prop('weather')]; S.root.add(...o);
  return (i, t, cam, at, c) => { o[i].visible = c.on > .003; onScreen(o[i], cam, ...at); o[i].set({ ...WEATHER, what: i ? 'cloud' : 'sun', turn: t * .6, windT: t, ...c }); };
}

export default async function (S) {
  const { cue, from, to, seg, keys, pulse, wobble, ease: E, lerp, clamp } = S, st = await setup(S, { lens: true, note: 'Minh hoạ' }), early = await neighbour(S, TREE_L), late = await neighbour(S, TREE_R), air = await weather2(S), lin = x => x;
  const som = cue('l11', 'sớm'), muon = cue('l11', 'muộn'), phai = cue('l11', 'phải'), troi = cue('l11', 'trời'), am = cue('l12', 0), bung = cue('l12', 'bung'), tet = cue('l12', 'Tết'), ret = cue('l12', 'Rét_đậm'), thi = cue('l12', 'thì#2'), lo = cue('l12', 'lỡ_hẹn');
  const a0 = am - .18, a1 = am + .24, b0 = ret - .36, b1 = ret + .05, land = from + .34, noteIn = st.note.userData.at;
  const camAt = t => (t < b0 ? camMix(CAM.ZERO, CAM.L, seg(t, a0, a1)) : camMix(CAM.L, CAM.R, seg(t, b0, b1)));
  return {
    update(t) {
      const w = st.idle(t), C = camAt(t), go = seg(t, a0, a1);
      st.note.userData.at = t < a0 ? noteIn : LABEL_AT;
      st.draw(t, {
        cam: C, branch: { ...BARE, ...FAT, sway: st.sway(t) + w * (.014 * wobble(t, land, 2.4, 4) + .012 * wobble(t, troi, 5, 5)), twitch: u => .6 * pulse(t, troi + u * .12 - .05, troi + u * .12 + .02, troi + u * .12 + .03, troi + u * .12 + .14) },
        ground: { pile: 1 }, cal: { ...GROWN, swing: st.swing(t) + w * .05 * wobble(t, from + .06, 2, 4) }, lens: FAT, lensK: 1 - seg(t, from, from + .25, E.in),
        sky: { warm: keys(t, [[som - .1, 0], [som + .15, .5], [muon - .1, .5], [muon + .12, .2], [a0, .2], [a1, 1], [b0, 1], [b1, 0]]), cold: keys(t, [[muon - .1, 0], [muon + .12, .3], [a0, .3], [a1, 0], [b0, 0], [b1, 1]]) },
        note: t < a0 ? 1 - seg(t, from, from + .2, E.in) : seg(t, am, am + .2, E.back),
      });
      // sun: in from the left, then low over the left tree (a little lower than SUN_LOW, clear of BUNG), stays there. cloud: in from the right, waits low over the right tree
      const sunIn = seg(t, som - .2, som + .06, E.back), cldIn = seg(t, muon - .2, muon + .06, E.back), bob = .07 * Math.sin(t * 3.1), R = t > a1;
      air(0, t, t < b0 ? C : CAM.L, [lerp(SUN_HI[0] - 5 * (1 - sunIn), SUN_LOW[0] - .2, go), lerp(SUN_HI[1] - 1.5 * (1 - sunIn), SUN_LOW[1] - .3, go) + bob, SUN_HI[2]], { on: t > som - .2 && t < b1 ? 1 : 0 });
      air(1, t, R ? CAM.R : CAM.ZERO, R ? [CLOUD_LOW[0], CLOUD_LOW[1] + bob * w, CLOUD_LOW[2]] : [CLOUD_HI[0] + 5 * (1 - cldIn), CLOUD_HI[1] - 1.5 * (1 - cldIn) - bob, CLOUD_HI[2]], { on: t > muon - .2 ? 1 : 0, wind: seg(t, b0, b1) });
      // left tree: everything opens at once, well before the blossom on the card: empty days stay visible between them
      const t0 = bung - .14; early(C, { ...BARE, seed: 2, ...FAT, bloom: u => seg(t, t0 + u * .1, t0 + u * .1 + .2, lin) * (1 + .1 * pulse(t, bung + .06, bung + .12, bung + .12, bung + .3)), petals: t > tet - .1 ? t - tet + .1 : null, sway: .018 * wobble(t, bung - .04, 2.6, 4) + .008 * Math.sin(t * 2.9) },
        { ...GROWN, now: keys(t, [[a1 - .1, 38], [bung, 39, E.sine]]), pulse: pulse(t, tet - .12, tet + .02, tet + .1, b0 + .1), swing: .04 * wobble(t, bung, 2, 4) });
      // right tree: shivers, shuts, the days run past the blossom
      const sh = pulse(t, b1 - .1, b1 + .05, to - .3, to - .03); late(C, { ...LATE.branch, bud: lerp(.8, .6, seg(t, thi - .1, thi + .2, E.sine)), twitch: u => sh * .45 * Math.sin(t * 46 + u * 40), sway: sh * (.007 * Math.sin(t * 31) + .008 * Math.sin(t * 4)) + .02 * w * wobble(t, b1 - .04, 2.2, 5) },
        { ...LATE.cal, now: keys(t, [[thi - .08, 38], [lo, 48, E.sine], [lo + .1, 51, E.out]]), tet: 1 - .65 * seg(t, lo, lo + .12), swing: sh * .03 * Math.sin(t * 5) });
      // Pip: off the card, left, right, up. The two trees play without him
      const k = clamp((t - from - .03) / (land - from - .03)), p = hop(PIP_SIT, PIP_GROUND, k, .7), b = st.breath(t), L = pulse(t, som - .08, som + .06, muon - .14, muon), Rr = pulse(t, muon - .08, muon + .06, phai, phai + .14), up = pulse(t, troi - .22, troi, a1, a1 + .1);
      st.pip.visible = Math.abs(C.tx) < 7.5;
      st.rig.pose({ ...p, turn: p.turn - .75 * L + .4 * Rr - .2 * up, lean: p.lean + .12 * L - .12 * Rr + b.lean, squash: p.squash + .28 * wobble(t, land, 4, 8) - .1 * up + b.squash, armL: p.armL + .28 * up + .12 * L, armR: p.armR + .28 * up + .12 * Rr, eyes: k < .15 ? 'open' : k < 1 ? 'happy' : up > .4 || L > .5 || Rr > .5 ? 'wide' : st.blink(t), sway: .4 * wobble(t, land, 3.5, 5) + .3 * wobble(t, troi, 3.5, 5) + b.sway });
    },
    camera(t, cam) { Object.assign(cam, camAt(t)); },
  };
}

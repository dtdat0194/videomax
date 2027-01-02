// s9: a fresh sheet, the dull corner, and the twin it once had. Last frame = frame 0 of s1 (HOME).
import { pipRig, FOIL, HOME, BENCH, hang, grip } from './s1.js';
import { BOX } from './s8.js';
export default async function (S) {
  const { root, kit, cue, from, to, seg, keys, pulse, ease, wobble, lerp, clamp } = S, E = ease, D = Math.PI / 180;
  const bench = await S.prop('bench'), roll = await S.prop('roll'), box = await S.prop('box'), foil = await S.prop('foil'), twin = await S.prop('foil'), pip = kit.mascot(), rig = pipRig(S, pip);
  bench.position.y = -4.4; roll.position.set(0, .55, 0); root.add(bench, roll, box, foil, twin, pip);
  const sau = cue('l15', 'sau'), xe = cue('l15', 'xé'), nhin = cue('l15', 'nhìn'), mat = cue('l15', 'mặt'), mo = cue('l15', 'mờ'), nhe = cue('l15', 'nhé'), no = cue('l15', 'nó'), co = cue('l15', 'có'), doi = cue('l15', 'đôi'), end = cue('l15', 'end');
  const g0 = from + .02, g1 = xe - .01, dn = xe + .32, lift0 = end + .12, rest = to - .1, PX = HOME.pip.x, HX = 2.3;
  return {
    update(t) {
      const quiet = 1 - seg(t, rest - .3, rest, E.sine);
      const k = clamp((t - from) / .24), bx = -9.5 * k * k + .12 * pulse(t, from, from + .03, from + .03, from + .07); box.visible = k < 1; box.position.set(BOX.x + bx, -4.4, 0); box.rotation.z = .05 * k; box.set({ turn: Math.PI, tongue: 1 - seg(t, from, from + .12, E.in), mark: 1 - seg(t, from, from + .1), squash: 0 });
      bench.set({ ...BENCH });
      const rise = seg(t, from + .02, from + .25, E.out), drop = -7 * (1 - rise);
      // ---- sheet
      const h = keys(t, [[sau - .06, .06], [sau + .04, .3, E.out], [xe - .02, .3], [dn, HOME_H, E.inOut]]), fold = keys(t, [[mat - .1, 0], [mo + .03, 4.0, E.back], [lift0, 4.0], [rest, HOME.fold, E.inOut]]) + .07 * Math.sin((t - mo) * 6) * pulse(t, mo + .15, mo + .3, co - .1, doi);
      const sw = seg(t, dn, dn + .05), rx = quiet * D * (sw * 1.6 * Math.sin((t - dn) * 5) + 3 * wobble(t, dn, 2.6, 5)), rz = quiet * D * (sw * .5 * Math.sin((t - dn) * 3.9) + 1.4 * wobble(t, dn, 3, 6) + 1.2 * wobble(t, mo + .02, 3, 7));
      const lift = (x, y) => { const d = .5 - y / h; return quiet * d * (sw * .05 * Math.sin(x * 1.3 + t * 5) + .22 * wobble(t, dn - .02, 3.4, 6) * Math.cos(x * .8) + .12 * wobble(t, mo + .02, 4, 6) * Math.cos(x) + .10 * wobble(t, doi, 4, 7)); };
      foil.visible = rise > .97; hang(foil, h, HOME.top + drop, rx, rz);
      foil.set({ ...FOIL, h, fold: fold < .02 ? 0 : Math.min(fold, h), lift, sweep: seg(t, xe + .2, xe + .62, E.sine), glowB: .28 * pulse(t, nhe - .06, nhe + .06, nhe + .1, nhe + .34, E.sine) + .6 * pulse(t, doi - .03, doi + .04, doi + .14, doi + .5, E.sine) });
      roll.set({ rise, spin: (h - HOME_H) / .62 + .05 * quiet * sw * Math.sin(t * 4.4) });
      // ---- the twin
      const o = keys(t, [[no - .06, [3.4, -.1, .28]], [no + .2, [1.6, -.3, .28], E.out], [co - .12, [1.35, -.26, .28], E.sine], [doi - .01, [0, 0, .25], E.inOut], [lift0 - .03, [0, 0, .25]], [rest - .05, [1.1, .5, .6], E.sine]]), ga = seg(t, no - .06, no + .14) * (1 - seg(t, lift0, rest - .06, E.sine));
      twin.visible = ga > .002; hang(twin, HOME_H, HOME.top, rx, rz, o[0], o[2]); twin.position.y += o[1] + .05 * Math.sin((t - no) * 7) * (1 - seg(t, co, doi)); twin.set({ ...FOIL, h: HOME_H, fold, lift, ghostFrom: -FOIL.w / 2, dashW: .07 + .06 * pulse(t, doi - .03, doi + .04, doi + .1, doi + .35), ghostA: ga });
      // ---- Pip: jump, hang on the edge, ride it down, step to the corner
      if (t < dn) {
        const j = clamp((t - g0) / (g1 - g0)), crouch = pulse(t, from, g0 + .03, g0 + .03, g0 + .09), edge = HOME.top + drop * 0 - h, hangY = edge - 1.75, up = lerp(-4.4, hangY, 1 - (1 - j) ** 2), y = t < g1 ? up : Math.max(-4.4, hangY + .0), gk = seg(t, g1 - .07, g1), off = 1 - seg(t, dn - .06, dn);
        const q = seg(t, from, from + .1), P = BOX.pip;
        rig.pose({ x: lerp(P.x, HX, E.sine(j)), y, z: lerp(P.z, 1, j), s: .9, turn: lerp(P.turn, -.1, q), lean: .10 * Math.sin(Math.PI * j) + .1 * Math.sin((t - g1) * 16) * (t > g1) * off, squash: .16 * crouch - .12 * Math.sin(Math.PI * j) - .05 * (t > g1) * off, armL: lerp(.5, .9, q), armR: lerp(.12, .9, q), eyes: t < g1 ? 'open' : 'effort', sway: -.3 * Math.sin(Math.PI * j) + .4 * seg(t, g1, g1 + .1) * off },
          { L: t < from + .05 ? { p: [BOX.L.p[0] + bx * .3, BOX.L.p[1], BOX.L.p[2]], k: 1 - seg(t, from, from + .05) } : { p: [HX - .5, edge + .05, .8], k: gk * off }, R: { p: [HX + .5, edge + .05, .8], k: gk * off } });
      } else {
        const P = HOME.pip, step = seg(t, dn + .08, nhin - .02, E.sine), pull = clamp(fold - 3, 0, 1.3), x = lerp(HX, PX, step) - .62 * pull, g = seg(t, nhin - .1, nhin + .03, E.out), us = pulse(t, nhin - .05, nhin + .08, mat - .06, mat + .06), nod = pulse(t, nhe - .03, nhe + .07, nhe + .1, nhe + .22), see = pulse(t, no - .03, no + .1, co - .05, doi), joy = pulse(t, doi - .02, doi + .08, lift0, lift0 + .25), hopY = .34 * Math.sin(Math.PI * clamp((t - doi + .02) / .24)), hs = .22 * Math.sin(Math.PI * clamp((t - dn - .08) / (nhin - .1 - dn)));
        rig.pose({ ...P, x, y: P.y + hs + hopY, turn: P.turn - .1 * (t > mat ? pulse(t, mat, mo, no - .1, no) : 0) + .3 * us + .6 * see - .05 * joy, lean: quiet * .03 * Math.sin(t * 5) + .12 * pulse(t, mat - .05, mo, mo + .06, mo + .3) - .08 * see + .1 * nod, squash: .24 * wobble(t, dn, 4, 8) + .14 * nod + .12 * wobble(t, mo + .02, 4, 8) + .2 * wobble(t, doi + .22, 4, 9) * quiet + .014 * Math.sin(t * 7) * quiet,
          armL: lerp(.6, .12, step), armR: P.armR + .5 * (1 - seg(t, dn, dn + .2)) + .28 * see + .65 * joy, eyes: t > mat - .08 && t < mo + .06 ? 'effort' : t > no && t < co + .05 ? 'wide' : t > doi - .02 && t < rest - .12 ? 'happy' : 'open', sway: quiet * (.5 * wobble(t, dn, 3.5, 5) + .4 * wobble(t, mo, 4, 6) + .4 * wobble(t, no, 4, 6) + .5 * wobble(t, doi, 4, 5) + .06 * Math.sin(t * 5)) },
          { L: { p: grip(t < mat - .1 ? .6 : Math.max(.6, fold), x, P.y + hs + hopY), k: g } });
      }
    },
  };
}
const HOME_H = 4.65;

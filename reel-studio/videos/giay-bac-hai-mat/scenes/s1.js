// s1 HOOK: one hanging sheet, two faces. Then it comes off the roll and Pip flips it between two empty potato places.
// Shared with s9 (and s2): pipRig, FOIL, HOME, HAND, hang, grip.

/** Pip with reach: rig.pose(poseArgs, {L:{p:[x,y,z],k}, R:{...}}) aims a hand at a world point (k 0..1). Pure. */
export function pipRig(S, pip) {
  const { THREE } = S, arms = pip.hands.map(h => h.parent), v = new THREE.Vector3(), D = new THREE.Vector3(0, -1, 0), q = new THREE.Quaternion();
  return { pose(o, { L, R } = {}) {
    arms.forEach(a => { a.rotation.set(0, 0, 0); a.scale.set(1, 1, 1); }); pip.pose(o);
    [L, R].forEach((r, i) => { if (!r || r.k <= 0) return; pip.updateWorldMatrix(true, true); const a = arms[i]; v.set(...r.p); a.parent.worldToLocal(v).sub(a.position); const len = v.length(); q.setFromUnitVectors(D, v.divideScalar(len)); a.quaternion.slerp(q, r.k); a.scale.y = 1 + (S.clamp(len / .5, .7, 2.8) - 1) * r.k; });
  } };
}
/** every control of the foil: spread it into each set() call, frames render out of order */
export const FOIL = { w: 6.2, h: 4.65, thick: .04, lift: null, fold: 0, raw: 0, done: null, hills: 0, glowF: 0, glowB: 0, sweep: 0, pipX: null, pipY: null, tear: null, ghostFrom: null, dashW: .07, ghostA: 1 };
export const POT = { inside: 'shiny', frame: 1, solid: 0, body: 0, drop: 0, wrap: null, squash: 0, hot: 0, thermo: 0, level: 0, pulse: 0, phase: 0 };
export const HOME = { fold: 3, top: .55, z: .64, pip: { x: 2.75, y: -4.4, z: 1, s: .9, turn: -.25, lean: 0, squash: 0, armL: .12, armR: .12, eyes: 'open' } };
/** last frame of s1: sheet centre, Pip, and where the two hands hold the lower edge */
export const HAND = { w: 3.6, h: 3, pos: [0, -.95, .64], pip: { x: 0, y: -4.4, z: -.3, s: .9, turn: 0, lean: 0, squash: 0, armL: .9, armR: .9, eyes: 'open' }, L: { p: [-1, -2.45, .7], k: 1 }, R: { p: [1, -2.45, .7], k: 1 } };
export const BENCH = { steel: 0, rise: 0, gap: .5, run: 0, flash: 0, contact: 0, heat: 0, tagL: 0, tagR: 0, shake: 0 };
/** hang a sheet of height h from its top edge (world y top), rx rz = swing about that edge */
export function hang(o, h, top = HOME.top, rx = 0, rz = 0, dx = 0, dz = 0) { o.rotation.set(rx, 0, rz); o.position.set(dx + Math.sin(rz) * h / 2, top - Math.cos(rx) * Math.cos(rz) * h / 2, HOME.z + dz - Math.sin(rx) * h / 2); }
/** point on the turned edge that is nearest to Pip's left shoulder, for a sheet of 6.2 x 4.65 at HOME */
export function grip(fold, x, y = -4.4, s = .9) { const sx = x - .76 * s, sy = y + 1.1 * s, c = -4.1 - (3.1 - fold), X = Math.min(3.05, Math.max(3.15 - fold, (sx + sy - c) / 2)); return [X - .12, X + c + .12, .98]; }

export default async function (S) {
  const { root, kit, cue, from, to, seg, keys, pulse, ease, wobble, drift, lerp, clamp } = S, E = ease, D = Math.PI / 180;
  const bench = await S.prop('bench'), roll = await S.prop('roll'), foil = await S.prop('foil'), pots = [await S.prop('potato'), await S.prop('potato')], pip = kit.mascot(), rig = pipRig(S, pip);
  bench.position.y = -4.4; roll.position.set(0, .55, 0); pots.forEach((p, i) => p.position.set(i ? 2.8 : -2.8, -4.4, 0)); root.add(bench, roll, foil, ...pots, pip);
  const to1 = cue('l1', 'tờ'), bac = cue('l1', 'bạc'), mat = cue('l1', 'mặt'), bong = cue('l1', 'bóng'), mo = cue('l1', 'mờ'), zip = cue('l2', 0), kh = cue('l2', 'khoai'), land = cue('l2', 'nướng'), mat2 = cue('l2', 'mặt'), nao = cue('l2', 'nào'), trong = cue('l2', 'trong');
  const off = zip + .3, j0 = zip + .08;
  return {
    update(t) {
      const on = 1 - seg(t, zip - .04, off - .06, E.sine), z = seg(t, zip - .02, off, E.inOut), end = 1 - seg(t, to - .22, to - .02), breathe = seg(t, 0, .25, E.sine);
      // ---- sheet
      const fold = Math.max(0, keys(t, [[0, 3], [to1 + .05, 3.15, E.sine], [bac - .1, 3, E.sine], [bac + .06, 2.45, E.out], [bac + .26, 3, E.back], [mo - .14, 3], [mo - .04, 2.85, E.sine], [mo + .1, 3.6, E.back], [zip - .03, 3.55], [off - .1, 0, E.inOut]]) + .05 * Math.sin((t - bong) * 9) * pulse(t, bong, bong + .1, mo - .25, mo - .14));
      const w = lerp(6.2, HAND.w, z), h = lerp(4.65, HAND.h, z), rx = on * 1.5 * D * Math.sin(t * 4.4), rz = on * (.55 * D * Math.sin(t * 3.7) + 1.6 * D * wobble(t, mo + .02, 3, 7) + .8 * D * wobble(t, to1, 3.5, 6));
      const wave = (t - to1 + .02) * 3.2, lift = (x, y) => { const d = .5 - y / h; return d * (.12 * Math.exp(-(((d - wave) / .2) ** 2)) * (wave > 0 ? 1.6 : 0) * on + .05 * breathe * on * Math.sin(x * 1.3 + t * 5) + .10 * wobble(t, mo + .02, 4, 6) * on * Math.cos(x)) + (1 - on) * end * (.05 * Math.sin(x * 2 - t * 9) * (.6 + .4 * Math.sin(t * 5)) + .22 * wobble(t, nao + .15, 4, 9) * x / 1.8 + .22 * wobble(t, trong + .15, 4, 9) * x / 1.8); };
      foil.set({ ...FOIL, w, h, fold: fold < .02 ? 0 : fold, lift, sweep: seg(t, bong - .04, bong + .42, E.sine), pipX: t > mat - .12 && t < zip ? lerp(1.2, -1.35, seg(t, mat - .1, mat + .16, E.back)) : null, pipY: t > mat - .12 && t < zip ? -2.3 + .07 * Math.sin(t * 8) : null });
      // flip between the two places
      const sx = keys(t, [[mat2 - .14, 0], [mat2 + .06, -.5, E.back], [nao - .1, -.5], [nao + .18, .5, E.back], [trong - .12, .5], [trong + .2, 0, E.back]]), tilt = keys(t, [[mat2 - .14, 0], [mat2 + .06, 6, E.back], [nao - .1, 6], [nao + .18, -6, E.back], [trong - .12, -6], [trong + .2, 0, E.back]]) * D + .012 * Math.sin((t - land) * 7) * seg(t, land, land + .1) * end;
      const ry = t > trong + .21 ? 0 : keys(t, [[nao - .12, 0], [nao + .16, Math.PI, E.inOut], [trong - .14, Math.PI], [trong + .16, 2 * Math.PI, E.inOut]]);
      if (z < 1) { hang(foil, h, lerp(HOME.top, HAND.pos[1] + 1.5, z), rx, rz); } else foil.rotation.set(0, ry, tilt);
      const toss = .55 * 4 * clamp((t - zip - .1) / (land - zip - .1)) * (1 - clamp((t - zip - .1) / (land - zip - .1))), dip = -.16 * wobble(t, land, 3.5, 9) * end + .035 * Math.sin((t - land) * 8) * seg(t, land, land + .15) * end, hop = .18 * (pulse(t, nao - .12, nao + .02, nao + .02, nao + .18) + pulse(t, trong - .14, trong, trong, trong + .17));
      if (z < 1) foil.position.y += toss; else foil.position.set(sx, HAND.pos[1] + toss + dip + hop, HAND.pos[2]);
      // ---- places, bench, roll
      const fr = [seg(t, kh - .06, kh + .28, E.sine), seg(t, kh + .04, kh + .38, E.sine)], pu = [pulse(t, mat2 - .04, mat2 + .05, mat2 + .1, mat2 + .24), pulse(t, nao, nao + .09, nao + .16, nao + .32)];
      pots.forEach((p, i) => p.set({ ...POT, inside: i ? 'dull' : 'shiny', frame: fr[i], pulse: pu[i] }));
      bench.set({ ...BENCH, tagL: seg(t, land - .06, land + .14, E.back), tagR: seg(t, land + .02, land + .22, E.back) });
      roll.set({ spin: .6 * seg(t, zip - .02, zip + .2, E.out) + .05 * on * (Math.sin(t * 4.4) + .8 * wobble(t, to1, 3, 6)), rise: 1 - seg(t, zip + .02, zip + .37, E.in) });
      // ---- Pip
      if (t < j0) {
        const P = HOME.pip, lk = pulse(t, mat - .12, mat + .05, mo - .2, mo - .05), pull = pulse(t, mo - .05, mo + .1, zip - .1, zip), x = P.x - .35 * pull + .05 * lk, up = .5 * pulse(t, mo - .14, mo - .05, mo - .05, mo + .06);
        rig.pose({ ...P, x, y: P.y + .16 * up, turn: P.turn - .45 * lk - .25 * pulse(t, mo + .2, mo + .28, zip - .08, zip), lean: -.14 * lk + .05 * Math.sin(t * 4.4) * breathe + .15 * pulse(t, mo, mo + .1, mo + .16, mo + .3), squash: .12 * wobble(t, to1 - .02, 4, 7) + .10 * wobble(t, bac - .03, 5, 8) + .1 * wobble(t, mo, 4, 7) + .12 * seg(t, zip, j0) + .012 * Math.sin(t * 7) * breathe,
          armR: .12 + .25 * lk + .1 * pulse(t, mo - .05, mo + .05, mo + .2, mo + .4) + .2 * seg(t, zip, j0), eyes: t > bong - .02 && t < bong + .4 ? 'wide' : t > mo - .12 && t < mo + .08 ? 'effort' : 'open', sway: .3 * wobble(t, to1, 3, 5) + .35 * wobble(t, bong, 3, 5) + .4 * wobble(t, mo, 4, 5) + .08 * Math.sin(t * 5) * breathe }, { L: { p: grip(fold, x), k: 1 - seg(t, zip - .02, zip + .05) } });
      } else {
        const P = HAND.pip, k = clamp((t - j0) / (land - j0)), air = Math.sin(Math.PI * k), c = Math.cos(tilt), s = Math.sin(tilt), half = Math.max(.35, Math.abs(Math.cos(ry))), fx = foil.position.x, fy = foil.position.y, held = seg(t, land - .1, land, E.out);
        const shrug = pulse(t, trong + .1, trong + .2, to - .2, to - .05), pt = i => [fx + i * half * c + 1.5 * s, fy + i * half * s - 1.5 * c, .7];
        rig.pose({ ...P, x: lerp(HOME.pip.x - .3, 0, E.sine(k)) + .15 * sx * (t > land), y: -4.4 + .75 * air + .6 * hop, z: lerp(HOME.pip.z, P.z, seg(k, 0, .35)), turn: -.5 * air - .5 * pulse(t, mat2 - .1, mat2 + .04, nao - .1, nao + .04) + .5 * pulse(t, nao - .02, nao + .12, trong - .12, trong), lean: .12 * air + .5 * tilt,
          squash: .2 * (1 - seg(t, j0, j0 + .08)) - .08 * air + .26 * wobble(t, land, 4, 9) * end + .12 * wobble(t, nao + .12, 4, 9) * end * (t < trong) + .14 * wobble(t, trong + .14, 4, 9) * end + .06 * shrug + .015 * Math.sin(t * 7) * end, armL: lerp(.25 + .5 * air, .9, held), armR: lerp(.25 + .5 * air, .9, held),
          eyes: t > trong + .05 && t < to - .14 ? 'wide' : t > nao && t < nao + .2 ? 'wide' : 'open', sway: end * (.4 * wobble(t, land, 3.5, 5) - .4 * wobble(t, mat2, 4, 6) + .4 * wobble(t, nao, 4, 6) + .3 * wobble(t, trong, 4, 6)) }, { L: { p: pt(-1), k: held }, R: { p: pt(1), k: held } });
      }
    },
  };
}

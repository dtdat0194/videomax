// s7 payoff: same slow-motion hit as s4, but the ring reaches the top, comes back and kicks the used cell up. Then the real-speed bounce.
import { drop, bouncePush, seatSink } from './s1.js';   // the hook's own drop and camera, so the payoff bounce is identical
export default async function (S) {
  const { root, kit, cue, from, to, seg, keys, pulse, ease, wobble, drift, lerp, clamp, bounceHeight } = S, E = ease;
  const slab = await S.prop('slab'), fresh = await S.prop('cell'), used = await S.prop('cell'), pip = kit.mascot(); slab.position.y = -4.6; root.add(slab, fresh, used, pip);
  const glowT = kit.tex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const d = i / 12; r.addColorStop(d, `rgba(255,255,255,${Math.exp(-d * d * 5) * (1 - d * d)})`); } g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const flash = (c, k) => { const m = new S.THREE.Mesh(new S.THREE.PlaneGeometry(1, 1), kit.mat.glow(c, k, { map: glowT, transparent: true, depthWrite: false })); m.renderOrder = 12; root.add(m); return m; };
  const topA = flash('#bff6ff', 1.6), topB = flash('#ffffff', 2.4), baseA = flash('#bff6ff', 1.6), baseB = flash('#ffffff', 2.4);
  const sparks = [...Array(10)].map((_, i) => { const m = new S.THREE.Mesh(new S.THREE.CapsuleGeometry(.022, .2, 4, 8), kit.mat.glow('#d9fbff', 2, { transparent: true })); m.renderOrder = 13; root.add(m); return m; });
  const trail = [1, 2, 3, 4, 5].map(i => { const m = new S.THREE.Mesh(new S.THREE.TorusGeometry(.745, .016, 6, 64), kit.mat.glow('#7fe6ff', 1.5, { transparent: true, depthWrite: false })); m.rotation.x = Math.PI / 2; m.renderOrder = 8; m.userData.i = i; root.add(m); return m; });   // where the ring just was: shows its direction in any still
  const rel1 = cue('l12', 'drop'), hit1 = rel1 + .258, go = cue('l13', 'block'), top = cue('l13', 'less'), down = cue('l13', 'more'), back = cue('l13', 'back'), hit2 = cue('l14', 'bounce'), rel2 = hit2 - .258;
  const REST = [.66, .66, .66], bounce = t => bounceHeight(t, rel2, 4, REST, 120).y;
  const base = t => t < rel1 ? keys(t, [[from, 4], [from + .13, 4.15, E.out], [rel1, 4, E.sine]]) : t < hit1 ? bounceHeight(t, rel1, 4, REST, 120).y : t < back ? 0
    : t < rel2 ? keys(t, [[back, 0], [back + .12, .5, E.out], [back + .16, .5], [rel2 - .07, 4.08, E.inOut], [rel2, 4, E.sine]]) : bounce(t);
  const seat = t => t < hit1 ? 5.5 + (base(t) - 4) * (t < rel1) : t < back ? keys(t, [[hit1, 5.5], [hit1 + .34, 1.38, E.inOut], [hit1 + .46, 1.5, E.sine]]) : t < rel2 ? 1.5 + lerp(base(t - .03), base(t), seg(t, back + .05, back + .12)) * (t > back + .03) : 5.5 - seatSink(S, t, hit2);
  const wave = t => keys(t, [[hit1, 0], [go, .05, E.out], [top, 1, E.sine], [down, .97, E.linear], [back, 0, k => k * k * (1.6 - .6 * k)]]);
  const pushK = t => pulse(t, hit1, hit1 + .4, back + .1, back + .42), BRACE = t => pulse(t, hit1 + .1, hit1 + .45, back + .02, back + .1);
  return {
    update(t) {
      const U = drop(S, t, hit2, REST), idle = seg(t, from, from + .3, E.sine) * (1 - seg(t, to - .3, to, E.sine)), b = base(t), w = wave(t), slow = t >= hit1 && t < back;
      const dip = slow ? seg(t, hit1, hit1 + .04, E.out) * (1 - .8 * seg(t, go, top)) : t < hit2 ? .2 * (1 - seg(t, back, back + .06)) * (t >= back) : U.dip;
      const low = .06 * dip * clamp(1 - b * 8);
      slab.set({ seat: seat(t), tagL: 1, tagR: 1 + .3 * pulse(t, hit2, hit2 + .07, hit2 + .15, hit2 + .4), markL: .21, markR: U.mark, shadowL: 0, shadowR: b, dip });
      fresh.position.set(-2, -4.6 - .06 * dip, 0);
      used.position.set(2, -4.6 + b - low, 0); used.rotation.z = .012 * wobble(t, from + .05, 3, 6) * (t < rel1);
      // slow part: hard squash at the hit, column flexes back as one body while the ring climbs, stretches when it hits the top
      const sq = slow ? keys(t, [[hit1, 0], [hit1 + .035, 1, E.out], [go, .8, E.sine], [top, -.15], [top + .07, -.5, E.out], [down, .15, E.sine], [back, .9, E.in]]) : t < hit1 ? 0: t < rel2 ? .9 * (1 - seg(t, back, back + .08, E.out)) - .5 * pulse(t, back, back + .06, back + .1, back + .3) : U.squash;
      const waveI = t < hit1 ? 0 : t < back ? keys(t, [[hit1, 0], [hit1 + .05, 1, E.out], [top, .88, E.linear], [back, .8, E.linear]]) * (1 + .12 * Math.sin((t - hit1) * 30) * (1 - seg(t, go, go + .1))) : .8 * (1 - seg(t, back, back + .14));
      used.set({ see: .85 * (1 - seg(t, back + .12, back + .42)), ox: 1, stiff: 1, slip: 0, wave: w, waveI, squash: sq });
      trail.forEach(m => { const i = m.userData.i, w1 = wave(t - .045 * i), o = slow ? clamp(Math.abs(w - w1) * 9) * (.62 - .1 * i) : 0; m.visible = o > .01; m.material.opacity = o; m.position.set(2, -4.6 - low + (.1 + w1 * 4.55) * (1 - .06 * sq), 0); });
      const fl = (m, y, k, sx, sy) => { m.visible = k > .01; m.position.set(2, y, .9); m.scale.set(sx, sy, 1); m.material.opacity = clamp(k); };
      const kT = pulse(t, top - .03, top + .03, top + .06, top + .42, E.sine), eT = seg(t, top - .03, top + .2, E.out), yT = .33, kB = pulse(t, back - .03, back + .02, back + .05, back + .32, E.sine), eB = seg(t, back - .03, back + .16, E.out);
      fl(topA, yT, .75 * kT, 2 + 2.2 * eT, 1.6 + 1.2 * eT); fl(topB, yT, kT, 1.5 + .9 * eT, .5 + .2 * eT); fl(baseA, -4.55, .8 * kB, 2.4 + 2.8 * eB, 1.2 + .6 * eB); fl(baseB, -4.55, kB, 1.9 + 1.6 * eB, .34);
      sparks.forEach((m, i) => { const up = i < 5, t0 = up ? top : back, k = seg(t, t0, t0 + .26, E.out), n = up ? i - 2 : (i - 7), a = up ? n * .5 : Math.sign(n || (i % 2 ? 1 : -1)) * (1.15 + .2 * Math.abs(n)), r = (up ? .55 : .85) + k * (up ? .75 : .8); m.visible = t > t0 && k < 1 && !(n === 0 && !up); m.position.set(2 + Math.sin(a) * r, (up ? .05 : -4.62) + Math.cos(a) * r, .95); m.rotation.z = -a; m.scale.setScalar(1.25 * (1 - k * k)); });

      // Pip
      const pop = t >= hit2 && t < hit2 + .35 ? 1 * ((t - hit2) / .35) * (1 - (t - hit2) / .35) : 0, s0 = seat(t), vs = s0 - seat(t - .05), br = BRACE(t), land = hit2 + .35;
      const held = 1 - seg(t, rel1, rel1 + .08, E.out), grab = seg(t, back - .03, back + .06, E.out), open2 = seg(t, rel2, rel2 + .08, E.out);
      let armR = t < back - .03 ? lerp(.5, .72, 1 - held) - .36 * br + .1 * br * w : t < rel2 ? lerp(.46, .5, grab) : .5 + .22 * open2 + .1 * pulse(t, hit2, hit2 + .06, hit2 + .25, hit2 + .4) - .6 * seg(t, land, land + .3);
      let armL = .12 + clamp(-vs * .55, -.05, .5) + .22 * br * (.4 + .6 * w) + .3 * pulse(t, top, top + .06, top + .16, down) + .7 * pulse(t, hit2, hit2 + .07, land, land + .25) + .1 * pulse(t, from, from + .1, rel1, rel1 + .15);
      armR = t > land + .3 ? .12 : armR;
      const look = pulse(t, rel1 + .02, rel1 + .12, back - .02, back + .1), look2 = pulse(t, rel2 + .05, hit2 - .03, hit2 + .42, to - .1);
      const squash = .1 * pulse(t, from, from + .06, from + .07, from + .2) + .2 * wobble(t, hit1 + .36, 3.2, 9) + br * (.15 - .27 * w) - .08 * pulse(t, top, top + .05, top + .1, top + .3) + .12 * pulse(t, back - .08, back, back + .03, back + .12) - .12 * pulse(t, back + .14, back + .25, back + .32, rel2) + .1 * wobble(t, rel2 - .07, 5, 12) * (t < hit2) + .03 * pulse(t, hit2, hit2 + .05, hit2 + .2, land) + .3 * wobble(t, land, 4, 11) * (1 - seg(t, to - .15, to));
      const eyes = t < hit1 - .1 ? 'open' : t < hit1 + .4 ? 'wide' : t < top - .1 ? 'open' : t < back ? 'wide' : t < back + .16 ? 'effort' : t < hit2 ? 'open' : t < hit2 + .12 ? 'wide' : t < to - .14 ? 'happy' : 'open';
      pip.pose({ y: -4.6 + s0 + pop, turn: .5 * look + .35 * look2 + .05 * idle * drift(t, 3), lean: -.1 * br * (.6 + .4 * w) + .16 * pulse(t, top, top + .06, top + .12, down) * br - .06 * look2 + .05 * pulse(t, from, from + .1, rel1, rel1 + .1) + .012 * idle * drift(t, 1, .6), squash, armL, armR, eyes,
        sway: .5 * wobble(t, hit1 + .36, 4, 6) + .45 * wobble(t, top, 5, 6) + .4 * wobble(t, back + .03, 5, 7) * (t < rel2) + .55 * wobble(t, land - .02, 4.5, 7) * (1 - seg(t, to - .15, to)) + .25 * wobble(t, from + .06, 5, 8) + .05 * idle * drift(t, 2, .8) });
    },
    camera(t, cam) { const k = pushK(t), c = seg(t, hit1 + .3, back, E.linear);
      cam.zoom = lerp(1, 1.7 + .07 * c, k); cam.tx = 1.06 * k; cam.ty = -1.75 * k; cam.x = .03 * k * drift(t, 5, .5) + .05 * k * wobble(t, top, 11, 14);
      cam.y = .05 * wobble(t, hit1, 11, 16); bouncePush(S, t, hit2, cam, 1); },
  };
}

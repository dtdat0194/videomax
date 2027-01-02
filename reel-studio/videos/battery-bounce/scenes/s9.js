// s9: the half-used cell still works: Pip's antenna is lit for exactly as long as the hand is on it. Then both go back up: last frame = frame 0 of s1.
import { pipRig } from './s1.js';
import { ROW } from './s8.js';
export default async function (S) {
  const { THREE, root, kit, P, cue, from, to, seg, keys, pulse, ease, wobble, drift, lerp, clamp } = S, E = ease;
  const { X, H, LV } = ROW, N = [0, 1, 2], TALL = 5 * ROW.S, G = 120;   // 0 full, 1 half (the saved one), 2 empty
  const slab = await S.prop('slab'), pip = kit.mascot(), rig = pipRig(S, pip), cells = [], gauges = [], blobs = []; slab.position.y = -4.6; root.add(slab, pip);
  for (const i of N) { cells.push(await S.prop('cell')); gauges.push(await S.prop('gauge')); const b = kit.blob(1, 1); b.rotation.x = -Math.PI / 2; b.renderOrder = 1; blobs.push(b); root.add(cells[i], gauges[i], b); }
  const glowT = kit.tex(128, 128, g => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const d = i / 12; r.addColorStop(d, `rgba(255,255,255,${Math.exp(-d * d * 4) * (1 - d * d)})`); } g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
  const disc = (c, k, d) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(d, d), kit.mat.glow(c, k, { map: glowT, transparent: true, depthWrite: false })); m.renderOrder = 12; return m; };
  // the lamp sits on the antenna ball, so it follows every move of Pip
  const lamp = new THREE.Group(), bulb = new THREE.Mesh(new THREE.SphereGeometry(.2, 24, 16), kit.mat.glow('#ffe3a0', 1.9)), halo = disc('#ffb84a', 1.25, 2.3), core = disc('#fff2cf', 2, .95), rays = new THREE.Group(); halo.position.z = .24; core.position.z = .26; rays.position.z = .22;
  for (let i = 0; i < 8; i++) { const a = (i - 3.5) * .56, m = new THREE.Mesh(new THREE.CapsuleGeometry(.026, .17, 4, 8), kit.mat.glow('#ffd98a', 1.6)); m.position.set(Math.sin(a) * .5, Math.cos(a) * .5, 0); m.rotation.z = -a; rays.add(m); }
  const stalk = pip.children[0].children.find(c => c.isGroup && Math.abs(c.position.y - 1.68) < 1e-6); lamp.position.y = .42; lamp.add(bulb, halo, core, rays); stalk.add(lamp);
  const beads = [0, 1, 2, 3].map(i => { const m = disc('#ffe3a0', 2.6, .8); m.renderOrder = 14; m.material.depthTest = false; root.add(m); return m; });

  const bA = cue('l17', 'bouncy'), not = cue('l17', "doesn't"), mean = cue('l17', 'mean'), dead = cue('l17', 'dead'), it = cue('l17', 'It'), means = cue('l17', 'means'), used = cue('l17', 'used');
  const go = from + .05, a1 = from + .26, j0 = go + .01, h1 = .95, h2 = .28, T = h => 2 * Math.sqrt(2 * h / G), c0 = bA + .08, c1 = c0 + T(h1), c2 = c1 + T(h2), off = used - .1, lift = used + .05, top = lift + .4, W = 5.6, D = Math.PI / 180;
  const arcH = (d, h) => Math.sqrt(2 * h * G) * d - G * d * d / 2;
  const seat = t => t < lift ? 1.5 * seg(t, c0 - .02, c0 + .2, E.back) - .22 * wobble(t, not, 4.5, 11) * (t < mean) - .1 * pulse(t, used - .05, used + .02, used + .03, lift) : keys(t, [[lift, 1.5], [top, 5.6, E.inOut], [top + .16, 5.5, E.sine]]);
  const rock = t => 1.5 * D * Math.sin((t - to) * W) * seg(t, top - .1, to - .25, E.sine);   // ends at 0 on the way up: s1 starts with the same swing
  const TOP1 = -4.6 + H[1] + TALL;
  /** x, height over the slab, scale */
  const cell = (t, i) => {
    if (i === 0) { const k = clamp((t - from - .03) / (a1 - from - .03)); return [lerp(X[0], -2, E.sine(k)), lerp(H[0], 0, k) + 4 * .5 * k * (1 - k), lerp(ROW.S, 1, E.sine(k))]; }
    if (i === 1) { const k = clamp((t - go) / (c0 - go)); return [lerp(0, 2, 1 - (1 - k) ** 1.5), t < c0 ? lerp(H[1], 0, k) + 4 * .32 * k * (1 - k) - .1 * pulse(t, from, from + .03, from + .035, go + .02) : t < c1 ? arcH(t - c0, h1) : t < c2 ? arcH(t - c1, h2) : 0, lerp(ROW.S, 1, E.sine(k))]; }
    const k = seg(t, from, from + .12, E.in); return [X[2], H[2] * (1 - k), ROW.S * (1 - k)];
  };
  return {
    update(t) {
      const th = rock(t), gripped = t >= lift, sY = -4.6 + seat(t), hitL = clamp(1 - (t - a1) / .15) * (t >= a1), hitR = [c0, c1, c2].reduce((m, c, i) => m + [1, .7, .35][i] * clamp(1 - (t - c) / .12) * (t >= c), 0), dip = clamp(hitL ** 2 + hitR ** 2);
      const tag = .01 + .99 * seg(t, used - .03, used + .12, E.back) + .28 * pulse(t, used + .04, used + .1, used + .14, used + .4); slab.set({ seat: seat(t), tagL: t < used - .03 ? 0 : tag, tagR: t < used - .03 ? 0 : tag, dip });
      const ground = -4.6 - .06 * dip;
      cells.forEach((c, i) => {
        let [x, h, s] = cell(t, i), y = (h < .01 ? ground : -4.6 + h), r = 0;
        if (i === 0) r = -.12 * Math.sin(Math.PI * clamp((t - from) / (a1 - from))); if (i === 1) r = -.13 * Math.sin(Math.PI * clamp((t - go) / (c0 - go))) + .05 * Math.sin(Math.PI * clamp((t - c0) / (c1 - c0)));
        if (gripped && i < 2) { const gx = i ? 2 : -2; x = gx * Math.cos(th) + 1.5 * Math.sin(th); y = sY + gx * Math.sin(th) - 1.5 * Math.cos(th); h = y + 4.6; r = th; }
        c.visible = blobs[i].visible = s > .012; c.position.set(x, y, 0); c.rotation.z = r; c.scale.setScalar(Math.max(.001, s));
        c.set({ squash: i === 0 ? 1.1 * wobble(t, a1 - .02, 3.5, 10) * (t < not) : i === 1 ? .7 * hitR - .8 * pulse(t, c0 + .02, c0 + .06, c0 + .1, c1 - .03) + .25 * pulse(t, dead - .02, dead + .05, dead + .08, dead + .2) : 0 });
        const k = clamp(h / 4), w = (2.7 + 1.4 * k) * s; blobs[i].position.set(x, ground + .008, 0); blobs[i].scale.set(w, w, 1); blobs[i].material.opacity = .95 * (1 - .78 * Math.sqrt(k));
        const g = gauges[i], m = i === 1 ? seg(t, go, c0 + .03, E.sine) : 0, beat = i === 1 ? pulse(t, dead - .01, dead + .06, dead + .1, dead + .3) + .6 * pulse(t, dead + .3, dead + .36, dead + .4, dead + .6) + .35 * pulse(t, mean - .05, mean + .02, mean + .06, mean + .2) : 0;
        g.visible = i === 1 ? t < used - .01 : t < from + .2; g.position.set(lerp(X[i], 2, m), -5.06 - .06 * dip * m, 2.55); g.scale.setScalar(lerp(ROW.G, .44, m) * (1 + .22 * beat)); g.set({ level: LV[i], pop: i === 1 ? 1 - seg(t, used - .11, used - .02, E.linear) : 1 - seg(t, from, from + .1, E.linear) });
      });

      // Pip hops straight up while the saved cell slips out from under it, then drops on the seat, left of the cell all the time
      const k = clamp((t - j0) / (not - j0)), air = t >= j0 && t < not, s = lerp(ROW.PIP, 1, E.sine(k)), up = Math.sin(Math.PI * k), fx = t < not ? -.5 * up : 0, fy = t < j0 ? -4.6 + cell(t, 1)[1] + TALL : t < not ? lerp(TOP1, -3.1, k) + 4 * 2.35 * k * (1 - k) : sY;
      const joy = .32 * 4 * clamp((t - dead - .04) / .26) * (1 - clamp((t - dead - .04) / .26)), hold = seg(t, not + .1, not + .24, E.back) * (1 - seg(t, off, off + .06, E.out)), grab = seg(t, used - .02, lift, E.back), lookL = pulse(t, it + .02, it + .13, means - .1, means + .02, E.back), lookR = pulse(t, means - .08, means + .05, used - .14, used - .02), shrug = pulse(t, means + .04, means + .14, used - .2, used - .08), fade = 1 - seg(t, to - .25, to);
      const armR = t < j0 ? .12 : air ? .12 + .6 * up : lerp(lerp(.3, .5, hold) + .16 * pulse(t, off, off + .05, used - .02, lift), .5, grab), armL = t < j0 ? .12 : air ? .12 + .6 * up : lerp(.12 + .2 * pulse(t, not, not + .05, not + .1, not + .35) + .62 * pulse(t, dead, dead + .1, it - .04, it + .08) + .04 * Math.sin((t - dead) * 26) * pulse(t, dead + .05, dead + .12, it - .1, it) + .26 * shrug + .14 * lookL, .5, grab);
      const squash = .2 * pulse(t, from + .003, from + .035, from + .04, j0 + .02) - .1 * up * air + .36 * wobble(t, not, 3.8, 10) * (t < mean + .2) + .1 * pulse(t, dead - .1, dead - .01, dead, dead + .05) - .1 * pulse(t, dead + .03, dead + .08, dead + .16, dead + .3) + .16 * wobble(t, dead + .3, 4.5, 11) * (t < used - .1) + .05 * shrug + .2 * pulse(t, used - .06, used + .02, used + .04, lift + .08) - .1 * pulse(t, lift + .08, lift + .16, lift + .24, top) + .16 * wobble(t, top, 4, 10) * (1 - seg(t, to - .2, to - .02));
      const eyes = t < j0 ? 'open' : t < not ? 'wide' : t < not + .12 ? 'effort' : t < dead ? 'open' : t < dead + .1 ? 'wide' : t < it + .02 ? 'happy' : t < used - .05 ? 'open' : t < top - .06 ? 'effort' : t < to - .22 ? 'happy' : 'open', hand = [1.27, fy + joy * (t < lift) + 1.1, .12];
      rig.pose({ x: fx, y: fy + (t < lift ? joy : 0), s, rot: gripped ? th : 0, squash, armL, armR, eyes,
        turn: .5 * pulse(t, j0, j0 + .1, c2, not) + .4 * pulse(t, not + .08, not + .2, dead - .05, dead + .03) - .5 * lookL + .5 * lookR,
        lean: .08 * up * air - .07 * pulse(t, not + .1, not + .24, dead - .04, dead + .05) + .09 * lookL - .1 * lookR + .1 * wobble(t, not, 3, 9) * (t < mean) + .05 * Math.sin((t - dead) * 14) * pulse(t, dead + .06, dead + .14, it - .12, it),
        sway: .5 * wobble(t, not, 4, 6) * (t < dead) + .35 * wobble(t, dead + .02, 6, 8) + .3 * wobble(t, dead + .3, 5, 8) - .35 * wobble(t, it + .04, 4, 7) + .4 * wobble(t, means - .04, 4, 7) + .4 * wobble(t, top, 4, 7) * fade - 4 * th }, { R: { p: hand, k: clamp(hold) } });

      // light: on only while the hand is on the cell
      const fl = keys(t, [[dead - .005, 0], [dead + .01, 1], [dead + .05, 1], [dead + .07, .1], [dead + .12, .1], [dead + .135, .85], [dead + .165, .85], [dead + .185, .2], [dead + .215, .2], [dead + .24, 1]]), lit = fl * (1 - seg(t, off, off + .05, E.linear)), br = 1 + .07 * Math.sin((t - dead) * 11) + .35 * pulse(t, dead + .22, dead + .28, dead + .3, dead + .5);
      lamp.visible = lit > .01; bulb.scale.setScalar(.72 + .28 * lit); halo.material.opacity = .85 * lit; halo.scale.setScalar((.6 + .4 * lit) * br); core.material.opacity = lit; rays.scale.setScalar(Math.max(.01, lit * (.9 + .12 * Math.sin((t - dead) * 16)) * br)); rays.visible = lit > .5;
      pip.updateWorldMatrix(true, true); const tipP = lamp.getWorldPosition(new THREE.Vector3()), f = fy + joy * (t < lift), st = dead - .26;
      beads.forEach((m, i) => { const n = (t - st) / .5 - i / 4, q = n - Math.floor(n), v = keys(q, [[0, [1.36, f + 1.12]], [.3, [.74, f + 1.13], E.linear], [.75, [.22, f + 1.95], E.linear], [1, [tipP.x, tipP.y - .1], E.linear]]); m.visible = n > 0 && t < off; m.position.set(v[0], v[1], 1.05); m.scale.setScalar(.45 + .55 * Math.sin(Math.PI * q)); });
    },
    camera(t, cam) { const k = pulse(t, mean - .15, dead + .05, used - .2, used + .1); cam.zoom = 1 + .16 * k; cam.ty = -2 * k; cam.tx = .35 * k; cam.y = -.04 * wobble(t, c0, 9, 14); },
  };
}

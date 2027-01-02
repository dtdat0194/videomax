/** s6: bridges snap grain to grain under Pip's feet, the loose grains rattle, lock into one block, and the block throws Pip up. Then out to the whole cell. */
export default async function (S) {
  const { THREE, root, kit, cue, from, to, seg, pulse, keys, ease, drift, clamp, lerp, wobble } = S;
  const core = await S.prop('core'), used = await S.prop('cell'), fresh = await S.prop('cell'), slab = await S.prop('slab'), pip = kit.mascot(), world = new THREE.Group();
  world.add(slab, fresh); root.add(core, used, world, pip); slab.position.y = -4.6; fresh.position.set(-2, -4.6, 0); fresh.set({ see: 0 }); slab.set({ seat: 5.5, tagL: 1, tagR: 1, markL: .21, shadowL: 0, shadowR: 4 });
  const MAC = 4.4, lin = x => x, RAD = Math.PI / 180, F = [-1.4, -.2], A = [-1.92, -.52, .2], B = [-1.34, -.60, .2], E = [-1.08, -.06, .2], D = [-1.64, 0, .2];
  const tiny = cue('l10', 'tiny'), br = cue('l10', 'bridges'), g1 = cue('l10', 'grain'), g2 = cue('l10', 'grain#2'), loose = cue('l11', 'loose'), lock = cue('l11', 'lock'), one = cue('l11', 'one'), blk = cue('l11', 'block');
  const inE = from + .35, wB0 = br + .25, wB1 = g1 - .03, hE0 = g1 + .1, hE1 = g1 + .36, hD0 = g2 + .1, hD1 = g2 + .36, st0 = blk - .24, thr = blk + .07, whip = blk + .29, face = whip + .18, home = to - .1, seatT = to - .12;
  const snaps = [[br, A, B], [g1, B, E], [g2, E, D]].map(([t, a, b]) => ({ t, m: a.map((v, i) => (v + b[i]) / 2) }));
  const roll = t => RAD * keys(t, [[one - .06, 0], [one + .07, 5.5, ease.out], [one + .24, -3.4, ease.sine], [one + .38, .8, ease.sine], [one + .46, 0, ease.sine]]);
  const flex = t => t < blk ? 0 : t < thr + .02 ? keys(t, [[blk, 0], [blk + .04, -1, ease.out], [thr + .02, .6, ease.sine]]) : .6 * Math.cos((t - thr - .02) * 37.7) * Math.exp(-(t - thr - .02) * 7);
  // core transform in the macro: F glides to the frame centre while the scale grows on a log curve
  const pose = t => { const r = t < whip ? seg(t, from, inE, ease.inOut) : 1 - seg(t, whip, face, k => k ** 1.7), a = t < whip ? lerp(-42, -35, r) * RAD : -35 * RAD * r, hit = 1 - .03 * Math.exp(-(t - lock - .1) * 14) * Math.cos((t - lock - .1) * 40) * (t > lock + .1); return { r, a, s: MAC ** r * (t < whip ? hit * (1 + .02 * seg(t, inE, lock - .05, ease.sine) * (1 - seg(t, lock - .05, lock + .15, ease.in))) : 1), ro: roll(t) }; };
  const place = (P, u, v, z) => { const c = Math.cos(P.a), s = Math.sin(P.a), C = Math.cos(P.ro), S2 = Math.sin(P.ro), R = (x, y, q) => { const Y = y * c - q * s, Z = y * s + q * c; return [x * C - Y * S2, x * S2 + Y * C, Z]; }, f = R(...F, 0), p = R(u * P.s, v * P.s, z * P.s), k = 1 - P.r - P.s; return [p[0] + k * f[0], p[1] + k * f[1] - .5, p[2] + k * f[2]]; };
  const pin0 = place({ a: -42 * RAD, s: 1, r: 0, ro: 0 }, 0, 0, .5), arc = k => 4 * k * (1 - k), on = (t, a, b) => t > a && t < b ? (t - a) / (b - a) : 0;
  const mix = (a, b, k, dip = 0) => a.map((v, i) => lerp(v, b[i], k) - (i === 2 ? dip * arc(k) : 0));
  const path = t => {
    const P = pose(t);
    if (t < inE) { const k = seg(t, from, inE, ease.sine), q = place(P, ...A), k2 = seg(t, from, inE, lin); return { x: lerp(pin0[0], q[0], k), y: lerp(pin0[1], q[1], k2 * k2) + 1.5 * arc(k2), z: lerp(pin0[2], q[2], k), s: lerp(.7, .85, k) }; }
    if (t > thr) { const q = place({ a: -35 * RAD, s: MAC, r: 1, ro: 0 }, ...D), k = seg(t, thr, seatT, lin), e = ease.sine(k); return { x: lerp(q[0], 0, e), y: lerp(q[1], .9, k) + 1.5 * arc(k), z: lerp(q[2], 0, e), s: lerp(.85, 1, e) }; }
    const L = t < wB1 ? mix(A, B, seg(t, wB0, wB1, lin), .07) : t < hE1 ? mix(B, E, seg(t, hE0, hE1, lin), 0) : mix(E, D, seg(t, hD0, hD1, lin), 0), fl = t > blk ? flex(t) * .13 * .72 : 0, p = place(P, L[0], L[1], L[2] + fl);
    const wk = on(t, wB0, wB1), h = .55 * arc(on(t, br + .03, br + .24)) + .22 * Math.abs(Math.sin(wk * Math.PI * 3)) + 1.15 * arc(on(t, hE0, hE1)) + 1.25 * arc(on(t, hD0, hD1)) + 1.1 * arc(on(t, st0, blk)) + .3 * arc(on(t, lock + .02, lock + .2));
    return { x: p[0], y: p[1] + h, z: p[2], s: .85 };
  };
  const follow = t => { const h = .02, pt = i => path(Math.max(from, t - i * h)); let qx = 0, qy = 0, a = pt(0), b = pt(1), vx = (a.x - b.x) / h, vy = (a.y - b.y) / h; for (let i = 1; i < 18; i++) { const c = pt(i + 1), ux = (b.x - c.x) / h, uy = (b.y - c.y) / h, d = (i - .5) * h; qx += (vx - ux) * Math.exp(-7 * d) * Math.sin(25 * d); qy += (vy - uy) * Math.exp(-11 * d) * Math.sin(27 * d); vx = ux; vy = uy; b = c; } return { sway: clamp(qx * .055, -.75, .75), sq: clamp(qy * .015, -.12, .2) }; };
  const sparks = snaps.map(() => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, .045, 8, 48), kit.mat.glow(S.P.accent, 1.3, { transparent: true, depthTest: false, depthWrite: false })); m.renderOrder = 15; root.add(m); return m; });
  const invInOut = y => y < .5 ? Math.cbrt(y / 4) : 1 - Math.cbrt(2 * (1 - y)) / 2;

  return {
    update(t) {
      const P = pose(t), hero = snaps.map(s => seg(t, s.t - .02, s.t + .10, lin)), necks = seg(t, lock - .05, lock + .2, lin);
      // round cut-out: same size on screen during the whole zoom, always centred, so the picture never shrinks or jumps
      const zooming = t < inE || (t > whip && t < face), cr = Math.max(1, 4.5 / P.s - .03), cw = 1 - (1 - P.r) / P.s, iris = zooming ? { r: cr, u: F[0] * cw, v: F[1] * cw, bare: 1 - clamp((cr - 1) / .55) } : null;
      const jig = t < lock + .02 ? keys(t, [[inE, 0], [inE + .2, .3], [g2 + .3, .3], [loose - .12, .55], [loose, 1, ease.out]]) : 1 - seg(t, lock + .02, lock + .12);
      core.set({ grains: 1, ox: keys(t, [[from, .85], [inE, 1]]), outer: t < whip ? .5 : lerp(.5, 1, seg(t, whip, face)), lens: t >= inE && t <= whip ? 1 : 0, iris, hero, necks, jiggle: jig, t, flex: flex(t) * (t < whip ? 1 : 1 - seg(t, whip, face)), flash: .5 * pulse(t, lock + .04, lock + .12, lock + .15, lock + .42) + .28 * pulse(t, blk - .01, blk + .02, blk + .04, blk + .2) });
      used.set({ see: .85, ox: 1, stiff: 1 });
      if (t < face) { used.visible = world.visible = false; core.visible = true; const o = place(P, 0, 0, 0); core.position.set(...o); core.rotation.set(P.a, 0, P.ro, 'ZYX'); core.scale.setScalar(P.s); }
      else { world.visible = true; core.rotation.order = 'XYZ'; const q = seg(t, face, home, lin), r = (1 - clamp(q / .8)) ** 1.6, k = q >= 1 ? 0 : Math.min(.25 + .75 * invInOut(r), 1) * (q > .72 ? 1 - seg(q, .72, 1, lin) : 1); core.dive(used, k, { x: 2, y: -.6 }, world); }
      sparks.forEach((m, i) => { const s = snaps[i], k = clamp((t - s.t - .03) / .3), p = place(P, ...s.m); m.visible = k > 0 && k < 1; m.position.set(p[0], p[1], p[2]); m.rotation.x = P.a; m.scale.setScalar(.35 + 1.25 * ease.out(k)); m.material.opacity = (1 - k) ** 1.3; });
      // Pip
      const p = path(t), f = follow(t), edge = 1 - seg(t, to - .09, to - .02), idle = seg(t, from, from + .2) * (1 - seg(t, blk - .1, blk));
      const reach = pulse(t, tiny - .1, tiny + .12, br - .04, br + .05), strain = reach * Math.sin(t * 31), shaky = pulse(t, loose - .1, loose + .05, lock + .04, lock + .12), walk = t > wB0 && t < wB1 ? 3 * (t - wB0) / (wB1 - wB0) : null, air = Math.min(1, [[from, inE], [br + .03, br + .24], [hE0, hE1], [hD0, hD1]].reduce((a, [x, y]) => a + Math.sin(Math.PI * on(t, x, y)), 0));
      const stamp = pulse(t, st0, st0 + .12, blk - .04, blk), fly = pulse(t, thr - .02, thr + .08, seatT - .1, seatT + .01);
      const e0 = 1 - seg(t, from, from + .08), base = .16 + .14 * e0 + .5 * air * (1 - e0) + .3 * shaky + .7 * stamp + .68 * fly;
      const armL = lerp(base + .12 * shaky * Math.sin(t * 47) + .1 * reach, .12, seg(t, seatT - .06, to - .03)), armR = lerp(base + .12 * shaky * Math.sin(t * 47 + 2) + .36 * reach + .02 * strain, .5, seg(t, seatT - .12, seatT + .03));
      const eyes = t < inE - .02 ? 'wide' : t < tiny ? 'open' : t < br ? 'effort' : t < wB0 ? 'wide' : t < hE0 ? 'happy' : t < hE1 ? 'open' : t < g2 ? 'open' : t < hD1 ? 'happy' : t < loose - .1 ? 'open' : t < lock + .03 ? 'effort' : t < lock + .3 ? 'wide' : t < st0 ? 'open' : t < thr ? 'effort' : t < to - .09 ? 'wide' : 'open';
      const turn = .5 * reach + .75 * pulse(t, wB0 - .08, wB0, wB1, wB1 + .1) + .6 * pulse(t, hE0 - .06, hE0 + .04, hE1, hE1 + .1) - .75 * pulse(t, hD0 - .06, hD0 + .04, hD1, hD1 + .12) + .5 * pulse(t, hD1 + .2, hD1 + .35, loose - .2, loose - .05) - .45 * pulse(t, one - .1, one + .05, st0 - .05, st0 + .05);
      pip.pose({ ...p, rot: P.ro * (t < whip ? 1 : 0), squash: f.sq * edge + .03 * strain - .05 * stamp, turn, lean: -.3 * reach - .03 * strain - .14 * (walk !== null) + .13 * shaky * Math.sin(t * 26) + .02 * drift(t, 4) * idle, armL: clamp(armL, .02, .96), armR: clamp(armR, .02, .96), eyes, walk, sway: edge * f.sway + .3 * shaky * Math.sin(t * 26 - 1.2) + .25 * edge * (wobble(t, lock + .1, 5, 7) + wobble(t, one, 4, 6)) + .06 * drift(t, 6) * idle });
      if (t <= from + .001) pip.pose({ ...path(from), armL: .3, armR: .3, eyes: 'wide' });
    },
    camera(t, cam) { const q = Math.exp(-(t - lock - .1) * 16) * (t > lock + .1) + 1.2 * Math.exp(-(t - blk) * 16) * (t > blk); cam.y = .09 * q * Math.sin((t - blk) * 95 + .6); cam.x = .04 * q * Math.sin((t - blk) * 73); if (t > whip) { cam.x = cam.y = 0; } },
    hud(g, t) { const a = t < from + .3 ? 1 - seg(t, from, from + .07) : seg(t, from + .33, from + .45) * (1 - seg(t, blk, blk + .15)); if (a <= 0) return; g.globalAlpha = a; g.font = '600 40px Sans'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#B8B8B8'; g.fillText('Magnified, illustration', 540, t < from + .3 ? 1512 : 1575); },
  };
}

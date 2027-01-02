/** s5: the charge drains, we dive in, and pale oxide creeps from the rim to the middle while Pip runs from it. */
export default async function (S) {
  const { THREE, root, kit, cue, from, to, seg, pulse, keys, ease, drift, clamp, lerp, wobble, style } = S;
  const cell = await S.prop('cell'), core = await S.prop('core'), slab = await S.prop('slab'), gauge = await S.prop('gauge'), pip = kit.mascot(), world = new THREE.Group();
  world.add(slab, gauge); root.add(cell, core, world, pip); slab.position.y = -4.6; gauge.position.set(2, -2.9, 0);
  const D = cue('l8', 'drains'), Z = cue('l8', 'zinc'), Z2 = cue('l8', 'zinc#2'), O = cue('l8', 'oxide'), ST = cue('l9', 'starts'), E = cue('l9', 'edge'), W = cue('l9', 'works'), IN = cue('l9', 'inward'), INe = cue('l9', 'inward', 'e');
  const DV = .75, d1 = Z + DV, BX = -2, BY = -4.6, tilt0 = -42 * Math.PI / 180, lin = x => x;
  const land = Z2 + .2, jump = O + .06, jumpE = O + .42, run1 = ST - .14, at1 = ST + .14, tap1 = ST + .30, tap2 = ST + .56, backE = E + .30, run2 = W - .02, leap = IN + .02, pin = IN + .30;
  const tilt = t => tilt0 * keys(t, [[d1 - .01, 0], [Z2 + .24, 1.04, ease.inOut], [Z2 + .42, 1, ease.sine]]);
  const arena = (t, u, v, z) => { const a = tilt(t), c = Math.cos(a), s = Math.sin(a); return [u, -.5 + v * c - z * s, v * s + z * c]; };
  const seatY = t => keys(t, [[D - .1, 5.5], [D, 5.58, ease.sine], [D + .55, 1.5, ease.inOut]]);
  const arc = k => 4 * k * (1 - k);
  const spot = t => keys(t, [[jump, [1.6, -.8, .2]], [jumpE, [1.5, -.72, .2], lin], [run1, [1.5, -.72, .2]], [at1, [1.84, -1.02, .2], ease.sine], [E + .02, [1.84, -1.02, .2]], [backE, [1.62, -.9, .2], lin], [run2, [1.62, -.9, .2]], [leap, [.78, -.42, .2], ease.in], [pin, [0, 0, .5], lin]]);
  const path = t => {
    if (t < Z) return { x: 0, y: -4.6 + seatY(t), z: 0, s: 1 };
    if (t < d1) { const k = (t - Z) / DV, r = ease.inOut(clamp((k - .25) / .75)), sc = 6.128 ** r, mx = lerp(BX, 0, r), my = lerp(BY + 2.35, -.5, r);
      const j = seg(t, Z + .13, Z + .62, ease.sine), qx = lerp(0, BX, j), qy = lerp(-3.1, -2.25 + 3.1 / 6.128, j) + 1.25 * arc(j), qz = lerp(0, 1.5 / 6.128, j), s = keys(t, [[Z, 1], [Z + .07, .45, ease.out], [Z + .1, .52, ease.sine], [Z + .16, .7 / 6.128, ease.in]]);
      return { x: mx + sc * (qx - BX), y: my + sc * (qy - BY - 2.35), z: sc * qz, s: s * sc }; }
    if (t < land) { const k = (t - d1) / (land - d1), p = arena(t, 1.6, -.8, .2); return { x: lerp(0, p[0], k), y: lerp(2.6, p[1], k * k) + .9 * arc(k) * (1 - k), z: lerp(1.5, p[2], k), s: .7 }; }
    const q = spot(t), p = arena(t, ...q), h = (a, b, H) => t > a && t < b ? H * arc((t - a) / (b - a)) : 0, step = (a, b, n) => t > a && t < b ? .16 * Math.abs(Math.sin(Math.PI * n * (t - a) / (b - a))) : 0;
    return { x: p[0], y: p[1] + h(jump, jumpE, 1.15) + h(E + .02, backE, .8) + h(leap, pin, 1.25) + step(run1, at1, 3) + step(run2, leap, 4), z: p[2], s: .7 };
  };
  const follow = t => { const h = .02, pt = i => path(Math.max(from, t - i * h)); let qx = 0, qy = 0, a = pt(0), b = pt(1), vx = (a.x - b.x) / h, vy = (a.y - b.y) / h; for (let i = 1; i < 18; i++) { const c = pt(i + 1), ux = (b.x - c.x) / h, uy = (b.y - c.y) / h, d = (i - .5) * h; qx += (vx - ux) * Math.exp(-8 * d) * Math.sin(25 * d); qy += (vy - uy) * Math.exp(-11 * d) * Math.sin(27 * d); vx = ux; vy = uy; b = c; } return { sway: clamp(qx * .07, -.8, .8), sq: clamp(qy * .016, -.12, .2) }; };
  const close = t => pulse(t, run1 - .12, at1 + .12, E - .16, E + .16);
  const env = t => seg(t, from, from + .2) * (1 - seg(t, to - .22, to - .03));

  return {
    update(t) {
      const idle = env(t), sad = seg(t, D, D + .5), diving = t < d1, ring = keys(t, [[E - .05, 0], [E + .32, 1, ease.out]]);
      const level = lerp(1, .25, seg(t, D, D + .55, ease.sine));
      cell.set({ see: .85, ox: .1 * seg(t, D + .05, D + .6, lin) });
      const ox = keys(t, [[O - .04, 0], [O + .2, .17, ease.back], [O + .3, .15], [tap1 - .05, .17, lin], [tap1 + .18, .22, ease.back], [tap2, .225, lin], [tap2 + .12, .265, ease.back], [E - .03, .27, lin], [E + .12, .33, ease.back], [E + .22, .3], [W, .31, lin], [INe, .85, ease.sine]]);
      const fl = .42 * pulse(t, O - .03, O + .04, O + .06, O + .34) + .2 * pulse(t, tap1, tap1 + .03, tap1 + .05, tap1 + .22) + .5 * pulse(t, E - .03, E + .04, E + .07, E + .36);
      const shock = h => t < h ? 0 : Math.exp(-(t - h) * 9);
      core.set({ grains: 1, ox, outer: keys(t, [[d1, 1], [Z2 + .25, .5]]), sweep: ring, flash: fl, jiggle: t < d1 ? 0 : clamp(.8 * shock(land) + .6 * shock(jumpE) + .5 * shock(tap1) + .5 * shock(tap2) + .35 * shock(backE) * (1 - seg(t, W, W + .2))), t });
      world.scale.setScalar(1); world.position.set(0, 0, 0); world.visible = diving;
      if (t >= Z) { core.dive(cell, clamp((t - Z) / DV), { x: BX, y: BY }, world); if (!diving) { cell.visible = false; core.position.set(0, -.5, 0); core.rotation.set(tilt(t), 0, .012 * (wobble(t, land, 4, 7) + wobble(t, E, 5, 7))); core.scale.setScalar(1); } }
      else { core.visible = false; cell.visible = true; cell.scale.setScalar(1); cell.position.set(-2, -4.6, 0); cell.rotation.set(0, 0, 0); }
      if (diving) { slab.set({ seat: seatY(t), tagL: 1 - seg(t, from, from + .18, ease.in), markL: .21 * (1 - seg(t, from, from + .16, ease.in)), shadowL: 0 });
        gauge.set({ level, pop: seg(t, from, from + .28, lin) }); const tw = .06 * wobble(t, from + .2, 4, 6) + .05 * wobble(t, D + .5, 5, 6) + .018 * Math.sin(t * 70) * pulse(t, D, D + .1, D + .4, D + .6); gauge.rotation.z = Math.PI / 2 + tw; gauge.scale.set(1 + .05 * wobble(t, D + .5, 5, 6), 1, 1); gauge.position.set(2, -2.9, 0); }
      // Pip
      const p = path(t), f = follow(t), edge = 1 - seg(t, to - .14, to - .02), fear = pulse(t, pin + .02, pin + .1, to - .12, to - .02), run = pulse(t, run1, run1 + .05, at1 - .04, at1 + .02) + pulse(t, run2, run2 + .05, leap - .03, leap + .03);
      const tap = (pulse(t, tap1 - .14, tap1, tap1 + .05, tap1 + .2) + pulse(t, tap2 - .1, tap2, tap2 + .05, tap2 + .16)), bend = pulse(t, at1 - .04, at1 + .1, E - .04, E + .04), air = pulse(t, jump, jump + .06, jumpE - .06, jumpE + .1) + pulse(t, E, E + .06, backE - .06, backE + .1);
      const arm = t < D ? .12 : t < Z ? lerp(.12, .03, sad) : t < d1 ? keys(t, [[Z, .03], [Z + .12, .1], [Z + .26, .86, ease.out], [Z + .6, .8]]) : keys(t, [[d1, .8], [land, .9], [land + .1, .2, ease.out], [jump, .16]]);
      const armBoth = arm + .62 * air + (t > leap ? keys(t, [[leap, 0], [leap + .1, .72, ease.out], [pin, .6], [pin + .12, .14, ease.out]]) : 0) + .1 * run * Math.sin(t * 40) + .22 * run;
      const walking = (t > run1 && t < at1) ? 3 * (t - run1) / (at1 - run1) : (t > run2 && t < leap) ? 4 * (t - run2) / (leap - run2) : null;
      const gasp = D + .1, eyes = t < gasp - .06 ? (t > from + .1 ? 'wide' : 'open') : t < Z + .05 ? 'shut' : t < land ? 'wide' : t < land + .05 ? 'effort' : t < O ? 'open' : t < jumpE ? 'wide' : t < E ? 'open' : t < E + .12 ? 'effort' : 'wide';
      const look = .55 * pulse(t, from + .08, from + .2, D + .1, D + .3) + .3 * pulse(t, jumpE - .1, jumpE + .05, run1, at1) + .62 * pulse(t, run1, run1 + .08, E, E + .1) - .95 * pulse(t, run2 - .06, run2 + .06, leap + .05, pin);
      pip.pose({ ...p, squash: f.sq * edge + .1 * sad * (1 - seg(t, Z, Z + .1)) - .05 * pulse(t, Z + .1, Z + .2, Z + .3, Z + .4) + .05 * tap, turn: look, lean: -.2 * bend - .2 * tap + .05 * sad * (1 - seg(t, Z, Z + .1)) + .17 * run * (t > W - .1 ? 1 : -1) + .035 * fear * Math.sin(t * 62) + .1 * pulse(t, backE, backE + .1, run2, run2 + .1) + .02 * drift(t, 2) * idle,
        armL: clamp(armBoth + (t > pin ? .0 : 0), .02, .96), armR: clamp(armBoth + .26 * bend * (t < E ? 1 : 0) + .1 * tap, .02, .96), eyes, walk: walking, sway: edge * f.sway + .75 * sad * (1 - seg(t, Z, Z + .1)) + .12 * edge * (wobble(t, land, 5, 5) + wobble(t, pin, 5, 5)) + .05 * drift(t, 5) * idle });
      if (t >= to - .02) pip.pose({ ...path(to), armL: .3, armR: .3, eyes: 'wide' });
    },
    // lean in on the first pale grains, then pull back on "edge" to show that the whole rim has turned
    camera(t, cam) { const p = close(t), w = (1 - 1 / 1.4 ** p) / (1 - 1 / 1.4); cam.zoom = 1.4 ** p; cam.tx = 1.45 * w; cam.ty = -1.0 * w; },
    hud(g, t) { const a = seg(t, Z2, Z2 + .15); if (a <= 0) return; g.globalAlpha = a; g.font = '600 40px Sans'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#B8B8B8'; g.fillText('Magnified, illustration', 540, 1512); },
  };
}

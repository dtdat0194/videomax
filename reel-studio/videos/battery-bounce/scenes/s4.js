import { nugget, grainMat } from '../props/cell.js';
/** s4: back out of the grains, fresh cell and beanbag drop together and stop together, slow look at loose grains eating the hit, real-speed thud. */
export default async function (S) {
  const { THREE, root, kit, cue, from, to, seg, pulse, keys, ease, drift, clamp, lerp, bounceHeight, rng } = S;
  const cell = await S.prop('cell'), core = await S.prop('core'), slab = await S.prop('slab'), bag = await S.prop('beanbag'), pip = kit.mascot(), world = new THREE.Group();
  const shade = kit.blob(1, 1); shade.rotation.x = -Math.PI / 2; shade.renderOrder = 1; world.add(slab, bag, shade); root.add(cell, core, world, pip); slab.position.y = -4.6;
  const puff = Array.from({ length: 12 }, () => { const m = kit.mesh(new THREE.SphereGeometry(1, 14, 10), kit.mat.matte('#D8B6A2', { transparent: true }), { cast: false }); world.add(m); return m; }), rnd = rng(4), pr = puff.map(() => [rnd(), rnd(), rnd()]);
  const B = cue('l6', 'beanbag'), L = cue('l6', 'lands'), T = cue('l7', 'thud'), slide = cue('l7', 'slide'), soak = cue('l7', 'soak'), upE = cue('l7', 'up', 'e'), back = cue('l7', 'hit') + .1;
  const FALL = .258, r1 = B - FALL, r2 = T - FALL, dive = from + .45, down = B + .25, g1 = B + .56, tc = cue('l7', 'grains') + .1, BX = 1.66, rest = [.23, .23];
  // magnifier: two light lines from the ring to a round window where loose grains visibly roll past each other and then rest
  const lens = new THREE.Group(), WR = .9, LX = .84, LY = .1, PIT = .315, RH = .275, ROWS = 8, COLS = 12, nr = rng(9); lens.position.set(LX, LY, 1.3); root.add(lens);
  const pane = new THREE.Mesh(new THREE.CircleGeometry(WR, 64), kit.mat.glow('#262e34', 1)), frame = new THREE.Mesh(new THREE.TorusGeometry(WR, .028, 12, 80), kit.mat.glow('#FCFAF8', 1)); frame.position.z = .3; pane.position.z = -.2; lens.add(pane, frame);
  const gm = grainMat(THREE, { ao: '1.', env: 2.6 }), geo = nugget(THREE, nr, 5, 14), N = ROWS * COLS, im = new THREE.InstancedMesh(geo, gm, N), fx = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3); geo.setAttribute('aFx', fx); im.frustumCulled = false; lens.add(im);
  const gr = Array.from({ length: N }, (_, i) => ({ r: i / COLS | 0, c: i % COLS, k: .9 + nr() * .16, q: new THREE.Euler(nr() * 6, nr() * 6, 0), jx: (nr() - .5) * .05, jy: (nr() - .5) * .04, seed: nr() })), cl = new THREE.Color(); gr.forEach((g, i) => im.setColorAt(i, cl.setScalar(.72 + .36 * g.seed)));
  const wire = [1, -1].map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), kit.mat.glow('#9fe9ff', .9, { transparent: true, opacity: .6, depthWrite: false })); m.renderOrder = 12; root.add(m); return m; });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1), v = new THREE.Vector3(), sc = new THREE.Vector3();
  const drawLens = (t, ringY) => { const on = ease.back(seg(t, tc + .12, tc + .32, x => x)) * (1 - seg(t, back - .03, back + .055, ease.in)); lens.visible = on > .01; lens.scale.setScalar(Math.max(.001, on));
    // travel in grain pitches: starts with the hit, fastest on "slide", dead by the end of "up"
    const tr = keys(t, [[tc + .1, 0], [slide, .3, ease.in], [soak, 2.45, x => 1 - (1 - x) ** 1.35], [upE, 2.6, ease.out]]), glow = keys(t, [[tc, .5], [slide, .9], [soak, .5, x => x], [upE, 0, ease.inOut]]);
    if (lens.visible) { gr.forEach((g, i) => { const d = g.r % 2 ? 1 : -1, lane = 1 + .25 * Math.sin(g.r * 2.3), x0 = (g.c - COLS / 2 + (g.r % 2) * .5) * PIT, u = tr * lane * d * .5, span = COLS * PIT, x = ((x0 + u * PIT + span * 2.5) % span) - span / 2 + g.jx, ph = tr * lane * 2 * Math.PI, y = (g.r - (ROWS - 1) / 2) * RH + g.jy + .028 * (1 - Math.cos(ph)) * (g.r - (ROWS - 1) / 2) * .5 + .012 * Math.sin(ph + g.seed * 6) * Math.min(1, tr);
      const e = Math.hypot(x, y), s = .172 * g.k * clamp((WR + .02 - e) / .16); Q.setFromEuler(g.q); Q2.setFromAxisAngle(Z, -u * 1.5); M4.compose(v.set(x, y, 0), Q2.multiply(Q), sc.setScalar(Math.max(.0001, s))); im.setMatrixAt(i, M4); fx.setXYZ(i, 0, glow * (.45 + .55 * Math.sin(g.c * 1.1 - t * 9 * d + g.r)), g.seed); }); im.instanceMatrix.needsUpdate = fx.needsUpdate = true; }
    wire.forEach((m, i) => { const sg = i ? -1 : 1, ax = -2 + .74, ay = ringY, az = .2, bx = LX - .35 * WR * on, by = LY + sg * .93 * WR * on; m.visible = lens.visible; const dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy); m.position.set((ax + bx) / 2, (ay + by) / 2, -1); m.rotation.z = Math.atan2(dy, dx); m.scale.set(l, .022, 1); m.material.opacity = .55 * on; }); };
  const drop = (t, hit, r) => -4.6 + bounceHeight(t, hit - FALL, 4, r, 120).y;
  const baseY = t => t < r1 ? -.6 + keys(t, [[L + .26, 0], [L + .42, .15, ease.out], [r1, 0, ease.in]])
    : t < g1 ? drop(t, B, rest)
      : t < r2 ? keys(t, [[g1, -4.6], [g1 + .17, -4.0, ease.out], [tc, -4.6, k => k ** 1.6], [back + .01, -4.6], [r2 - .025, -.52, ease.inOut], [r2, -.6, ease.sine]]) : drop(t, T, rest);
  const grip = t => t < r1 || (t >= g1 && t < r2), seatY = t => grip(t) ? baseY(t) + 6.1 : t < g1 ? keys(t, [[down - .06, 5.5], [down + .02, 5.62, ease.sine], [g1, 1.5, ease.inOut]]) : 5.5;
  // Pip's path, and a spring that follows it: antenna sway and squash come from the path's own acceleration
  const path = t => { const k = seg(t, from, dive - .03, x => x), a = ease.sine(k); return { x: 0, y: lerp(2.6, -4.6 + seatY(Math.max(t, dive)), a * a) + .12 * Math.sin(Math.PI * k), z: 1.5 * (1 - a), s: lerp(.7, 1, a) }; };
  const follow = t => { const h = .02, y = i => path(Math.max(from, t - i * h)).y; let q = 0, v = (y(0) - y(1)) / h; const vy = v; for (let i = 1; i < 18; i++) { const u = (y(i) - y(i + 1)) / h, a = (i - .5) * h; q += (v - u) * Math.exp(-11 * a) * Math.sin(27 * a); v = u; } return { sq: clamp(q * .012, -.11, .15), vy }; };
  const env = t => seg(t, from, from + .25) * (1 - seg(t, to - .25, to - .03));
  const lookL = t => clamp(pulse(t, L - .1, L + .06, L + .16, L + .28) + pulse(t, g1 - .1, g1 + .1, back, back + .2) + pulse(t, r2 - .05, r2 + .15, T + .22, T + .42)), lookR = t => pulse(t, L + .16, L + .28, r1 - .05, r1 + .1) + pulse(t, B + .05, B + .15, down - .05, down + .1);

  return {
    update(t) {
      const y = baseY(t), seat = seatY(t), idle = env(t), dip = clamp(Math.sin(Math.PI * clamp((t - B) / .15)) + .9 * Math.sin(Math.PI * clamp((t - T) / .15)));
      // the hit inside the cell: quick at real speed, slow in the close view
      const q = h => pulse(t, h - .001, h, h + .05, h + .30, ease.out), slow = t >= tc && t < back, hit = t < g1 ? B : T;
      const climb = keys(t, [[tc, 0, x => x], [slide, .1, ease.out], [soak, .5, x => x], [upE, .55, ease.out]]);
      const I = slow ? keys(t, [[tc, 1], [slide, 1], [soak, .72, x => x], [upE, 0, ease.inOut]]) : .8 * q(hit), sl = slow ? keys(t, [[tc, 0], [slide - .1, .55, ease.out], [slide + .12, 1, ease.inOut], [soak + .05, 1], [upE + .04, 0, ease.sine]]) : q(hit);
      const sq = clamp(.5 * Math.sin(Math.PI * clamp((t - B) / .1)) + .5 * Math.sin(Math.PI * clamp((t - T) / .1)) + (slow ? keys(t, [[tc, 0], [tc + .05, 1, ease.out], [slide + .2, 0, ease.inOut]]) : 0));
      cell.set({ see: .85, slip: sl, wave: slow ? climb : .3 * seg(t, hit, hit + .3, ease.out), waveI: I, squash: sq });
      core.set({ grains: 1 }); world.position.set(0, 0, 0); world.scale.setScalar(1);
      if (t < dive) core.dive(cell, 1 - (t - from) / .45, { x: -2, y: -.6 }, world);
      else { core.visible = false; cell.visible = true; cell.setSplit(0); cell.scale.setScalar(1); cell.rotation.set(0, 0, grip(t) && t > g1 ? .012 * Math.sin(t * 9) * pulse(t, g1, g1 + .1, tc - .1, tc) : 0); cell.position.set(-2, y - .06 * dip, 0); }
      slab.set({ seat, tagL: seg(t, dive - .1, dive + .12, ease.back) + .25 * pulse(t, T, T + .05, T + .1, T + .3), markL: t < T ? 0 : .21 * seg(t, T, T + .09, ease.back), shadowL: y + 4.6, dip });
      // beanbag: same height, same fall, no hop
      const out = seg(t, down - .04, down + .36, k => k * k), by = t < r1 ? y : t < B ? drop(t, B, []) : -4.6, sm = seg(t, B - .01, B + .21, ease.out);
      bag.visible = shade.visible = out < 1; if (bag.visible) { bag.set({ slump: sm }); const w = t < r1 ? .035 * Math.sin((t - dive) * 8) * Math.exp(-(t - dive) * 2.2) * (t > dive) : 0; bag.position.set(BX + 6 * out, by - .06 * dip, 0); bag.rotation.z = w - .12 * out; bag.scale.set(1, 1 + .05 * S.wobble(t, B + .1, 4, 9), 1);
        const h = clamp((by + 4.6) / 4); shade.position.set(bag.position.x, -4.592, 0); shade.scale.setScalar((2.7 + 1.4 * h) * lerp(1, 1.35, sm)); shade.material.opacity = .95 * (1 - .78 * Math.sqrt(h)); }
      puff.forEach((m, i) => { const [a, b, c] = pr[i], k = clamp((t - B - .02) / (.35 + .2 * c)), e = ease.out(k), d = i % 2 ? 1 : -1; m.visible = k > 0 && k < 1; m.position.set(BX + d * (.75 + e * (.5 + .7 * a)), -4.5 + e * (.15 + .55 * b) * (1 - .3 * k), .3 + .7 * (c - .3)); m.scale.setScalar(Math.max(.001, (.05 + .08 * b) * Math.sin(Math.PI * Math.sqrt(k)))); m.material.opacity = .75 * (1 - k); });
      drawLens(t, y + .1 + climb * 4.55);
      // Pip
      const p = path(t), f = follow(t), l = lookL(t), r = lookR(t), edge = 1 - seg(t, to - .16, to - .02), open = pulse(t, r1, r1 + .08, r1 + .5, g1 - .03) + pulse(t, r2, r2 + .08, T + .18, T + .36), hold = grip(t) ? 1 : 0;
      const wipe = pulse(t, soak + .02, soak + .14, back - .05, back + .12), hop = pulse(t, slide, slide + .15, soak, soak + .2), after = t > B + .3;
      const armL = t < dive ? lerp(.8, .5, seg(t, from + .2, dive)) : t < r1 ? .5 : t < g1 ? keys(t, [[r1, .5], [r1 + .08, .72, ease.out], [down, .66], [down + .12, .8, ease.out], [g1, .5, ease.out]]) : t < r2 ? .5 : keys(t, [[r2, .5], [r2 + .08, .72, ease.out], [T, .74], [T + .1, .52, ease.out], [T + .42, .12, ease.inOut]]);
      const armR = t < dive ? lerp(.8, .5, seg(t, from + .2, dive)) : t < r1 ? .5 : keys(t, [[r1, .5], [r1 + .08, .72, ease.out], [B, .74], [B + .12, .5, ease.out], [down, .45], [down + .12, .82, ease.out], [g1, .25, ease.inOut], [g1 + .17, .36, ease.out], [tc, .12, ease.out], [tc + .1, .42, ease.out], [slide, .25]]) + .1 * hop * Math.sin(t * 21) + wipe * (.64 + .07 * Math.sin(t * 30)) + (after && t > back ? keys(t, [[back + .04, 0], [back + .13, -.12, ease.sine], [r2, -.1], [r2 + .08, .42, ease.out], [T, .4], [T + .12, .2, ease.out], [T + .42, -.13, ease.inOut]]) : 0);
      const eyes = t < from + .3 ? 'wide' : t < r1 - .12 ? 'open' : t < B ? 'wide' : t < B + .13 ? 'effort' : t < down ? 'open' : t < tc ? (t > g1 && t < g1 + .17 ? 'effort' : 'open') : t < slide + .05 ? 'wide' : t < soak + .05 ? 'wide' : t < back - .02 ? 'happy' : t < r2 - .04 ? 'effort' : t < T ? 'wide' : t < T + .16 ? 'effort' : 'open';
      pip.pose({ ...p, squash: f.sq * edge + .04 * hop * Math.sin(t * 24), armL, armR: clamp(armR, .02, .97), turn: (-.34 * l + .34 * r) * (hold ? .75 : 1.5), lean: .1 * l - .1 * r + .07 * hop * Math.sin(t * 17) + .02 * drift(t, 3) * idle, eyes,
        sway: edge * (.16 * S.wobble(t, dive, 4, 5) + .2 * S.wobble(t, B, 5, 6) + .22 * S.wobble(t, g1 + .17, 4, 6) + .2 * S.wobble(t, tc, 4, 5) + .2 * S.wobble(t, T, 5, 7)) + .22 * hop * Math.sin(t * 17 - 1.1) + .05 * drift(t, 8) * idle });
    },
    hud(g, t) { const a = pulse(t, tc + .12, tc + .3, back - .05, back + .08); if (a <= 0) return; g.globalAlpha = a; g.font = '600 40px Sans'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#B8B8B8'; g.fillText('Magnified, illustration', 790, 1577); },
    camera(t, cam) { const p = pulse(t, down, down + .4, back - .03, back + .14); cam.zoom = 1.7 ** p; const w = (1 - 1 / cam.zoom) / (1 - 1 / 1.7); cam.tx = -1.06 * w; cam.ty = -1.75 * w; },
  };
}

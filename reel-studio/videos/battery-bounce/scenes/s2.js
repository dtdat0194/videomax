// s2: same size, same shape, so what changed? Pip shrinks and dives into the fresh cell.
import { SLAB_Y, pipRig } from './s1.js';
const R = .718, TINY = .3;

export default async function (S) {
  const { THREE, root, kit, cue, from, to, seg, keys, pulse, ease, wobble, clamp, lerp } = S;
  const world = new THREE.Group(), slab = await S.prop('slab'), cells = [await S.prop('cell'), await S.prop('cell')], core = await S.prop('core'), pip = kit.mascot(), rig = pipRig(S, pip);
  slab.position.y = SLAB_Y; world.add(slab, cells[1]); root.add(world, cells[0], core, pip);

  // rim flash: the outline of one cell, drawn just outside it
  const shape = (o, C) => { const s = new C(), P = [[.27 + o, 5 + o], [.27 + o, 4.78 + o], [.67 + o, 4.78 + o], [R + o, 4.72 + o], [R + o, .04 - o], [R - .04 + o, -o]]; s.moveTo(...P[0]); [...P.slice(1), ...P.slice().reverse().map(([x, y]) => [-x, y])].forEach(p => s.lineTo(...p)); s.closePath(); return s; };
  const ringOf = (a, b) => { const s = shape(b, THREE.Shape); s.holes.push(shape(a, THREE.Path)); const m = new THREE.Mesh(new THREE.ShapeGeometry(s), kit.mat.glow('#fff3d0', 1.5, { transparent: true, depthWrite: false })); m.geometry.translate(0, -2.5, 0); m.position.set(0, SLAB_Y + 2.5, .02); m.renderOrder = 12; root.add(m); return m; };
  const rim = [ringOf(.01, .11), ringOf(.10, .15)];
  // level line across both tops
  const level = new THREE.Mesh(new THREE.PlaneGeometry(1, .045), kit.mat.glow('#FCFAF8', 1.1, { transparent: true })); level.position.set(0, SLAB_Y + 5.02, -.3); root.add(level);

  const tSize = cue('l3', 'size'), tShape = cue('l3', 'shape'), tSo = cue('l3', 'so'), tCh = cue('l3', 'changed'), tShr = cue('l4', 'shrink'), tDown = cue('l4', 'down'), tStep = cue('l4', 'step'), tIn = cue('l4', 'inside'), tInE = cue('l4', 'inside', 'e');
  const go = tCh - .03, fall = go + .05, tLand = tCh + .28, { in: ein, out, back, sine, inOut } = ease, A = { x: -2, y: SLAB_Y };
  const sq = (t, t0, a, d = 12) => (t < t0 ? 0 : a * Math.exp(-(t - t0) * d) * Math.cos((t - t0) * 22));

  return {
    update(t) {
      // ---- the two cells: click together, melt into one outline, burst apart
      const gap = keys(t, [[from + .02, 2], [tSize, .72, ein], [tShape - .2, .72], [tShape - .11, .80, out], [tShape, 0, ein], [go, 0], [go + .24, 2, back]]);
      const merged = gap < .02, shiver = merged ? .045 * Math.sin(t * 95) * seg(t, tSo - .05, go, ein) : 0;
      const tilt = .07 * pulse(t, from + .08, tSize - .06, tSize - .05, tSize, sine) + .05 * wobble(t, tSize, 6, 12) - .10 * pulse(t, go, go + .04, go + .08, go + .17) + .09 * wobble(t, go + .17, 4, 9);
      const clack = sq(t, tSize, .55) + sq(t, tShape, .8) - .9 * seg(t, tSo, go, ein) * (t < go ? 1 : 0) + sq(t, go + .2, .45), jump = Math.abs(Math.sin(tilt)) * R;
      const k = keys(t, [[tDown, 0], [tStep, .3, ease.linear], [tIn, .42, ease.linear], [tInE + .1, 1, ease.linear]]), diving = t >= tDown;
      cells.forEach((c, i) => { const s = i ? 1 : -1; c.set({ squash: clamp(clack, -1, 1) }); c.visible = !(i && merged); c.scale.setScalar(1); c.position.set(s * gap + shiver, SLAB_Y + jump, i ? -.01 : 0); c.rotation.set(0, 0, -s * tilt); });
      const lid = diving ? 1 : 0, seat = keys(t, [[from, 5.5], [from + .15, 0, sine]]), tag = 1 - seg(t, go, go + .12), sh = 1 - seg(t, tShape - .1, tShape) + seg(t, go, go + .1);
      slab.set({ seat, tagL: tag, tagR: tag, markL: .21160 * (1 - seg(t, from, from + .09, out)), markR: 1.74240 * (1 - seg(t, from, from + .12, out)), shadowL: Math.abs(gap - 2) < .25 ? 0 : null, shadowR: Math.abs(gap - 2) < .25 ? 0 : null, dip: .8 * clamp(1 - (t - tLand) / .15) * (t >= tLand ? 1 : 0) });
      core.set({}); core.visible = false; world.scale.setScalar(1); world.position.set(0, 0, 0);
      if (lid) core.dive(cells[0], k, A, world);
      const sc = world.scale.x;

      const f = (t - tShape + .02) / .34, fk = clamp(f); rim.forEach((m, i) => { m.visible = f > 0 && f < 1; m.material.opacity = (1 - fk) ** (i ? 1 : .8); m.scale.set(1 + (i ? .55 : .07) * out(fk), 1 + (i ? .15 : .02) * out(fk), 1); });
      const lw = seg(t, tSize - .02, tSize + .14, out) * (1 - seg(t, tShape - .26, tShape - .14, ein)); level.visible = lw > .01; level.scale.x = 4.6 * lw;

      // ---- Pip
      let x = 0, y, z = 0, s = 1, rot = 0, turn = 0, footL = 0, footR = 0, lean = 0, squash = 0, armL, armR, eyes = 'open', sway = 0;
      if (t < tShape - .18) { // seat gone: hop, land with a foot on each top
        const u = clamp((t - from) / (tSize - from)); y = lerp(.9, .18, u) + .75 * 4 * u * (1 - u) * (1 - .25 * u);
        armL = armR = keys(t, [[from, .12], [from + .1, .74, out], [tSize - .03, .82], [tSize + .07, .30, out], [tSize + .2, .5, back], [tShape - .25, .5]]);
        eyes = t > from + .05 && t < tSize + .1 ? 'wide' : t > tSize + .22 ? 'happy' : 'open'; squash = -.1 * pulse(t, from + .02, from + .1, tSize - .08, tSize - .01) + sq(t, tSize, .3, 10);
        sway = .4 * wobble(t, from + .05, 5, 5) + .6 * wobble(t, tSize, 5, 6);
        // stamps once on each top: level
        const st = (a, d = .17) => { const q = clamp((t - a) / d); return q > 0 && q < 1 ? Math.sin(Math.PI * q) * .24 : 0; }; footL = st(tSize + .17) + 0; footR = st(tSize + .36);
        lean = -.16 * pulse(t, tSize + .15, tSize + .24, tSize + .29, tSize + .36) + .16 * pulse(t, tSize + .34, tSize + .43, tSize + .48, tSize + .54); squash += .09 * pulse(t, tSize + .32, tSize + .34, tSize + .35, tSize + .4) + .09 * pulse(t, tSize + .51, tSize + .53, tSize + .54, tSize + .57);
      } else if (t < fall) { // step up on the button, then ride the shiver
        const u = clamp((t - tShape + .18) / .2), sv = seg(t, tSo - .05, go, ein); y = lerp(.18, .4, u) + .55 * 4 * u * (1 - u) + sv * .05 * Math.abs(Math.sin(t * 60)); x = shiver;
        armL = armR = keys(t, [[tShape - .18, .5], [tShape - .08, .8, out], [tShape + .06, .18, out], [tSo, .15], [go, .55]]);
        squash = sq(t, tShape + .02, .26, 9) + .12 * sv + .07 * Math.sin((t - tShape - .2) * 20) * pulse(t, tShape + .2, tShape + .25, tSo - .08, tSo - .02); eyes = t < tShape + .06 ? 'wide' : t < tSo ? 'happy' : t > tCh - .06 ? 'wide' : 'open';
        turn = -.55 * pulse(t, tSo - .02, tSo + .08, tSo + .16, tSo + .26); lean = .26 * pulse(t, tSo - .02, tSo + .08, tSo + .2, go) ; sway = .6 * wobble(t, tShape + .02, 5, 6) + .3 * sv * Math.sin(t * 70);
      } else if (t < tStep) { // drop between them, look left, right, shrug, shrink in two bites
        const u = clamp((t - fall) / (tLand - fall)), n1 = tShr, n2 = tShr + .13; y = lerp(.4, SLAB_Y, u * u);
        const look = keys(t, [[tLand + .06, 0], [tLand + .16, -1, back], [tLand + .26, -1], [tLand + .37, 1, back], [tShr - .13, .9], [tShr - .05, 0]]);
        const shrug = pulse(t, tShr - .22, tShr - .12, tShr - .08, tShr - .01);
        s = keys(t, [[n1 - .01, 1], [n1 + .08, .48, back], [n2, .5], [n2 + .09, TINY, back]]); x = keys(t, [[n1, 0], [n1 + .1, -.3], [n2, -.3], [n2 + .1, -.7]]); z = keys(t, [[n1, 0], [n2 + .1, .95]]);
        const hop = (a, b, h) => { const q = clamp((t - a) / (b - a)); return h * 4 * q * (1 - q); }; if (u >= 1) y += hop(n1, n1 + .1, .35) + hop(n2, n2 + .1, .25) + hop(tDown + .1, tDown + .24, .12);
        armL = keys(t, [[fall, .55], [fall + .08, .92, out], [tLand, .85], [tLand + .1, .12, out]]) + .36 * shrug + .2 * pulse(t, tLand + .06, tLand + .16, tLand + .24, tLand + .34); armR = keys(t, [[fall, .55], [fall + .08, .92, out], [tLand, .85], [tLand + .1, .12, out]]) + .36 * shrug + .2 * pulse(t, tLand + .28, tLand + .37, tShr - .2, tShr - .1);
        squash = sq(t, tLand, .42, 10) - .12 * (u > .1 && u < 1 ? 1 : 0) - .09 * shrug + .3 * pulse(t, n1 - .06, n1, n1 + .03, n1 + .1) + .3 * pulse(t, n2 - .03, n2 + .01, n2 + .04, n2 + .12) + .3 * pulse(t, tStep - .12, tStep - .03, tStep - .01, tStep + .01);
        turn = .48 * look - .5 * pulse(t, tDown, tDown + .08, tStep, tStep + .1); lean = -.16 * look + .2 * pulse(t, tDown, tDown + .1, tStep - .06, tStep); rot = .12 * shrug * 0;
        eyes = t < tLand + .05 ? 'wide' : t > tShr - .05 && t < n2 + .1 ? 'effort' : 'open'; sway = .8 * wobble(t, tLand, 4, 5) + .6 * wobble(t, n1, 5, 6) + .5 * wobble(t, n2 + .08, 5, 5);
      } else { // leap in the cell's own space, so it grows with the dive, top of the leap = PIP-AIR
        const S1 = .7 / 6.128, e = [-2, (2.6 + .5) / 6.128 - 2.25, 1.5 / 6.128];
        const lx = keys(t, [[tStep, -.7], [tStep + .36, e[0], sine]]), ly = keys(t, [[tStep, SLAB_Y], [tStep + .26, e[1] + .33, out], [to, e[1], sine]]), lz = keys(t, [[tStep, .95], [tStep + .4, e[2]]]);
        const ls = keys(t, [[tStep, TINY], [tIn + .32, S1]]); s = ls * sc; rot = t < tIn + .2 ? 2 * Math.PI * seg(t, tStep + .06, tIn + .2, inOut) : 0;
        const c = 1.1 * s; x = world.position.x + sc * lx + c * Math.sin(rot); y = world.position.y + sc * ly + c * (1 - Math.cos(rot)); z = sc * lz;
        armL = armR = keys(t, [[tStep, .12], [tStep + .08, .95, out], [tIn, .3], [tIn + .25, .9, out], [to, .8]]); squash = -.14 * pulse(t, tStep, tStep + .05, tStep + .15, tIn) ; eyes = t > tIn ? 'wide' : 'happy';
        sway = -.5 * pulse(t, tStep, tStep + .1, tIn, tIn + .2) + .5 * wobble(t, tIn + .2, 4, 6) * (1 - seg(t, to - .1, to));
      }
      if (t >= tSize && t < fall) y -= .3 * clamp(clack, -1, 1);   // stays on the tops while they squash
      rig.pose({ x, y, z, s, rot, turn, lean, squash, armL, armR, eyes, sway }, { footL, footR });
    },
  };
}

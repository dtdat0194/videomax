// s8: nearly binned, held back. Then full / half / empty drop and freeze at the top of their bounce: one big step up, then level.
import { pipRig } from './s1.js';
export const ROW = { X: [-3, 0, 3], H: [.17, 1.15, 1.39], LV: [1, .5, 0], S: .8, G: .42, PIP: .7 };   // rebound of a 3.2 drop: 5, 36, 44 % (research c12)
export default async function (S) {
  const { THREE, root, kit, P, cue, from, to, seg, keys, pulse, ease, wobble, drift, lerp, clamp, bounceHeight } = S, E = ease, { X, H, LV } = ROW, TALL = 5 * ROW.S, DROP = 3.2, N = [0, 1, 2];
  const slab = await S.prop('slab'), bin = await S.prop('bin'), pip = kit.mascot(), rig = pipRig(S, pip), cells = [], gauges = [], blobs = []; slab.position.y = -4.6; root.add(slab, bin, pip);
  const shadow = () => { const b = kit.blob(1, 1); b.rotation.x = -Math.PI / 2; b.renderOrder = 1; root.add(b); return b; }, barM = N.map(() => kit.mat.soft(P.accent, { emissive: new THREE.Color(P.accent), emissiveIntensity: .3 })), barG = kit.rbox(1.3, 1, 1.1, .06); barG.translate(0, .5, 0);
  for (const i of N) { cells.push(await S.prop('cell')); gauges.push(await S.prop('gauge')); blobs.push(shadow()); root.add(cells[i], gauges[i]); } const binB = shadow(), bars = N.map(i => { const m = kit.mesh(barG, barM[i]); root.add(m); return m; });
  const white = kit.mat.glow('#ffffff', 1.25), amber = kit.mat.glow(P.accent, 1.35), segs = [0, 1].map(j => { const g = new THREE.CylinderGeometry(.06, .06, 1, 12); g.rotateZ(Math.PI / 2); g.translate(.5, 0, 0); const m = kit.mesh(g, j ? amber : white, { cast: false, receive: false }); root.add(m); return m; }), tip = kit.mesh(new THREE.SphereGeometry(.13, 18, 12), white, { cast: false, receive: false }); root.add(tip);
  const guide = [...Array(15)].map((_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.16, .045), kit.mat.glow('#ffffff', 1, { transparent: true })); m.position.set(.82 + i * .27, 0, .75); m.renderOrder = 15; root.add(m); return m; });
  const half = kit.label('half', { size: 50, weight: 850, color: P.ink }); root.add(half);

  const thr = cue('l15', 'throw'), out = cue('l15', 'out'), yet = cue('l15', 'yet'), row = cue('l15', 'yet', 'e'), bnc = cue('l16', 'bounce'), lev = cue('l16', 'levels'), flatE = cue('l16', 'off', 'e'), hf = cue('l16', 'half'), chg = cue('l16', 'charge');
  const grip = from + .21, hit = i => bnc - .05 + .1 * i, rel = i => hit(i) - Math.sqrt(2 * DROP / 120), apex = i => hit(i) + Math.sqrt(2 * H[i] / 120), on0 = hit(0) + .11, jA = on0 + .05, wA = lev + .05, wB = flatE, back = hf - .27, off = chg + .46, LAND = [[on0, 0], [lev, 1], [hf, 1]];
  const seat = t => t < row ? keys(t, [[from, 5.5], [from + .04, 5.55, E.out], [from + .18, 1.42, E.inOut], [grip, 1.5, E.sine], [thr + .03, 5.6, E.inOut], [thr + .12, 5.5, E.sine], [out - .07, 5.5], [out, 5.62, E.sine], [yet, 3.6, k => k * k * (1.35 - .35 * k)]]) - .2 * wobble(t, yet, 6, 9) : Math.max(0, 3.6 * (1 - seg(t, row, row + .14, E.in)));
  const press = (t, i) => LAND.reduce((s, [l, j]) => s + (i === j ? .12 * pulse(t, l - .01, l + .04, l + .05, l + .2) : 0), 0) + (i === 2 ? .07 * pulse(t, wB - .04, wB + .02, wB + .03, back) : 0);
  const born = rel(2) - .26;
  /** x, height of the base over the slab, scale. Each cell leaps to the same height, then falls by gravity */
  const cell = (t, i) => {
    if (t >= rel(i)) return [X[i], t < apex(i) ? bounceHeight(t, rel(i), DROP, [Math.sqrt(H[i] / DROP)], 120).y : H[i] + .06 * Math.sin((t - apex(i)) * 26) * Math.exp(-(t - apex(i)) * 9) * (1 - seg(t, off, to - .05)) - press(t, i), ROW.S];
    const up = k => 1 - (1 - k) ** 2;
    if (i === 0) { const k = clamp((t - row) / (rel(0) - row)); return [lerp(-2, X[0], E.sine(k)), DROP * up(k), lerp(1, ROW.S, E.sine(k))]; }
    if (i === 1) { const k = clamp((t - row) / (rel(1) - row)), q = seg(t, row + .09, rel(1), E.sine); return [lerp(2, 0, q), t < grip ? 0 : t < row ? seat(t) - 1.5 : lerp(seat(row - .001) - 1.5, DROP, up(clamp(k * 1.25)) ), lerp(1, ROW.S, q)]; }
    const k = clamp((t - born) / (rel(2) - born)); return [X[2], DROP * up(k), ROW.S * clamp(k * 2.2)];
  };
  const topY = (t, i) => -4.6 + cell(t, i)[1] + TALL, lineY = (t, x) => x < 0 ? lerp(topY(t, 0), topY(t, 1), (x + 3) / 3) : lerp(topY(t, 1), topY(t, 2), x / 3), T = i => -4.6 + H[i] + TALL;
  const hop = (t, a, b, i, j, h) => { const k = clamp((t - a) / (b - a)); return [lerp(X[i], X[j], .5 * k + .5 * E.sine(k)), lerp(T(i), T(j), k) + 4 * h * k * (1 - k)]; };
  const pipAt = t => {   // feet x, y, size
    if (t < row) return [0, -4.6 + seat(t), 1];
    if (t < on0) { const k = clamp((t - row) / (on0 - row)); return [lerp(0, X[0], .4 * k + .6 * E.sine(k)), lerp(-4.6 + seat(row - .001), T(0), k) + 4 * 2.5 * k * (1 - k), lerp(1, ROW.PIP, E.sine(k))]; }
    if (t < jA) return [X[0], topY(t, 0), ROW.PIP];
    if (t < lev) return [...hop(t, jA, lev, 0, 1, .55), ROW.PIP];
    if (t < back) { const x = X[2] * keys(t, [[wA, 0], [wB, 1, k => .55 * k + .45 * E.sine(k)]]); return [x, lineY(t, x), ROW.PIP]; }
    if (t < hf) return [...hop(t, back, hf, 2, 1, .36), ROW.PIP];
    return [0, topY(t, 1), ROW.PIP];
  };
  return {
    update(t) {
      const idle = seg(t, from, from + .2, E.sine) * (1 - seg(t, to - .2, to, E.sine)), clr = 1 - seg(t, from, from + .09, E.in), [fx, fy, fs] = pipAt(t), dip = N.reduce((m, i) => Math.max(m, .8 * Math.sin(Math.PI * clamp((t - hit(i)) / .12))), 0), ground = -4.6 - .06 * dip;
      slab.set({ seat: seat(t), tagL: clr, tagR: clr, markL: .21 * clr, markR: 1.742 * clr, dip });
      const shade = (b, x, h, s, a = 1) => { const k = clamp(h / 4), w = (2.7 + 1.4 * k) * s; b.visible = s > .01; b.position.set(x, ground + .008, 0); b.scale.set(w, w, 1); b.material.opacity = a * .95 * (1 - .78 * Math.sqrt(k)); };
      const done = seg(t, off, to - .05, E.in), pulseH = pulse(t, hf - .01, hf + .06, hf + .1, hf + .34, E.sine) + .45 * pulse(t, chg + .02, chg + .1, chg + .13, chg + .32, E.sine);
      for (const i of N) {
        const [x, h, s] = cell(t, i), vis = i < 2 || t > born, up = t >= hit(i), c = cells[i]; c.visible = blobs[i].visible = vis;
        c.position.set(x, t < rel(i) && h < .01 ? ground : -4.6 + h, 0); c.scale.setScalar(Math.max(.001, s));
        c.rotation.z = i === 1 ? (.05 * wobble(t, yet, 5, 7) + .02 * wobble(t, thr + .05, 5, 8)) * (t < row) + .2 * Math.sin(Math.PI * seg(t, row + .05, rel(1))) : i === 0 ? .14 * Math.sin(Math.PI * seg(t, row, rel(0))) : 0;
        c.set({ squash: .9 * pulse(t, hit(i) - .004, hit(i) + .01, hit(i) + .025, hit(i) + .09) - .6 * pulse(t, hit(i) + .03, hit(i) + .08, apex(i), apex(i) + .15) + (i === 1 ? .6 * wobble(t, yet, 7, 9) * (t < row) : 0) + 6 * press(t, i) - .5 * (i === 0 ? pulse(t, row, row + .05, row + .1, rel(0)) : 0) });
        if (vis) shade(blobs[i], x, h, s);
        const bh = up ? h * (1 - done) : 0, hot = i ? .4 * pulse(t, i === 1 ? lev - .02 : wB - .06, i === 1 ? lev + .05 : wB + .02, i === 1 ? lev + .1 : wB + .06, i === 1 ? lev + .4 : wB + .3) + .35 * pulseH * (i === 1) : 0; bars[i].visible = bh > .02; bars[i].position.set(x, ground, 0); bars[i].scale.set(1, Math.max(.01, bh), 1); barM[i].emissiveIntensity = .3 + hot;
        const gk = clamp((t - row - .1 - .05 * i) / .2), g = gauges[i]; g.visible = gk > 0; g.position.set(X[i], -5.06, 2.55); g.scale.setScalar(ROW.G * (1 + .1 * (press(t, i) / .12) * (i !== 1 || t < hf - .1) + .2 * pulseH * (i === 1))); g.set({ level: LV[i], pop: gk });
      }
      const bx = keys(t, [[thr - .03, 8.2], [thr + .2, 1.9, E.out], [thr + .29, 2, E.sine], [row + .07, 2], [row + .22, 8.4, E.in]]); bin.visible = bx < 8.15;
      bin.rotation.z = .09 * pulse(t, thr, thr + .05, thr + .1, thr + .24) - .05 * wobble(t, thr + .2, 4, 9) * (t < row) - .2 * seg(t, row + .06, row + .17) + .02 * wobble(t, yet, 9, 9) * (t < row); bin.position.set(bx, -4.6 + .9 * Math.abs(Math.sin(bin.rotation.z)), 0); shade(binB, bx, 0, bin.visible ? 1.35 : 0, .9);

      // the curve: Pip's feet draw it. White = climbing, amber = level. Erased from the left at the very end
      const far = keys(t, [[lev, 0], [wA, 0], [wB, 3, E.linear]]), b0 = t < wA ? fx : t < wB ? fx : 3, a = lerp(-3, 3, done), on = t >= on0 && done < .99;
      segs.forEach((m, j) => { const x0 = Math.max(X[j], a), x1 = Math.min(X[j + 1], b0); m.visible = on && x1 - x0 > .01; if (!m.visible) return; const y0 = lineY(t, x0), y1 = lineY(t, x1); m.position.set(x0, y0 + .03, 0); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); const w = j ? 1.5 + .8 * pulse(t, wB - .03, wB + .05, wB + .08, wB + .25) + .5 * pulseH : 1; m.scale.set(Math.hypot(x1 - x0, y1 - y0), w, w); });
      const run = clamp((t - chg - .04) / .3), tx = run > 0 && run < 1 ? 3 * E.sine(run) : b0; tip.visible = on && b0 > a + .02; tip.material = b0 > .05 ? amber : white; tip.position.set(tx, lineY(t, tx) + .03, 0); tip.scale.setScalar(1 + .8 * Math.sin(Math.PI * run));
      // level guide at the height of the half bar: dashes run to the right edge together with Pip
      guide.forEach((m, i) => { const k = seg(t, lev + .02 + i * .03, lev + .1 + i * .03, E.out) * (1 - seg(t, off + i * .006, off + .07 + i * .006)); m.visible = k > .01; m.position.y = -4.6 + H[1]; m.material.opacity = .95 * k; m.scale.x = k; });
      const hk = seg(t, lev + .02, lev + .16, E.back) * (1 - seg(t, off - .02, off + .08, E.in)); half.visible = hk > .02; half.scale.setScalar(Math.max(.01, hk * (1 + .18 * pulseH))); half.position.set(0, -4.6 + .56, .72 + .5 * pulseH);

      // Pip
      const fly = t >= row && t < on0, leap = t >= jA && t < lev, ret = t >= back && t < hf, air = fly || leap || ret, walk = t > wA && t < wB, wk = clamp((t - wA) / (wB - wA)), arc = (a0, b1) => Math.sin(Math.PI * clamp((t - a0) / (b1 - a0))), fade = 1 - seg(t, to - .1, to - .01);
      const vs = clamp((seat(t) - seat(t - .05)) * (t < row), -1, 1), pull = pulse(t, yet - .04, yet + .03, row - .02, row), tug = Math.sin((t - yet) * 21) * pull, g1 = seg(t, from + .14, grip, E.out), free = clamp(-vs * .5, -.05, .45), swing = walk ? .1 * Math.sin(wk * 7 * Math.PI) * Math.sin(Math.PI * wk) ** .3 : 0;
      const ups = (fly ? .55 * arc(row, on0) : 0) + .5 * (leap ? arc(jA, lev) : 0) + .55 * (ret ? arc(back, hf) : 0) + .1 * (walk ? 1 : 0) + .3 * pulse(t, lev - .02, lev + .02, lev + .03, wA + .1) + .42 * pulse(t, hf - .06, hf + .06, hf + .2, chg + .06) + .25 * pulse(t, wB - .03, wB + .02, wB + .03, back + .02), nod = pulse(t, chg + .04, chg + .12, chg + .16, chg + .3);
      const armR = t < row ? lerp(.12 + free * (1 - g1), .5, g1) : .12 + ups + swing + .38 * (1 - seg(t, row, row + .07)) + .38 * pulse(t, chg - .02, chg + .1, off - .05, off + .08, E.back), armL = t < row ? .12 + free + .3 * pull + .05 * tug : .12 + ups - swing + .3 * (1 - seg(t, row, row + .07)) + .05 * nod;
      const squash = t < row ? .14 * pulse(t, from, from + .04, from + .05, from + .12) - .14 * pulse(t, from + .05, from + .09, from + .12, from + .18) + .25 * wobble(t, from + .18, 5, 12) + .2 * pull + .05 * tug + .1 * wobble(t, thr + .04, 5, 10)
        : .2 * (1 - seg(t, row, row + .05)) - .13 * (air ? arc(fly ? row : leap ? jA : back, fly ? on0 : leap ? lev : hf) : 0) + LAND.reduce((s, [l], i) => s + (i < 2 ? .28 : .42) * wobble(t, l, i < 1 ? 7 : 4.5, 12) * (i || t < jA ? 1 : 0), 0) * (air ? .2 : 1) + .2 * wobble(t, wB, 5, 13) * (t < back) + .18 * pulse(t, back - .08, back - .015, back, back + .03) + .12 * nod + .02 * idle * Math.sin((t - chg) * 9) * (t > chg);
      const eyes = t < grip ? (t < from + .03 ? 'open' : 'wide') : t < out ? 'open' : t < yet - .02 ? 'wide' : t < row ? 'effort' : t < lev ? 'wide' : t < back - .02 ? 'happy' : t < hf ? 'wide' : t < off + .05 ? 'happy' : 'open';
      const held = t >= grip && t < row ? 1 : 0;
      rig.pose({ x: fx, y: fy, z: fly ? 1.6 * arc(row, on0) : 0, s: fs, squash, armL, armR, eyes, walk: walk ? wk * 7 : null,
        turn: .35 * pulse(t, thr - .05, thr + .03, out - .05, out) - .5 * pulse(t, row, row + .05, on0 - .06, on0) + .5 * pulse(t, on0 - .02, jA + .02, lev - .05, lev) + .55 * pulse(t, wA - .03, wA + .05, wB - .03, wB + .05) - .5 * pulse(t, back - .04, back + .03, hf - .06, hf) + .5 * pulse(t, chg - .06, chg + .06, off - .05, off + .08),
        lean: .16 * pull + .04 * tug + .22 * pulse(t, row, row + .06, on0 - .1, on0) - .2 * (leap ? arc(jA, lev) : 0) + .2 * (ret ? arc(back, hf) : 0) - .1 * pulse(t, wA, wA + .06, wB - .08, wB) - .06 * pulse(t, chg - .02, chg + .1, off - .05, off + .08) + .015 * idle * drift(t, 4, .7),
        sway: .35 * wobble(t, from + .18, 5, 7) + .6 * wobble(t, yet, 5, 5) * (t < row) - .5 * (fly ? arc(row, on0) : 0) + (.5 * wobble(t, on0, 5, 8) + .5 * wobble(t, lev, 5, 8) - .5 * wobble(t, wB, 5, 9) + .6 * wobble(t, hf, 4.5, 6) + .3 * nod) * fade + .3 * pulse(t, wA, wA + .1, wB - .05, wB) },
        { R: { p: [cells[1].position.x - .74, fy + 1.1, .1], k: held * .9 } });
    },
    camera(t, cam) { const k = pulse(t, rel(0) + .04, lev - .1, off - .02, to - .01); cam.zoom = lerp(1, 1.28, k); cam.ty = -.9 * k; cam.y = .05 * wobble(t, yet, 9, 12) + .05 * wobble(t, hit(0), 10, 14) + .03 * wobble(t, hf, 9, 14); },
  };
}

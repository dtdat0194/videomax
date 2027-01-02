// s8 SHUT IT OFF: another pipe, already split. Two Pips shut the main valve; the flood happens only in P4's thought cloud.
import { setup, over, HOME, ROW, ROW_HOME, DEF, add, mix, lag, idle, blink, hop, tag } from './s1.js';
import { pin, look, zoomOn } from './s6.js';
import { TRICKLE_END } from './s7.js';
export default async function (S) {
  const st = await setup(S, { lines: 2 }), { THREE, kit, cue, from, to, seg, keys, pulse, ease, wobble, lerp, clamp } = S;
  const mv = tag(S, 'Main valve', -3.3, -3.6, 1.6), off = tag(S, 'Main water off', -3.08, -3.6, 1.6, { size: 40 }), open = tag(S, 'If the main stays on', 1.25, 3.32, 1.6, { size: 40 });
  const tSp = cue('l13', 'split?'), tSh = cue('l13', 'Shut'), tOff = cue('l13', 'off'), tFi = cue('l13', 'first.'), t14 = cue('l14', 0), tFl = cue('l14', 'flood'), tOft = cue('l14', 'often'), tWa = cue('l14', 'waits'), tFor = cue('l14', 'for'), tTh = cue('l14', 'thaw.');
  const ptr = kit.mesh(new THREE.PlaneGeometry(.06, .62), kit.mat.glow('#FFFFFF', .9), { cast: false, receive: false }); ptr.position.set(-4.42, -2.95, 1.55); S.root.add(ptr);   // from the tag up to the valve
  // the flood in the cloud: small copies of pipe and fill, and water that rises along the cloud's floor
  const mini = new THREE.Group(); mini.scale.setScalar(.55); mini.position.set(.6, .795, 0); st.stage.cloudSlot.add(mini); const pipe = await S.prop('pipe'), fill = await S.prop('fill'); mini.add(pipe, fill);
  const flood = kit.mesh(new THREE.SphereGeometry(1, 40, 12), kit.mat.plastic('#3F8FE0', { emissive: '#2A6FC4', emissiveIntensity: .35 }), { cast: false, receive: false }); st.stage.cloudSlot.add(flood);
  const GAP = 13.2, tIn = from + .35, tGo = tSp + .22, tGrip = tSh - .02, tStop = tFi, tEnd = to - .22, K = new THREE.Vector3(), HEAVE = [tOff - .05, tOff + .22, tOff + .5];
  const VALVE = { ...ROW[0], x: -3.7, z: -.05, turn: -1.2, eyes: 'effort' }, HOLD = { ...ROW[1], x: -2.86, z: -.12, turn: -1.2, eyes: 'effort' };
  const view = t => zoomOn(1 + .06 * pulse(t, tSh - .15, tSh + .1, tFi + .05, tFi + .35), -1.5, -1.6);
  return {
    update(t) {
      const sl = keys(t, [[from + .03, 0], [tIn, 1, k => 1 - (1 - k) ** 2.2 * (1 - k * .2)]]), wheel = HEAVE.reduce((s, a, i) => s + 2 / 3 * seg(t, a, i === 2 ? tStop : a + .2, ease.out), 0), pull = HEAVE.reduce((s, a, i) => s + pulse(t, a, a + .09, a + .12, i === 2 ? tStop + .02 : a + .24), 0);
      const d0 = tSp + .02, drip = t > d0 && t < d0 + .6 ? (t - d0) / .6 : 0, gush = seg(t, tTh - .3, tTh - .21), away = seg(t, tEnd, to - .035, ease.linear), grab = pulse(t, tGrip - .06, tGrip + .04, tStop, tStop + .04);
      const home = to - .2;
      const pips = ROW.map((p, i) => {
        const a = from + .092 + .03 * i; let o = hop(t, a, a + .26, p, p, .42); o = add(o, { lean: .16 * pulse(t, a, a + .1, a + .2, a + .4) });
        if (i < 2) { const P = [VALVE, HOLD][i], g = tGo + .03 * i, f = tStop + .03 * i;
          if (t > g - .1) o = hop(t, g, tGrip - .03 + .03 * i, p, P, .22);
          o = add(o, { lean: -.2 * pull + .07 * (t > tGrip && t < tStop), squash: .07 * pull });
          const sit = pulse(t, f, f + .08, tOft - .05 + .08 * i, tOft + .12 + .08 * i); o = add(o, { squash: .28 * sit + .08 * wobble(t, f + .08, 6, 9), lean: -.22 * sit, x: .12 * sit, turn: 1.1 * sit, armL: .12 * sit, armR: .12 * sit }); if (t > f) o.eyes = t < f + .3 ? 'shut' : 'happy';
          if (t > tFl) o = mix(o, p, seg(t, tOft, tOft + .25)); }
        if (i > 2) { const q = pulse(t, tSp - .1 + (i === 3 ? .1 : 0), tSp + .05 + (i === 3 ? .1 : 0), tSh - .05, tSh + .15, ease.back); o = add(o, i === 4 ? { armL: .3 * q, turn: -.5 * q, lean: .08 * q } : { armR: .3 * q, turn: .6 * q, lean: -.08 * q }); }
        if (i > 1) o = add(o, { turn: -.7 * pulse(t, tSh + .05 * i, tSh + .2 + .05 * i, tFi + .2, tFi + .4), squash: .07 * pull });   // they watch the work
        const up = tFl - .12 + lag([4, 3, 5, 2, 1], i, .07), look = pulse(t, up, up + .16, tEnd - .02, tEnd + .1); o = add(o, { pitch: -.3 * look, turn: [.5, .35, .15, 0, -.5][i] * look });
        const s = tTh - .04 + lag([3, 4, 5, 2, 1], i, .05), fl = pulse(t, s, s + .07, s + .14, s + .3); o = add(o, { squash: .17 * fl, armL: .3 * fl, armR: .3 * fl, x: .02 * fl * Math.sin(t * 70) }); if (t > s && look > .1) o.eyes = 'wide';
        o = mix(o, ROW_HOME[i], seg(t, home, to - .03)); o = add(o, idle(t, i, from, to));
        if (o.eyes === 'open' && blink(t, i, from, to)) o.eyes = 'shut'; return o;
      });
      const pose = { ...over(TRICKLE_END, { stage: { pool: seg(t, from + .22, tIn + .05, ease.out), cloud: seg(t, t14 + .05, tFl + .13, ease.linear) * (1 - away), cloudFrom: -.1 } }),
        x: -GAP * sl, B: { ...over(HOME, { pipe: { wheel: t >= tStop ? 2 : wheel, shake: .5 * pull }, fill: { drip } }), x: GAP * (1 - sl) }, pips };
      if (grab > 0) { st.line[1].pipe.wheel.getWorldPosition(K); const a = wheel * 2 * Math.PI, dip = .1 * pull; pips[0].L = { p: [K.x - .02, K.y + .1 - dip, K.z - .05], k: grab, world: true }; pips[0].R = { p: [K.x, K.y - .1 - dip, K.z + .12], k: grab, world: true }; pips[1].L = { p: [pips[0].x + .3, pips[0].y + .6, .0], k: grab, world: true }; pips[1].R = { p: [pips[0].x + .34, pips[0].y + .5, .25], k: grab, world: true }; }
      st.draw(t, pose); st.line[1].g.visible = true;
      const melt = seg(t, tWa - .08, tTh - .24, ease.sine), ft = t - tTh; pipe.set({ ...DEF.pipe, cut: 1, split: 1, frost: 1 - .75 * melt, t }); fill.set({ ...DEF.fill, grow: 1, tip: -1.1, chips: 1 - melt, melt, flow: gush, gush, t: ft });
      const rise = seg(t, tTh - .1, tEnd, ease.out); flood.visible = rise > .01; flood.scale.set(.5 + 1.15 * rise, .02 + .13 * rise, .3); flood.position.set(1.3 - .25 * rise, -1.27, .1);
      const v = view(t); mv.show(t, tSh, tFi - .02); ptr.visible = mv.visible; ptr.scale.y = mv.scale.y; pin(mv, v); off.show(t, tFi, tOft); pin(off, v); open.show(t, tFl + .05, tEnd + .04);
    },
    camera(t, cam) { look(cam, view(t)); },
  };
}

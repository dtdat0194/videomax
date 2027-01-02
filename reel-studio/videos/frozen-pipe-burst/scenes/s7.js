// s7 THE WAY OUT: back to the same night, faucet trickling. The ice still closes, but the pushed water leaves. Not a guarantee.
import { setup, over, CUT_TRICKLE, ROW, ROW_BACK, LEVER, add, mix, lag, idle, blink, hop, shiver, tag, illus } from './s1.js';
import { pin, look, zoomOn } from './s6.js';
/** how this scene ends: the plug is closed, nothing runs any more, the faucet is still open */
export const TRICKLE_END = over(CUT_TRICKLE, { faucet: { stream: 0 }, fill: { flow: 0 } });
export default async function (S) {
  const st = await setup(S), { THREE, cue, from, to, seg, keys, pulse, ease, wobble, lerp, clamp } = S, il = illus(S);
  const night = tag(S, 'Back to that night', 2.42, -3.6), out = tag(S, 'way out', 2.3, -3.75), no = tag(S, 'Not a guarantee', 2.3, -3.75, 2.2, { size: 40 });
  const tLv = cue('l11', 'leave'), tTr = cue('l11', 'trickling,'), tThat = cue('l11', 'that'), tWat = cue('l11', 'water'), tWay = cue('l11', 'way'), tOut = cue('l11', 'out.'), t12 = cue('l12', 0), tFr = cue('l12', 'freeze.'), tLess = cue('l12', 'less'), tLik = cue('l12', 'likely'), tBu = cue('l12', 'burst.');
  const tBack = from + .35, tUp = tLv + .32, tOpen = tTr - .03, tDown = tFr + .06, K = new THREE.Vector3(), HANDLE = { ...LEVER, lean: 0, squash: 0, eyes: 'open', turn: .25 };
  const tDry = tFr + .3, FALL = [tDry + .02, tDry + .22];
  const drops = FALL.map(() => { const m = S.kit.mesh(new THREE.SphereGeometry(.085, 20, 14), S.kit.mat.plastic('#6FB2F2', { emissive: '#3F8FE0', emissiveIntensity: .35 }), { cast: false }); S.root.add(m); return m; });
  // pan right, so that lever, spout and stream are clear of the app's buttons; then the gauge
  const view = t => { const pan = 1.45 * pulse(t, tLv - .03, tTr - .08, tFr + .52, tLess), v = zoomOn(1 + .08 * pulse(t, tFr + .52, tLess, tBu + .05, to - .04), .4, -2.6); v[1] += pan; return v; };
  return {
    update(t) {
      const back = seg(t, from, tBack, ease.linear), turn = seg(t, tOpen, tTr + .17, ease.back), close = seg(t, tThat, tOut, ease.sine), shut = seg(t, tFr - .04, tFr + .24, ease.sine), dry = 1 - seg(t, tFr, tDry, ease.sine), fr = seg(t, tFr - .05, tFr + .4, ease.out), swell = pulse(t, tOut, tOut + .1, tOut + .18, tOut + .42);
      const pips = ROW.map((p, i) => {
        const l = lag([5, 4, 3, 2, 1], i, .035);
        let o = i === 4 ? null : hop(t, from + .092 + l, from + .32 + l, ROW_BACK[i], p, .2);
        if (i === 4) {   // to the lever, lift it, home again, wipe the brow
          o = t < tDown - .1 ? hop(t, tLv - .02, tUp, mix(ROW_BACK[4], p, seg(t, from, from + .15)), HANDLE, .42) : hop(t, tDown, tDown + .32, HANDLE, p, .42);
          const lift = pulse(t, tOpen - .12, tOpen, tTr + .15, tTr + .3); o = add(o, { squash: .16 * pulse(t, tOpen - .14, tOpen - .03, tOpen, tOpen + .12) - .08 * lift, lean: -.06 * lift }); if (lift > .4) o.eyes = 'effort'; else if (t > tTr + .3 && t < tDown) o.eyes = 'happy';
          const w = pulse(t, tLik + .1, tLik + .25, to - .32, to - .14); if (w > .01) { o.R = { p: [.1 + .22 * Math.sin((t - tBu) * 19), 1.36, 1.02], k: w }; o.eyes = 'happy'; o = add(o, { lean: .05 * w }); }
        }
        o = add(o, idle(t, i, from, to));
        if (i > 0 && i < 4) { const a = tWat + .12 * i; o = add(o, { turn: -.75 * pulse(t, tThat - .1, tThat + .06, a, a + .01) + lerp(-.75, .8, seg(t, a, a + .22)) * pulse(t, a, a + .001, tOut + .25 + .05 * i, tOut + .45 + .05 * i), lean: -.07 * pulse(t, a, a + .2, tOut + .25, tOut + .45) }); }
        if (i === 0) { const c = pulse(t, tFr - .05, tFr + .08, tLess + .1, tLess + .35); o = add(o, shiver(t, 1.4 * c), { turn: .2 * c }); if (c > .4) o.eyes = 'effort'; }
        if (i === 2) { const c = pulse(t, tLess - .12, tLess + .04, tBu + .05, to - .16); o = add(o, { pitch: .2 * c, turn: .3 * c, squash: .05 * c, armL: .62 * seg(t, tLik - .05, tLik + .1, ease.back) * (1 - seg(t, tBu + .05, to - .16)), armR: .62 * seg(t, tLik - .05, tLik + .1, ease.back) * (1 - seg(t, tBu + .05, to - .16)) }); if (c > .4) o.eyes = 'wide'; }
        if (i === 3) { const c = pulse(t, tFr + .2, tFr + .5, tBu - .02, tBu + .28); o = add(o, { x: .42 * c, turn: .35 * c, lean: -.12 * c, armR: .2 * c }); o.y += .12 * Math.sin(Math.PI * c); }
        if (i === 1) o = add(o, { turn: .5 * pulse(t, tLess, tLess + .15, tBu, tBu + .2), squash: .06 * pulse(t, tLess, tLess + .08, tLess + .12, tLess + .3) });
        if (o.eyes === 'open' && blink(t, i, from, to)) o.eyes = 'shut'; return o;
      });
      const mk = pulse(t, tFr + .32, tFr + .5, tBu - .1, tBu + .04), pose = { ...over(TRICKLE_END, {
        pipe: { split: 1 - seg(t, from, from + .25, ease.linear), heal: back % 1, frost: lerp(1, .3, seg(t, from, tBack)) + .7 * fr },
        fill: { grow: lerp(1, .35, seg(t, from, tBack)) + .47 * close + .18 * shut, tip: lerp(-1.1, -1.8, seg(t, from, tBack)) + .7 * close, chips: 1 - seg(t, from, from + .2), flow: seg(t, tTr, tTr + .25) * dry },
        faucet: { open: .35 * turn, stream: (.45 * seg(t, tTr + .02, tTr + .2, ease.out) + .25 * swell) * dry, bead: Math.max(...FALL.map(f => seg(t, f - .16, f) * (t < f))) },
        gauge: { needle: keys(t, [[from, .04], [tBack, .1], [tWay, .1], [tOut, .12], [tLess - .04, .12], [tLess + .08, .25, ease.out], [tLess + .4, .12], [tLik + .2, .12], [tLik + .28, .16], [tLik + .45, .12]]) },
        stage: { pool: 1 - seg(t, from, from + .3) },
      }), pips, mag: { pip: 3, hand: 'R', aim: [1.4 + .18 * Math.sin((t - tLess) * 5), -1.2, 1.35], k: mk } };
      const held = pulse(t, tUp - .05, tUp + .05, tDown - .1, tDown);
      if (held > 0) { st.draw(t, pose); st.faucet.knob.getWorldPosition(K); pips[4].R = { p: [K.x - .04, K.y - .1, K.z + .1], k: held, world: true }; pips[4].L = { p: [K.x - .42, K.y - .1, K.z + .14], k: held, world: true }; }
      st.draw(t, pose);
      const v = view(t); il.show(t, from, to - .01); pin(il, v); night.show(t, from + .02, tTr - .06); out.show(t, tOut, tFr); no.show(t, tLess, tBu + .3); pin(no, v);
      drops.forEach((m, i) => { const q = (t - FALL[i]) / .24; m.visible = q > 0 && q < 1; m.position.set(4.05, -3.25 - 1.2 * q * q, .9); m.scale.set(.85, 1.25, .85); });
    },
    camera(t, cam) { look(cam, view(t)); },
  };
}

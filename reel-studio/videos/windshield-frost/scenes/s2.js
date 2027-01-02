// s2: same air, same car, but clear glass under the carport. A calm, clear night. So what froze it? Ends close on the frosted car (CAM-OPEN).
import { setup, pill, setCam, mixCam, idle, blink, lag, faceTo, jump, land } from './s1.js';
import { ROW, CAM_HOME, CAM_OPEN, GLASS_OPEN, GLASS_PORT } from '../props/poses.js';
/** world point on a windshield, u right, v up along the glass, d in front of it */
const onGlass = (G, u, v, d = .12) => [G.x + u, G.y + v * Math.cos(G.rx) - d * Math.sin(G.rx), G.z + v * Math.sin(G.rx) + d * Math.cos(G.rx)];
export default async function (S) {
  const { THREE, root, kit, cue, from, to, seg, keys, pulse, ease, wobble, clamp, lerp } = S, { back, out, sine } = ease, st = await setup(S), TAU = Math.PI * 2;
  const tCar = cue('l3', 'carport'), tSame = cue('l3', 'Same'), tClr = cue('l3', 'clear'), tGl = cue('l3', 'glass'), t4 = cue('l4', 0), tC2 = cue('l4', 'clear'), tCalm = cue('l4', 'calm'), tSo = cue('l4', 'So'), tFr = cue('l4', 'froze'), tIt = cue('l4', 'it');
  const same = pill(S, 'Same air', [0, -2.35, 1.2]), B5 = { x: 1.75, y: -1.96, z: -2.0 }, B3 = { x: -3.5, y: -1.96, z: -2.0 };
  const up5 = tClr - .36, dn5 = tGl + .3, off5 = t4 + .06, up3 = tFr - .4, on3 = tFr - .1, k2 = tFr + .13, dn3 = tFr + .25, off3 = to - .18, CAMS = { ...CAM_HOME, tx: .35, zoom: 1.04 };
  // frost crumbs under the knuckle
  const rnd = S.rng(5), hitP = onGlass(GLASS_OPEN, -.22, -.2), crumbs = [...Array(14)].map((_, i) => { const m = kit.mesh(new THREE.OctahedronGeometry(.045 + .04 * rnd()), kit.mat.glow('#E6F1FF', 1.05), { cast: false }); m.userData = { t0: i % 2 ? k2 : tFr, v: [(rnd() - .5) * 2.4, .6 + 1.6 * rnd(), .8 + 1.4 * rnd()], w: rnd() * 9 }; root.add(m); return m; });
  return {
    update(t) {
      const gust = pulse(t, t4 - .05, t4 + .16, tC2 + .02, tCalm + .06), breath = pulse(t, tCalm - .08, tCalm + .16, tCalm + .3, tSo + .05, sine), quiet = 1 - pulse(t, tCalm - .05, tCalm + .05, tCalm + .3, tCalm + .42);
      const pips = ROW.map((R, i) => {
        const I = idle(S, t, i, quiet), a = tCar - .06 + lag([4, 3, 2, 1, 5], i, .07), look = pulse(t, a, a + .2, t4 - .05 + i * .03, t4 + .2 + i * .03, back), s0 = tSame + .05 + Math.abs(R.x) * .05, c = tSo - .02 + lag([3, 2, 4, 1, 5], i, .05), q = pulse(t, c, c + .2, to - .28, to - .02);
        const p = { rot: I.rot - .1 * gust, sway: I.sway - .55 * gust + .12 * Math.sin(t * 31 + i) * gust, squash: I.squash - .07 * breath + land(t, s0, .07), turn: R.turn + (faceTo(R.x, 3.2) - R.turn) * look + ([-.1, .15, 0, -.55, -.5][i]) * q, up: .25 * q,
          armL: .12 + .05 * breath, armR: .12 + .05 * breath, eyes: breath > .35 ? 'shut' : t > tGl && t < t4 && i < 4 ? 'wide' : blink(S, t, i) ? 'shut' : 'open' };
        if (i === 4) { // shows its clean glass: jump, two strokes, lean back, down
          const on = t < tGl ? jump(t, up5, tClr - .03, R, B5, .75) : jump(t, dn5, off5, B5, R, .7), y = seg(t, up5, tClr - .05) * (1 - seg(t, tGl + .02, tGl + .17, back)), wp = seg(t, tClr - .05, tClr + .05) * (1 - seg(t, tGl, tGl + .1)), ph = clamp((t - tClr) / (tGl + .02 - tClr));
          const wave = pulse(t, from + .03, from + .2, tSame - .05, tSame + .15, back), pr = pulse(t, tGl + .05, tGl + .2, dn5 - .06, dn5 + .02, back);
          Object.assign(p, { x: on.x, y: on.y, z: on.z, squash: p.squash + on.squash - .07 * pr, turn: p.turn * (1 - look) + R.turn * look + (2.55 - R.turn) * y, pitch: -.38 * wp - .13 * pr, rot: p.rot + .05 * Math.sin(TAU * 2 * ph) * wp, armL: Math.max(on.arm, .12 + .25 * pr), armR: Math.max(on.arm, .12 + .25 * pr, .12 + .6 * wave + .05 * Math.sin(t * 20) * wave),
            L: { p: onGlass(GLASS_PORT, -.17 + .26 * Math.sin(TAU * 2 * ph), -.12 + .2 * Math.cos(TAU * 2 * ph)), k: wp, world: true }, eyes: wp > .5 ? 'effort' : pr > .2 || (t > dn5 && t < off5) || wave > .5 ? 'happy' : p.eyes });
        }
        if (i === 2) { // knocks twice on the white glass
          const on = t < tFr + .2 ? jump(t, up3, on3, R, B3, .75) : jump(t, dn3, off3, B3, R, .6), y = seg(t, up3, on3) * (1 - seg(t, dn3 - .03, off3 - .05)), kn = seg(t, on3 - .02, on3 + .05) * (1 - seg(t, dn3 - .04, dn3 + .05)), pull = Math.min(.5, .5 * clamp(Math.min(Math.abs(t - tFr), Math.abs(t - k2)) / .065));
          const H = onGlass(GLASS_OPEN, -.22 + pull * .3, -.2 + pull * .3, .1 + pull * .6);
          if (t > up3 - .1) Object.assign(p, { x: on.x, y: on.y, z: on.z, squash: on.squash * (1 - seg(t, to - .1, to)) + I.squash, turn: R.turn + 2.5 * y, up: 0, pitch: -.3 * kn, armL: on.arm, armR: on.arm, L: { p: H, k: kn, world: true }, eyes: kn > .5 ? 'open' : t > dn3 && t < off3 ? 'wide' : 'open' });
        }
        return p;
      });
      crumbs.forEach(m => { const { t0, v, w } = m.userData, a = t - t0, on = a > 0 && a < .5; m.visible = on; if (on) { m.position.set(hitP[0] + v[0] * a, hitP[1] + v[1] * a - 5 * a * a, hitP[2] + .1 + v[2] * a); m.rotation.set(w + a * 9, w, a * 7); m.scale.setScalar(1 - seg(t, t0 + .3, t0 + .5)); } });
      const jig = (t >= tFr ? Math.exp(-(t - tFr) * 16) : 0) + (t >= k2 ? Math.exp(-(t - k2) * 16) : 0);
      st.draw(t, { pips, open: { sparkle: clamp(jig) * (1 - seg(t, to - .2, to - .05)) }, port: { gleam: clamp((t - tGl + .02) / .5) }, roofGlow: .0 + .55 * pulse(t, tCar - .06, tCar + .07, tCar + .12, tCar + .32), flag: .6 * gust,
        dial: { ring: clamp((t - tSame + .02) / .62), glow: pulse(t, tSame - .06, tSame + .06, tClr + .1, t4 - .05) }, sky: { stars: .8 + .2 * pulse(t, tC2 - .1, tC2 + .1, tSo, tSo + .4), wave: clamp((t - tC2 + .05) / .75) } });
      same.show(t, tSame - .03, t4 - .08);
    },
    camera(t, cam) {
      const a = seg(t, from, from + .42) * (1 - seg(t, t4 - .02, tC2 + .22)), b = seg(t, tSo - .05, tIt), C = mixCam(mixCam(CAM_HOME, CAMS, a), CAM_OPEN, b), j = t >= tFr && t < to - .1 ? Math.exp(-(t - tFr) * 22) * Math.cos((t - tFr) * 80) + (t >= k2 ? Math.exp(-(t - k2) * 22) * Math.cos((t - k2) * 80) : 0) : 0;
      setCam(cam, C, { ry: .035 * pulse(t, from + .1, tSame, tGl, tC2, sine), y: -.03 * j });
    },
  };
}

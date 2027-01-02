// s8: honest ending of the physics: a little does leak. Faint, hugging the window, and the gauge hardly moves.
import { ROW, setup } from './s5.js';
import { LEAK } from '../props/kitchen.js';
export default async function (S) {
  const { THREE, root, kit, cue, from, to, seg, keys, pulse, ease, wobble, clamp, lerp } = S, { kitchen, oven, soup, pips, edge, spin, arc, shiver, blink, base } = await setup(S);
  const waves = [await S.prop('wave'), await S.prop('wave')]; oven.cavity.add(...waves);
  const pill = s => { const l = kit.label(s, { size: 44, weight: 700, bg: 'rgba(22,23,26,.82)', pad: 16 }); l.renderOrder = 20; root.add(l); return l; }, leak = pill('tiny leak'), limit = pill('Limit');
  const lg = new THREE.PlaneGeometry(.06, .72); lg.translate(0, -.36, 0); const line = kit.mesh(lg, kit.mat.glow(S.P.red, 1), { cast: false, receive: false }); line.position.set(3.89, -2.1, .55); root.add(line);   // from the label down to the red mark
  const tStill = cue('l14', 'still'), tLeak = cue('l14', 'leak'), tUse = cue('l14', 'usually'), tBel = cue('l14', 'below'), tLim = cue('l14', 'limit'), h1 = cue('l14', 'microwaves') + .18, h2 = tStill - .05, LEG = 6.1, V = LEG / .46;
  const L = [-4, 2.9, -2.6], H = [-1.25, 2.9, 2.85], R = [1.5, 2.9, -2.6];
  const show = (l, a, b, x, y, z, t) => { const k = seg(t, a, a + .12, ease.back) * (1 - seg(t, b, b + .1, ease.in)); l.visible = k > .01; l.scale.setScalar(Math.max(.01, k)); l.position.set(x, y, z); };
  const PI = Math.PI, NOD = [4, 3, 2, 1, 0].map(k => tLim - .02 + .065 * k);
  return {
    update(t) {
      const e = edge(t), two = t >= h2, hit = two ? h2 : h1, sink = seg(t, to - .2, to - .02, ease.linear);
      const wave = (w, A, B, h, len, f0, f1) => { const head = LEG + (t - h) * V; w.set({ A, H, B, amp: .45, len, head: Math.max(0, head), glow: head <= 0 || head > 2 * LEG + len ? 0 : 1 - seg(t, h + f0, h + f1) }); };
      wave(waves[0], L, R, h1, 4.5, .12, .28); wave(waves[1], R, L, h2, 4.5, .12, .28);
      const see = .38 * pulse(t, h1 - .42, h1 - .2, h2 + .15, h2 + .45);
      oven.rotation.y = 0; oven.set({ see, hit: t > hit ? { x: H[0], y: H[1], k: clamp((t - hit) / (two ? .3 : .45)) } : null, haze: seg(t, tLeak, tLeak + .25, ease.out) * (.9 + .1 * Math.sin((t - tLeak) * 9)) * (1 - seg(t, tLim + .1, tLim + .35)) });
      soup.set({ spin: spin(t), t, heat: 1, steam: 1 });
      kitchen.set({ gauge: { rise: seg(t, tUse - .02, tUse + .24, ease.linear) * (1 - sink), needle: LEAK * seg(t, tBel - .03, tBel + .08, ease.out) * (1 - sink), quiver: seg(t, tBel, tBel + .1), mark: pulse(t, tLim - .03, tLim + .07, to - .25, to - .1), t } });
      show(leak, tLeak, tLim - .05, -1.25, -.3, .5, t); show(limit, tUse + .14, to - .22, 3.89, -1.75, .6, t); line.visible = limit.visible; line.scale.y = limit.scale.y;

      pips.forEach((r, i) => {
        const o = base(t, i), lag = [.1, .03, 0, .07, .13][i], ring = (shiver(t, h1 + .03 + lag) + shiver(t, h2 + .03 + lag)) * e, n = NOD[i], home = to - .25 + .015 * i;
        // when each Pip turns to us, and how far
        const T = [[tUse + .1, .5], [tStill + .0, .25], [tUse + .3, .2], [tStill + .1, -.25], [tUse - .1, .3]][i], face = seg(t, T[0], T[0] + .2, ease.back) * (1 - seg(t, home, home + .17));
        o.turn = lerp(PI, T[1], face); o.x += .03 * ring; o.lean += .05 * ring; o.sway += .35 * ring; o.squash += .1 * [h1, h2].reduce((s, x) => s + pulse(t, x + lag, x + lag + .05, x + lag + .07, x + lag + .22), 0);
        o.y += arc(t, T[0], T[0] + .2, .12);
        if (i === 1 || i === 3) { const f = pulse(t, T[0] + .08, T[0] + .22, tUse + .25, tUse + .42, ease.sine); o.armR += f * (.72 + .05 * Math.sin(t * 22)); o.lean -= .06 * f; }
        if (i === 2) { const p = pulse(t, tLeak + .05, tLeak + .25, tUse + .22, tUse + .36); o.lean += .26 * p; o.y += .0; o.squash -= .08 * p; o.sway += .3 * p; }
        if (i === 4) { const p = pulse(t, tUse + .0, tUse + .14, tLim + .1, to - .16); o.armR += p * (.42 + .03 * Math.sin(t * 16)); o.lean += .08 * p; }
        const nod = pulse(t, n, n + .07, n + .09, n + .19); o.squash += .16 * nod; o.sway += .3 * nod;
        o.eyes = nod > .2 ? 'happy' : blink(t, i) ? 'shut' : 'open'; r.pose(o);
      });
    },
    camera(t, cam) { const k = seg(t, tLeak - .05, tLeak + .35) * (1 - seg(t, to - .26, to - .01)); cam.zoom = 1 + .08 * k; cam.ty = -2.4 * (1 - 1 / cam.zoom); },
  };
}

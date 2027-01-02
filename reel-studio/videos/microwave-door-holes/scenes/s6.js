// s6: to the wave the sheet is almost one solid plate. It rings, bounces back, and the last one ends in the soup.
import { ROW, D70, setup } from './s5.js';
export default async function (S) {
  const { root, kit, cue, from, to, seg, keys, pulse, ease, wobble, clamp, lerp } = S, { kitchen, oven, soup, pips, edge, spin, arc, land, shiver, blink, base } = await setup(S);
  const waves = [await S.prop('wave'), await S.prop('wave')]; oven.cavity.add(...waves);
  const label = kit.label('Illustration', { size: 44, weight: 700, bg: 'rgba(22,23,26,.94)', pad: 16 }); label.renderOrder = 20; root.add(label);
  const tScr = cue('l10', 'screen'), tAlm = cue('l10', 'almost'), tSol = cue('l10', 'solid'), tMet = cue('l10', 'metal'), t11 = cue('l11', 0), tBnc = cue('l11', 'bounce'), tBk = cue('l11', 'back'), tHeat = cue('l11', 'heat'), tSoup = cue('l11', 'soup');
  const V = 7.5, D56 = 56 * Math.PI / 180;
  // in from above, out below at the same angle: the bounce reads as a V. One speed for all three
  const VEE = { A: [-2.6, 3.65, -2.75], H: [-2.6, 3.1, 2.9], B: [-2.45, 2.55, -2.75], amp: .5, len: 3.6 }, SOUP = { A: [-2.85, 4.45, -2.75], H: [-2.05, 2.95, 2.9], B: [-1.54, 1.99, -.7], amp: .3, len: 3.2 };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), run = (w, W, t, hit, gone) => { const L = dist(W.A, W.H), head = L + (t - hit) * V; w.set({ ...W, head: Math.max(0, head), glow: head <= 0 ? 0 : 1 - seg(t, gone - .2, gone, ease.sine) }); };
  const HITS = [tScr, tMet, tBnc], jOut = tAlm + .16, jHome = tMet + .22, tHome = jHome + .4, DOORP = [3.7, -4.4, -2.7], SNIFF = [4, 3, 1, 0, 2].map(k => tSoup - .03 + .067 * k);
  return {
    update(t) {
      const e = edge(t); kitchen.set();
      oven.rotation.y = lerp(D70, D56, seg(t, from, from + .4, ease.back) * (1 - seg(t, tBk, tBk + .4))) ;
      const last = t < tMet ? 0 : t < tBnc ? 1 : 2, h = HITS[last], W = last === 2 ? SOUP : VEE, k = clamp((t - h) / (last === 1 ? .55 : .42));
      oven.set({ cut: 1, solid: keys(t, [[tAlm, 0], [tSol, 1, ease.sine], [tBk, 1], [tHeat + .1, 0, ease.sine]]), hit: t > h ? { x: W.H[0], y: W.H[1], k } : null, edge: t < tMet ? 0 : 1 - seg(t, tMet + .06, tMet + .5, ease.sine) });
      if (t < tScr + .6) run(waves[0], VEE, t, tScr, tScr + .48); else run(waves[0], VEE, t, tMet, tMet + .34);
      run(waves[1], SOUP, t, tBnc, tHeat + .2);
      soup.set({ spin: spin(t), t, heat: seg(t, tHeat - .1, tHeat + .22, ease.back) > 1 ? 1 : seg(t, tHeat - .1, tHeat + .22), steam: seg(t, tSoup - .06, tSoup + .28, ease.out) });
      const lk = seg(t, from + .02, from + .14, ease.back) * (1 - seg(t, t11 - .02, t11 + .08, ease.in)); label.visible = lk > .01; label.scale.setScalar(Math.max(.01, lk)); label.position.set(-2.9, .4, 1.6);

      pips.forEach((r, i) => {
        const o = base(t, i), lag = [.09, .03, .06, 0, .03][i], ring = HITS.reduce((s, x, j) => s + shiver(t, x + .03 + lag, j === 1 ? 1.5 : 1), 0) * e;
        // look at the oven while the waves run, back to us to smell the soup
        const LOOK = [1.4, 1.55, 2.6, -1.75, -1.5][i], s0 = SNIFF[i], look = seg(t, from + .1 + lag * 2 + (i === 2 ? .22 : 0), from + .3 + lag * 2 + (i === 2 ? .22 : 0), ease.back) * (1 - seg(t, s0 - .16, s0 + .02));
        const glance = pulse(t, tScr + .3 + lag, tScr + .42 + lag, tAlm + .02 + lag, tAlm + .16 + lag) + pulse(t, tMet + .36 + lag, tMet + .46 + lag, tBnc - .04, tBnc + .06); o.turn = lerp(ROW.CUT[i], LOOK, look * (1 - .75 * glance)); o.sway += .3 * glance * Math.sin((t - tScr) * 20 + i); o.x += .035 * ring; o.lean += .05 * ring; o.sway += .35 * ring;
        o.squash += .12 * HITS.reduce((s, x) => s + pulse(t, x + lag, x + lag + .06, x + lag + .08, x + lag + .24), 0);
        if (i === 2) { const q = pulse(t, from + .02, from + .07, from + .2, from + .32); o.turn += .55 * q * Math.sin((t - from) * 44); o.sway += .7 * q * Math.sin((t - from) * 50); o.armL = o.armR = .12 + .18 * q; if (t < from + .3 && t > from + .03) o.eyes = 'shut'; }
        const sn = pulse(t, s0, s0 + .1, s0 + .15, s0 + .27); o.squash -= .13 * sn * (1 + .3 * Math.sin((t - s0) * 50)); o.sway += .35 * sn; o.armL += .16 * sn; o.armR += .16 * sn; o.y += arc(t, s0 + .02, s0 + .2, .1);
        if (o.eyes === 'open') o.eyes = t >= s0 - .02 ? 'happy' : blink(t, i) ? 'shut' : 'open';
        let R;
        if (i === 4) { const a = clamp((t - jOut) / (tSol - jOut)), b = clamp((t - jHome) / (tHome - jHome)), at = a * (1 - b);   // over the edge, knock knock, home
          if (at > 0) { const m = b > 0 ? 1 - b : a; o.x = lerp(ROW.X[4], DOORP[0], m) + .035 * ring; o.y = lerp(ROW.Y, DOORP[1], m) + (b > 0 ? arc(t, jHome, tHome, 1.1) : arc(t, jOut, tSol, 1.1)); o.z = lerp(ROW.Z, DOORP[2], m); }
          if (t > jOut - .1 && t < tHome) { o.turn = b > 0 ? lerp(-2.16, LOOK, b) : lerp(o.turn, -2.16, a); const air = Math.sin(Math.PI * (b > 0 ? b : a)) * (at > 0 ? 1 : 0); o.armL += .5 * air; o.armR += .5 * air; o.squash -= .1 * air; }
          o.squash += land(t, jOut, tSol, .25) * (t < jHome - .1 ? 1 : 0) + land(t, jHome, tHome, .25) * (1 - seg(t, s0 - .1, s0));
          const kn = pulse(t, tSol + .03, tSol + .09, tMet + .02, tMet + .08), rap = .5 - .5 * Math.cos(clamp((t - tSol - .08) / .3) * 4 * Math.PI); R = { p: [o.x - .5 - .3 * rap, o.y + .88, o.z + .14 - .06 * rap], k: kn }; o.lean += .03 * rap * kn;
          const rat = pulse(t, tMet, tMet + .03, tMet + .1, jHome); o.armL += .3 * rat; o.armR += .3 * rat; }
        r.pose(o, { R });
      });
    },
    camera(t, cam) { const k = seg(t, from + .1, tMet, ease.sine) * (1 - seg(t, t11, t11 + .4)); cam.zoom = 1 + .05 * k; cam.ty = -2.4 * (1 - 1 / cam.zoom); cam.x = .05 * wobble(t, tMet, 11, 11) * (1 - seg(t, t11 + .1, t11 + .3)); },
  };
}

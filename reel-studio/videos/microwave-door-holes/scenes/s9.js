// s9: a bent door means stop: oven off, plug out. A sound oven takes its place, one last bounce, and the last frame is frame 0 of s1.
import { stage, ROW, CUT, VEE, LEG, idle, blink, lag, ringAt, flashAt } from './s1.js';
export default async function (S) {
  const { THREE, cue, from, to, duration, seg, keys, pulse, ease, wobble, lerp, clamp } = S, st = await stage(S, 2), { back, out, sine } = ease, PI = Math.PI;
  const tBent = cue('l15', 'bent'), tClose = cue('l15', 'close'), tFirm = cue('l15', 'firmly'), tStop = cue('l15', 'Stop'), tIt = cue('l15', 'it'), tMet = cue('l16', 'Metal'), tWav = cue('l16', 'waves'), tHol = cue('l16', 'Holes'), tEye = cue('l16', 'eyes');
  const OFF = .22, W = 2 * PI * 3 / duration, v = LEG / (tWav - tMet - .1), bump = tFirm + .04, s0 = tIt + .1, hop1 = tClose + .03, land1 = tFirm - .02, hop2 = tIt - .05, land2 = tIt + .2, SOCK = [3.72, -4.4, .95], plugW = new THREE.Vector3();
  const slide = t => keys(t, [[s0, 11], [tMet, -.09, k => 1 - (1 - k) ** 1.7 * (1 - .25 * Math.sin(PI * k))], [tMet + .05, .03, sine], [tMet + .09, 0, sine]]);
  // forearms crossed in front of the belly: the Pip's own arms are too short and would run through its body
  const limb = S.kit.mat.soft('#DB9016'), bars = st.pips.slice(0, 4).map(p => { const g = new THREE.Group(); for (const s of [1, -1]) { const m = S.kit.mesh(new THREE.CapsuleGeometry(.12, .74, 6, 14), limb); m.rotation.z = s * .98; m.position.z = s > 0 ? .1 : -.08; g.add(m); } g.position.set(0, .56, .84); p.children[0].add(g); return g; });
  return {
    update(t) {
      const x2 = slide(t), x1 = x2 - 11, d = Math.min(t - from, OFF), spin1 = W * (from + d - d * d / (2 * OFF)), lamp = 1 - seg(t, from, from + .2, out);
      const swing = keys(t, [[tClose - .1, 0], [tClose + .12, 24, back], [bump - .13, 22, sine], [bump, 3, ease.in], [bump + .1, 12, out], [bump + .2, 4, ease.in], [bump + .3, 10, out], [bump + .42, 9, sine]]) + 1.2 * wobble(t, tStop + .02, 4, 6);
      const bend = seg(t, tBent - .06, tBent + .1, back) + .12 * wobble(t, tBent + .08, 6, 8) * (t < tStop), plug = 1 - seg(t, tStop - .05, tStop + .1, out);
      const ovens = [
        { x: t < s0 ? 0 : x1, rz: .006 * wobble(t, bump, 9, 10), set: { lamp, power: lamp, bend, swing, plug }, soup: { spin: spin1, heat: 1 - seg(t, from, from + .5), steam: 1 - seg(t, from, from + .25) } },
        { x: x2, rz: .012 * wobble(t, tMet, 7, 10), set: { ripple: clamp((t - tHol + .04) / .6), lamp: 1 + .25 * pulse(t, tHol - .04, tHol + .06, tHol + .2, tEye + .2), rays: .12 * pulse(t, tEye - .06, tEye + .05, tEye + .15, tEye + .45), see: .45 * pulse(t, tMet + .05, tMet + .15, tHol - .1, tHol + .05), hit: ringAt(t, [tWav]) },
          waves: [{ ...VEE, len: 4.2, head: Math.max(0, LEG + (t - tWav) * v), glow: seg(t, tMet + .1, tMet + .15) * (1 - seg(t, tHol - .17, tHol - .05)) }], flash: .85 * flashAt(t, [tWav]) }];
      const pips = ROW.x.map((_, i) => {
        const env = seg(t, from, from + .3), I = idle(t - to, i), e1 = from + .09 + lag([3, 2, 4, 1, 5], i, .035), r = tBent - .02 + lag([5, 4, 3, 2, 1], i, .05), b = bump + lag([5, 4, 3, 2, 1], i, .03), c = tStop - .1 + i * .035, u = tIt + .02 + i * .03, l = tMet + lag([5, 4, 3, 2, 1], i, .02), h = tWav + lag([3, 2, 4, 1, 5], i, .03), g = tEye - .03 + lag([3, 2, 4, 1, 5], i, .06);
        const LOOK = [1.5, 1.4, 1.1, .5, 2 * PI - .8], NEW = [1.15, 1.1, 1.0, .9, .8], A = a => (a > PI ? a - 2 * PI : a);   // toward the bent corner; toward the new oven
        // turn stays on one side of PI so that the last turn ends at PI again
        const turn = keys(t, [[e1, PI], [e1 + .17, A(LOOK[i]) * .6, back], [r, A(LOOK[i]) * .6], [r + .12, A(LOOK[i]), back], [c, A(LOOK[i])], [c + .15, 0, back], [u, 0], [u + .15, NEW[i], back], [l, NEW[i]], [l + .2, CUT[i] + (i > 2 ? .7 : .35)], [g, CUT[i] + (i > 2 ? .5 : .35)], [g + .3, PI, back]]);
        const cross = i < 4 ? seg(t, c, c + .15, back) * (1 - seg(t, u - .05, u + .1)) : 0, rec = (t >= r ? Math.exp(-(t - r) * 5) * seg(t, r, r + .07) : 0), jolt = t >= b ? Math.exp(-(t - b) * 11) : 0, hopK = clamp((t - l) / .24), hop = .32 * 4 * hopK * (1 - hopK), duck = t >= h ? Math.exp(-(t - h) * 9) * seg(t, h, h + .04) : 0, rest = 1 - seg(t, to - .3, to), lean = pulse(t, g + .14, g + .34, to - .2, to);
        const p = { turn: turn + .28 * Math.sin((t - c) * 17) * cross, rot: I.rot * env * (1 - .5 * cross) + .1 * rec * (i < 3 ? 1 : .6), sway: I.sway * env + (.7 * wobble(t, r, 4, 6) + .5 * wobble(t, b, 5, 7) + .5 * wobble(t, l + .24, 5, 7) + .6 * wobble(t, h, 5, 7)) * rest - .25 * Math.sin((t - c) * 17) * cross, squash: .3 * rec + .2 * jolt + .28 * duck + .2 * (t >= l + .24 ? Math.exp(-(t - l - .24) * 15) * rest : 0) - .12 * lean, pitch: .12 * rec - .17 * lean, x: ROW.x[i], y: ROW.y + hop, z: ROW.z,
          armL: .12 + .3 * rec + .6 * hop + .1 * lean, armR: .12 + .3 * rec + .6 * hop + .1 * lean, L: { p: [-.42, .38, .82], k: cross }, R: { p: [.42, .38, .82], k: cross }, cross,
          eyes: t > r && t < r + .45 || t > b && t < b + .2 || t > h && t < h + .3 ? 'wide' : cross > .6 ? 'effort' : hopK > 0 && hopK < 1 || t > tHol && t < g ? 'happy' : blink(t, i) && t < to - .2 ? 'shut' : 'open' };
        if (i === 4) { // P5: up to the socket, out with the plug, back down
          const a = clamp((t - hop1) / (land1 - hop1)), z = clamp((t - hop2) / (land2 - hop2)), k = z > 0 ? 1 - sine(z) : sine(a), air = 4 * (z > 0 ? z * (1 - z) : a * (1 - a)), hold = seg(t, land1 + .03, land1 + .18, back) * (1 - seg(t, hop2 - .02, hop2 + .08)), pull = seg(t, tStop - .05, tStop + .1, back);
          p.x = lerp(ROW.x[4], SOCK[0], k) - .12 * pull * hold; p.y = lerp(ROW.y, SOCK[1], k) + .6 * air + hop; p.z = lerp(ROW.z, SOCK[2], k); if (t > hop1 && t < land2 + .1) { p.turn = keys(t, [[hop1, A(LOOK[4])], [land1, .95], [tStop - .08, 1.0], [tStop + .12, .35, back], [hop2, .35], [land2, NEW[4]]]); p.armL = .12 + .35 * air + .68 * pull * hold; p.armR = .12 + .35 * air; }
          p.squash += -.1 * air + .22 * Math.exp(-Math.max(0, t - land1) * 14) * (t >= land1) + .16 * pulse(t, tStop - .2, tStop - .06, tStop - .05, tStop + .03) + .2 * Math.exp(-Math.max(0, t - land2) * 14) * (t >= land2) * (t < tMet); p.rot += .16 * pull * hold; p.L = null; p.hold = hold;
          if (hold > 0) p.eyes = t > tStop - .2 && t < tStop + .05 ? 'effort' : t >= tStop + .05 ? 'happy' : 'open';
        }
        return p;
      });
      bars.forEach((b, i) => { const k = pips[i].cross; b.visible = k > .25; b.scale.setScalar(Math.max(.01, k)); });
      const shadowX = x1 > -5.5 ? x1 : x2, arg = { ovens, pips, shadowX: t < s0 ? 0 : shadowX, dot: .5 * pulse(t, tEye - .05, tEye + .06, tEye + .12, tEye + .4) };
      const P5 = pips[4]; if (P5.hold > 0) { st.draw(t, arg); st.ovens[0].o.plug.getWorldPosition(plugW); plugW.y += .28; P5.R = { p: plugW.toArray(), k: P5.hold, world: true }; } else P5.R = null;
      st.draw(t, arg);
    },
    camera(t, cam) { // looks round the edge of the door while it will not shut
      const k = pulse(t, tBent - .05, tClose + .1, tStop + .25, tIt + .1, sine), a = t >= tMet ? Math.exp(-(t - tMet) * 13) * Math.cos((t - tMet) * 60) : 0, b = t >= tWav ? Math.exp(-(t - tWav) * 12) * Math.cos((t - tWav) * 70) : 0;
      cam.ry = .34 * k; cam.tz = -.6 * k; cam.zoom = 1 - .05 * k; cam.x = .05 * a; cam.y = -.06 * b * (t < tEye);
      cam.roll = .004 * (S.drift(0, 5, .22) - S.drift(t, 5, .22)) * seg(t, to - 1.2, to - .04, sine);   // the engine's slow roll ends where frame 0 starts
    },
  };
}

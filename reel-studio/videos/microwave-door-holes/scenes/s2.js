// s2: a Pip checks the window; the oven turns and opens as a cutaway; the wave crosses the glass and is turned back by the metal behind it.
import { stage, ROW, CUT, idle, blink, lag, ringAt } from './s1.js';
export default async function (S) {
  const { root, kit, cue, from, to, seg, keys, pulse, ease, wobble, lerp, clamp } = S, st = await stage(S), { back, out, sine } = ease, PI = Math.PI;
  const tSt = cue('l3', 'stopping'), tThem = cue('l3', 'them'), t4 = cue('l4', 0), tGl = cue('l4', 'glass'), tMic = cue('l4', 'Microwaves'), tThr = cue('l4', 'through'), tG2 = cue('l4', 'glass#2');
  const V = 4 / (tThr - tMic), L1 = 5.65, tHit = tThr + (L1 - 4) / V, land1 = tSt - .03, go2 = tThem + .17, land2 = t4 - .05, WIN = [-1, -4.4, -.42];
  const tag = (s, x) => { const m = kit.label(s, { size: 44, weight: 700, bg: 'rgba(22,23,26,.92)', pad: 16 }); m.position.set(x, .3, 1.6); m.material.depthTest = false; root.add(m); return m; }, lGl = tag('Glass', .35), lIl = tag('Illustration', -2.2);
  const pop = (m, t, a, b) => { const k = seg(t, a, a + .14, back) * (1 - seg(t, b - .1, b)); m.visible = k > .01; m.scale.setScalar(Math.max(.01, k)); };
  return {
    update(t) {
      const end = 1 - seg(t, to - .22, to), turnK = seg(t, t4 - .02, tGl - .03, sine), ex = seg(t, tGl - .1, tGl + .17, back), no = pulse(t, tGl + .2, tGl + .26, tMic - .14, tMic), head = Math.max(0, (t - tMic) * V);
      const pips = ROW.x.map((_, i) => {
        const I = idle(t, i), s = lag([2, 4, 1, 5], i, .05), r = t4 + .02 + i * .05, j = tHit - .02 + lag([5, 4, 3, 2, 1], i, .025), fade = end;
        const p = { rot: I.rot * fade, sway: (I.sway + .5 * wobble(t, r + .1, 4, 7) + .9 * wobble(t, j, 6, 9)) * fade, turn: CUT[i], eyes: blink(t, i) && t < to - .1 && t > from + .1 ? 'shut' : 'open', squash: 0, armL: .12, armR: .12, pitch: 0, lean: 0 };
        // all follow the front of the oven round to the right, then look back at the picture
        const follow = pulse(t, r, r + .16, tGl + .02 + i * .04, tGl + .26 + i * .04); p.turn += follow * (1.25 - CUT[i]) * .75;
        const jerk = (t >= j ? Math.exp(-(t - j) * 13) : 0) * end; p.squash += .2 * jerk; p.y = ROW.y + .0; if (t > j - .02) p.eyes = t < to - .09 ? 'wide' : 'open';
        const along = clamp((head - 2) / 3.2) * (1 - seg(t, tHit, tHit + .12)); if (i === 1 || i === 2) { p.lean = -.2 * along; p.turn += .35 * along; }
        if (i !== 2) { const k = pulse(t, tSt - .08 + s, tSt + .1 + s, tThem + .05 + s, tThem + .2 + s, back); p.turn += k * ((i < 2 ? 2.35 - i * .1 : -2.45) - CUT[i]); p.pitch = -.13 * k; p.squash -= .13 * k; p.armL += .2 * k; p.armR += .2 * k; }
        else if (t < land2 + .3) {
          const a = clamp((t - from - .02) / (land1 - from - .02)), b = clamp((t - go2) / (land2 - go2)), k = b > 0 ? 1 - sine(b) : sine(a), air = 4 * (b > 0 ? b * (1 - b) : a * (1 - a));
          p.x = lerp(ROW.x[2], WIN[0], k); p.y = lerp(ROW.y, WIN[1], k) + .75 * air; p.z = lerp(ROW.z, WIN[2], k);
          const press = pulse(t, land1 - .02, tSt + .07, tThem - .08, tThem + .02, back), shrug = pulse(t, tThem - .01, tThem + .09, go2 - .04, go2 + .05, back);
          p.turn = keys(t, [[from, CUT[2]], [land1, PI], [tThem - .06, PI], [tThem + .07, .1, back], [land2, CUT[2]]]); p.squash = -.16 * press - .1 * air + .28 * Math.exp(-Math.max(0, t - land2) * 14) * (t >= land2) + .08 * pulse(t, from, from + .02, from + .03, from + .06);
          p.y += .1 * press; p.pitch = -.06 * press; p.rot = .05 * Math.sin((t - tSt) * 24) * press; p.lean = .1 * shrug; p.armL = .12 + .28 * shrug + .3 * air; p.armR = .12 + .28 * shrug + .3 * air; p.sway += .6 * wobble(t, tSt, 5, 6) + .5 * wobble(t, land2, 5, 7) * end;
          const gy = -2.98; p.L = { p: [WIN[0] + .5, gy, -1.05], k: press, world: true }; p.R = { p: [WIN[0] - .5, gy + .08, -1.05], k: press, world: true }; p.eyes = 'open';
        }
        if (i === 3) { const k = pulse(t, tGl - .02, tGl + .12, tMic - .1, tMic + .06, back); p.armR = lerp(p.armR, .84 + .09 * Math.sin((t - tGl) * 22), k); p.turn += .45 * k; p.sway += .2 * Math.sin((t - tGl) * 22) * k; }
        return p;
      });
      const gr = t >= tThr && t < tThr + .5 ? { x: -2.6, y: 3.1, k: (t - tThr + .005) / .5 } : t >= tGl - .02 && t < tGl + .4 ? { x: -2.6, y: 2.7, k: (t - tGl + .025) / .45 } : null;
      st.draw(t, { pips, ovens: [{ ry: turnK * 70 * PI / 180, set: { cut: seg(t, lerp(t4, tGl, .3), tGl), explode: t < tGl - .1 ? 0 : Math.max(.001, ex * (1 - .035 * no * Math.sin((t - tGl) * 2 * PI * 6))), glass: 1 + 1.4 * pulse(t, tGl - .03, tGl + .05, tGl + .1, tGl + .35), glassRing: gr, hit: ringAt(t, [tHit], -2.6, 3.1, to - tHit - .01) },
        waves: [{ head, len: 4.5, amp: .6, glow: seg(t, tMic - .02, tMic + .1) * (1 - seg(t, to - .2, to - .08)) }] }] });
      pop(lGl, t, tGl - .04, tMic); pop(lIl, t, tMic, to);
    },
    camera(t, cam) {
      const k = pulse(t, from + .03, tSt + .1, tThem + .1, t4 - .03), h = t >= tHit ? Math.exp(-(t - tHit) * 14) * Math.sin((t - tHit) * 70) * (1 - seg(t, to - .1, to)) : 0;
      cam.zoom = 1 + .12 * k; cam.tx = -.4 * k; cam.ty = -2.5 * k; cam.x = .05 * h;
    },
  };
}

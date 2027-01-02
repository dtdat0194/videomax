/** s7: the oven closes and turns to us, the lens shows one hole from the side; a hair-thin gold wave meets a huge gap, slips through, and light bursts out of every hole. */
import { crew, stage, tag, hop, run, zoomAt, ROWX, CUTT, LENSX, LENSZ, HOLD, OFFX, FY, FZ } from './s3.js';
export default async function (S) {
  const { THREE, root, cue, from, to, seg, pulse, keys, ease, clamp, lerp, wobble, drift } = S, RAD = Math.PI / 180, lin = x => x;
  const { kitchen, oven, soup, spin } = await stage(S), lens = await S.prop('lens'), C = crew(S); root.add(lens);
  const light = cue('l12', 'light'), waves = cue('l12', 'waves'), tiny = cue('l12', 'tiny'), that = cue('l12', 'that'), huge = cue('l12', 'huge'), more = cue('l13', 'light'), slips = cue('l13', 'slips'), out = cue('l13', 'out'), see = cue('l13', 'see'), sp = cue('l13', 'soup');
  const tagL = tag(S, 'Light wave', -.2, -1.35, 2.5), tagN = tag(S, 'Not to scale', HOLD[0], -4.6, 2.5), stop = waves - .03, leave = out - .04, gone = leave + .27, PI = Math.PI;
  const warm = new THREE.PointLight('#ffc566', 0, 9, 1.6); warm.position.set(-.8, -2.4, .9); root.add(warm);
  const lensX = t => t < leave - .1 ? keys(t, [[from, OFFX], [stop, HOLD[0] - .16, k => 1 - (1 - k) ** 2], [stop + .13, HOLD[0] + .07, ease.sine], [stop + .25, HOLD[0], ease.sine]]) : keys(t, [[leave - .1, HOLD[0]], [leave, HOLD[0] - .1, ease.sine], [gone, OFFX, k => k ** 1.7]]);
  const rim = (lx, a) => [lx + 2.58 * Math.cos(a * RAD), HOLD[1] + 2.58 * Math.sin(a * RAD), HOLD[2] + .12];
  const cheer = [[2, 0], [3, .05], [1, .1], [4, .15], [0, .19]];
  return {
    update(t) {
      const lx = lensX(t), k = seg(t, from, from + .42, ease.inOut), burst = seg(t, out - .05, out + .08, ease.out), rays = burst * keys(t, [[out + .06, 1.05], [out + .18, 1.7, ease.out], [see - .16, 1.3, ease.sine], [see + .03, 0, ease.inOut]]);
      oven.rotation.y = k >= 1 ? 0 : 70 * RAD * (1 - k) - .03 * Math.sin(k * PI);
      const clear = keys(t, [[see - .12, 0], [see + .1, 1, ease.out], [to - .3, 1], [to - .06, 0, ease.inOut]]);
      oven.set({ cut: 1 - seg(t, from, from + .38), explode: 0, glass: 1, rays, see: clear, lamp: 1 + .5 * pulse(t, light - .03, light + .1, see - .12, see + .08) * (1 + .08 * Math.sin(t * 19) * C.idle(t)) });
      soup.set({ spin: spin(t), heat: 1, steam: 1, t, still: 0 });
      kitchen.set({ tape: { pull: 0, dots: 0, show: 0 }, flagA: { k: 0 }, flagB: { k: 0 }, gauge: { rise: 0, needle: 0, mark: 0, quiver: 0, t: 0 }, shadow: 1, shadowX: 0 });
      warm.intensity = 30 * burst * (1 - seg(t, out + .15, see + .2));
      // lens: one ripple waits in front of the gap, the gap grows, five go through
      const z = keys(t, [[huge - .2, 0], [huge + .02, 1.035, ease.inOut], [huge + .14, .985, ease.sine], [huge + .24, 1, ease.sine]]);
      const head = keys(t, [[tiny - .1, -2.3], [tiny + .42, -.62, ease.out], [that + .1, -.5, ease.sine], [slips - .08, -.5], [slips - .01, -.62, ease.sine], [slips + .27, 2.5, k => k ** 1.5]]);
      lens.visible = lx < 8.4; lens.position.set(lx, HOLD[1], HOLD[2]);
      lens.set({ roll: -(lx - HOLD[0]) / 2.6, view: 1, zoom: z, ruler: 0, rimGlow: pulse(t, that - .05, that + .07, slips + .1, out) * (.8 + .2 * Math.sin(t * 15)), ripple: { head, len: 5, n: 1 + 4 * seg(t, more - .06, more + .2, lin), k: seg(t, tiny - .1, tiny - .02), ph: (t - tiny) * 15 } });
      tagL(t, waves + .05, huge - .12, lx - HOLD[0]); tagN(t, stop + .05, leave - .05, lx - HOLD[0]);
      // Pips
      for (let i = 0; i < 5; i++) {
        const d = [3, 2, 1, 0, 4][i] * .045, a = from + .04 + (i === 4 ? 0 : .015 * (3 - i)), b = i === 4 ? stop + .03 : a + .34, ra = out + .1 + .03 * i, rb = ra + .3 + (i === 4 ? .06 : 0);
        const r0 = run(S, t, a, b, [ROWX[i], FZ], [LENSX[i], LENSZ[i]], i === 4 ? 6 : 5), r1 = run(S, t, ra, rb, [LENSX[i], LENSZ[i]], [ROWX[i], FZ], i === 4 ? 6 : 4), r = t < ra ? r0 : r1, dir = i === 4 ? 1 : -1, face = i === 4 ? -.9 : .9;
        const held = seg(t, b, b + .12) * (1 - seg(t, leave - .02, leave + .08)), hp = hop(S, t, sp + cheer.find(c => c[0] === i)[1], .75, .27), calm = 1 - seg(t, to - .1, to - .02), t0 = sp + cheer.find(c => c[0] === i)[1];
        const spinT = seg(t, t0 + .04, t0 + .3, ease.inOut), peer = pulse(t, tiny - .02 + d, tiny + .1 + d, huge - .16, huge - .06), back = pulse(t, huge - .1 + d * .6, huge + .02 + d * .6, more, more + .2), flash = pulse(t, out - .02, out + .05, out + .12 + .02 * i, out + .26 + .02 * i), nod = hop(S, t, slips + .02 + d * .5, .18, .18);
        // looking at the lens, then out of the light and round to us, then a jump that ends with the back to us
        const base = lerp(lerp(CUTT[i], face, r0.k), i === 4 ? -.35 : .35 - .12 * i, r1.k), end = i === 4 ? -PI : PI, turn = lerp(base + (dir * 1.35 - base) * r0.on + (-dir * 1.35 - base) * r1.on, end, spinT);
        const eyes = t < from + .12 ? 'happy' : peer > .4 ? 'effort' : t > huge - .1 + d * .6 && t < more + .1 ? 'wide' : flash > .3 ? 'wide' : t > slips && t < leave ? 'wide' : t > ra + .1 && t < t0 + .2 ? 'happy' : 'open';
        const arms = .55 * pulse(t, out + d * .4, out + .07 + d * .4, ra + .05, ra + .2) + .76 * pulse(t, t0 - .03, t0 + .08, t0 + .27, t0 + .42), up = (.12 + .3 * (r0.on + r1.on)) * (1 - seg(t, to - .1, to - .02)) + .12 * seg(t, to - .1, to - .02);
        const point = i === 3 ? pulse(t, that - .1, that + .02, huge - .1, huge + .05) : 0, h = {}; if (i === 4) h.L = { p: rim(lx, -40), k: held * (1 - .8 * back) }; if (i === 3) { h.R = { p: point > .01 ? [lerp(rim(lx, 219)[0], .3, point), lerp(rim(lx, 219)[1], -2.9, point), 2.3] : rim(lx, 219), k: held * (1 - .8 * back) }; }
        C.put(i, t, { x: r.p[0], z: r.p[1], y: FY + hp.y + nod.y + .07 * peer, turn, walk: r.walk, squash: hp.sq * calm + nod.sq * .7 - .07 * peer + .05 * back + .1 * flash, lean: (i === 4 ? 1 : -1) * (.16 * peer - .2 * back) - dir * .2 * r0.on + dir * .2 * r1.on - dir * .12 * flash, sway: hp.sway * (1 - seg(t, to - .12, to - .02)) + nod.sway + dir * -.3 * (r0.on - r1.on) + .3 * dir * -1 * wobble(t, huge + .02, 4, 6), armL: up + arms + .2 * back, armR: up + arms + .2 * back, eyes }, h);
      }
    },
    camera(t, cam) {
      const a = .03 * seg(t, huge - .2, huge + .05) * (1 - seg(t, leave - .05, out + .12)) + .02 * pulse(t, stop, tiny, huge - .2, huge), b = .12 * seg(t, see - .15, see + .12) * (1 - seg(t, to - .27, to - .04));
      if (b > 0) zoomAt(cam, 1 + b, -1.2, -2); else zoomAt(cam, 1 + a, 0, -2.6);
      const q = t > out ? Math.exp(-(t - out) * 14) : 0; cam.y = .07 * q * Math.sin((t - out) * 70);
    },
  };
}

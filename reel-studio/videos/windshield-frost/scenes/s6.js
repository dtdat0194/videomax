// s6: a close look at the cold glass. Damp air sticks, ice crystals snap open, and on "grow" the frost bursts over the whole windshield. Then the two ways it fails: too dry, or a breeze.
import { CAM_OPEN, LENS_HOLD, LENS_OFF, LENS_CARRY, ROW, put } from '../props/poses.js';
import { setup, idle, blink, lag, hop, land, pill, setCam, faceTo } from './s1.js';
export default async function (S) {
  const { THREE, kit, rng, root, cue, from, to, seg, keys, pulse, ease, wobble, lerp, clamp } = S, { back, out, sine, linear } = ease, st = await setup(S), lens = await S.prop('lens'); root.add(lens);
  const c = (l, w) => cue(l, w), tDamp = c('l10', 'damp'), tTouch = c('l10', 'touches'), tIce = c('l10', 'ice'), tCry = c('l10', 'crystals'), tGrow = c('l10', 'grow');
  const tThin = cue('l11', 0) - .025, tDry = c('l11', 'dry'), tNo = c('l11', 'No'), tFrost = c('l11', 'frost'), tBr = c('l11', 'breeze'), tStop = c('l11', 'stop'), tToo = c('l11', 'too#2');
  const big = pill(S, 'Enlarged', [LENS_HOLD.x, -2.55, 2.1], { size: 44 }), dry = pill(S, 'Too dry', [-2.7, -2.1, 1], { size: 44 }), breeze = pill(S, 'Breeze', [-2.7, -2.1, 1], { size: 44 });
  const tHold = tDamp - .03, tToss = tGrow - .04, CHEER = [3, 2, 4, 1, 5], CARRY = { 1: LENS_CARRY.p2x, 2: LENS_CARRY.p3x };
  // the burst up close: 18 larger flat crystals leave the sides and the lower edge of the glass, fly toward us and fall, clear of the giant word
  const arm = new THREE.Shape([[-.035, 0], [-.03, .45], [-.2, .62], [-.17, .69], [-.028, .58], [-.024, .74], [-.13, .85], [-.1, .91], [0, .84], [0, 1], [0, 1], [0, .84], [.1, .91], [.13, .85], [.024, .74], [.028, .58], [.17, .69], [.2, .62], [.03, .45], [.035, 0]].map(q => new THREE.Vector2(...q))), one = new THREE.ShapeGeometry(arm), rnd = rng(23);
  const flakes = [...Array(18)].map((_, i) => { const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: i % 3 ? '#E6F1FF' : '#B9D8FF', side: THREE.DoubleSide, transparent: true }); for (let k = 0; k < 6; k++) { const a = new THREE.Mesh(one, m); a.rotation.z = k * Math.PI / 3; a.scale.setScalar(.86 + .14 * rnd()); a.scale.y *= .8 + .2 * rnd(); g.add(a); } g.renderOrder = 6; root.add(g);
    const a = 2.95 + (i + .7 * rnd()) / 18 * 3.55, c = Math.cos(a), d = Math.sin(a); return { g, m, x: LENS_HOLD.x + 1.6 * c, y: -1 + .8 * d, vx: c * (5.5 + 3.5 * rnd()), vy: 3.4 + 1.6 * rnd() + 2.2 * d, vz: 4 + 4 * rnd(), s: .3 + .26 * rnd(), w: (rnd() - .5) * 9, f: (rnd() - .5) * 8, p: rnd() * 6 }; });
  return {
    update(t) {
      // ---------- lens: sails in, is caught overhead, stands, is tossed out
      const fly = seg(t, from, tHold, k => 1 - (1 - k) ** 2), toss = seg(t, tToss, tToss + .26, k => k ** 1.7), L = { ...LENS_HOLD };
      L.x = lerp(lerp(LENS_OFF.x, LENS_HOLD.x, fly), LENS_OFF.x, toss); const dip = land(t, tHold, .3), wind = pulse(t, tToss - .1, tToss - .01, tToss, tToss + .05);
      L.y += .9 * Math.sin(Math.PI * fly) * (fly < 1 ? 1 : 0) - .55 * dip - .1 * wind + 1.3 * Math.sin(Math.PI * Math.min(1, toss)) + .025 * Math.sin((t - tHold) * 6) * pulse(t, tHold, tHold + .2, tToss - .2, tToss);
      put(lens, L); lens.rotation.z = -.35 * (1 - fly) + .5 * toss; lens.rotation.y = .5 * (1 - fly) - .5 * toss; lens.visible = t > from + .005 && toss < .999;
      lens.set({ dots: .6 * seg(t, tDamp - .05, tTouch - .02, linear) + .4 * seg(t, tTouch - .02, tTouch + .12), seeds: pulse(t, tTouch - .02, tTouch + .05, tTouch + .14, tTouch + .38),
        grow: .3 * seg(t, tIce - .04, tIce + .17, linear) + .7 * seg(t, tCry - .03, tCry + .28, linear), ice: seg(t, tCry + .12, tGrow - .1, sine), roll: -1.1 * (1 - fly) + 1.4 * toss });
      big.show(t, tHold + .03, tToss - .12);

      // ---------- car, dial, air
      const frost = seg(t, tGrow, tGrow + .3, k => 1 - (1 - k) ** 1.6) * (1 - seg(t, tThin, tFrost - .02, sine));
      const open = { frost, dust: seg(t, tGrow + .1, tGrow + .42) * (1 - seg(t, tThin, tFrost)), chill: 1 - seg(t, tStop - .03, tToo + .12, sine), sparkle: pulse(t, tGrow + .22, tGrow + .36, tDry - .05, tDry + .15), burst: clamp((t - tGrow) / .95), gleam: clamp((t - tFrost - .06) / .42) };
      const T = t - tGrow - .02; flakes.forEach(f => { f.g.visible = T > 0 && T < .75; if (!f.g.visible) return; f.g.position.set(f.x + f.vx * T, f.y + f.vy * T - 9 * T * T, -2.2 + f.vz * T); f.g.rotation.set(f.f * T, f.p + f.w * T * .6, f.p + f.w * T); f.g.scale.setScalar(f.s * Math.min(1, T / .07)); f.m.opacity = 1 - seg(T, .5, .75); });
      const wind2 = pulse(t, tBr - .1, tBr + .16, tToo - .02, to - .12, sine), dots = .9 * seg(t, tDamp, tTouch + .2, linear) * (1 - seg(t, tDry - .05, tNo + .1, sine));
      dry.show(t, tDry + .175, tBr - .12); breeze.show(t, tBr, tToo);

      const pips = ROW.map((R, i) => {
        const I = idle(S, t, i), carry = i === 1 || i === 2, o = { ...I, turn: R.turn, x: R.x, y: R.y, armL: .12, armR: .12, eyes: blink(S, t, i) ? 'shut' : 'open' };
        const k0 = tGrow + .2 + lag(CHEER, i, .06), h1 = hop(t, k0, k0 + .25, .5), h2 = hop(t, k0 + .27, k0 + .47, .28), cheer = pulse(t, k0 - .04, k0 + .08, k0 + .4, k0 + .56);
        const duck = pulse(t, tToss + .02 + i * .012, tToss + .09 + i * .012, tGrow + .13 + i * .012, k0 - .02);
        // look at the lens, later at the bare glass
        const see = carry ? 0 : pulse(t, from + .06 + i * .03, from + .22 + i * .03, tToss, tToss + .1, back); o.turn = lerp(o.turn, faceTo(R.x, LENS_HOLD.x), see); o.up = .8 * see;
        if (carry) { const a = seg(t, from + .02, tHold - .03) * (1 - seg(t, k0 + .1, k0 + .45)), hold = pulse(t, tHold - .07, tHold, tToss + .03, tToss + .09), edge = x => [x, L.y - Math.sqrt(Math.max(0, 4 - (x - L.x) ** 2)) + .03, L.z - .05];
          o.x = lerp(R.x, CARRY[i], a); o.armL += .78 * a; o.armR += .78 * a; o.turn *= 1 - .5 * a; o.squash += .6 * dip + .12 * wind - .05 * hold; o.up = .5 * pulse(t, from + .02, from + .1, tHold, tHold + .2);
          if (hold > 0 && toss < .3) { o.L = { p: edge(o.x - .3), k: hold, world: true }; o.R = { p: edge(o.x + .3), k: hold, world: true }; }
          o.rot *= 1 - hold; o.sway += .25 * wobble(t, tHold, 4, 6); if (t > tHold - .02 && t < tHold + .2) o.eyes = 'effort'; }
        const wow = t > tTouch + i * .03 && t < tToss && !carry; if (wow) o.eyes = 'wide';
        o.y += h1.y + h2.y + .12 * pulse(t, tIce, tIce + .07, tIce + .07, tIce + .16, linear) * (carry ? 0 : 1); o.squash += .24 * duck + (t > k0 - .1 ? h1.squash * (1 - duck) * (t < k0 + .25 ? 1 : .4) + h2.squash : 0);
        const arms = Math.max(cheer, .35 * duck); o.armL = Math.max(o.armL, .12 + .72 * arms + .05 * cheer * Math.sin(t * 32 + i)); o.armR = Math.max(o.armR, .12 + .72 * arms - .05 * cheer * Math.sin(t * 32 + i));
        if (duck > .4) o.eyes = 'shut'; else if (t > k0 - .02 && t < k0 + .55) o.eyes = 'happy';
        // dry: P2, P3 turn to the bare glass, P1 and P4 shrug
        const d = tNo - .05 + lag([4, 1, 3, 2, 5], i, .06), sh = pulse(t, d, d + .12, tBr - .2, tBr - .04, back);
        if (i === 0 || i === 3) { o.armL += .32 * sh; o.armR += .32 * sh; o.turn *= 1 - sh; o.squash -= .05 * sh; o.sway += .3 * sh * Math.sin((t - d) * 14); }
        else if (i < 4) { o.turn = lerp(o.turn, i === 1 ? 2.5 : -2.75, sh); o.up = Math.max(o.up, 0) * (1 - sh); }
        else o.armL += .5 * sh;
        // breeze from the left: lean into it, antennas bent
        const b = wind2 * (1 - .15 * i / 4), fl = Math.sin(t * 27 + i * 1.9); o.lean = .2 * b + .025 * b * fl; o.sway += -(.75 + .22 * fl) * b; o.turn = lerp(o.turn, -.55, b * .8); o.armL += (.2 + .03 * fl) * b; o.armR += .12 * b; if (b > .5) o.eyes = 'effort';
        if (i === 4) { o.x += .15 * b; o.sway -= .2 * b; }
        return o;
      });
      st.draw(t, { open, pips, flag: wind2, dial: { glass: keys(t, [[tStop - .04, 30.5], [tToo + .02, 36.3, k => 1 - (1 - k) ** 2], [tToo + .2, 36, sine]]) + .12 * Math.sin(t * 23) * pulse(t, tDry, tDry + .1, tNo, tFrost), showGlass: 1, mark: pulse(t, tStop + .02, tStop + .09, tStop + .13, tStop + .24) }, air: { dots, breeze: wind2 } });
    },
    camera(t, cam) { const k = seg(t, from, tCry, sine) * (1 - seg(t, tToss, tGrow + .2, sine)), p = pulse(t, tGrow - .02, tGrow + .07, tGrow + .12, tDry - .1);
      setCam(cam, CAM_OPEN, { zoom: 1.22 + .06 * k + .065 * p, tx: -2.3 - .2 * k - .1 * p, ry: -.02 * k, x: .05 * wobble(t, tGrow, 11, 9) * (1 - seg(t, tDry - .15, tDry)), y: .07 * wobble(t, tGrow, 9, 9) * (1 - seg(t, tDry - .15, tDry)) }); },
  };
}

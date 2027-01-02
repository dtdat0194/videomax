// s6 THE SPLIT: the one big moment. Everybody hides, the copper bursts where there is only water, then ice and split are compared.
import { setup, over, CUT_LIMIT, CUT_BURST, ROW_BACK, add, mix, lag, idle, blink, tag, illus } from './s1.js';
// ---------- shared with s7 and s8
const DIST = 9.6 / Math.tan(Math.PI / 18);
/** a view is [zoom, tx, ty]. zoomOn(z, x, y): the world point x, y keeps its place on screen */
export const zoomOn = (z, x, y) => [z, x * (1 - 1 / z), y * (1 - 1 / z)], look = (cam, [z, tx, ty]) => { cam.zoom = z; cam.tx = tx; cam.ty = ty; };
/** keep a tag at its place and size on screen under a view; dy moves it on screen. Call after tag.show() */
export const pin = (m, [z, tx, ty], dy = 0) => { const h = m.userData.home ||= m.position.clone(), r = (DIST / z - h.z) / (DIST - h.z); m.position.set(tx + h.x * r, ty + (h.y + dy) * r, h.z); m.scale.multiplyScalar(r); };
/** both hands over the eyes, k 0..1 */
export const cover = k => ({ L: { p: [-.14, 1.12, 1], k }, R: { p: [.14, 1.12, 1], k } });

export default async function (S) {
  const st = await setup(S), { cue, from, to, seg, keys, pulse, ease, wobble, lerp } = S, il = illus(S), few = tag(S, 'hardly any ice', 2.15, -3.45, 2.2);
  const tWeak = cue('l10', 'weakest'), tSpl = cue('l10', 'splits.'), tOft = cue('l10', 'Often,'), tThs = cue('l10', "there's"), tHard = cue('l10', 'hardly'), tIce = cue('l10', 'ice'), tThere = cue('l10', 'there.');
  const HIDE = [4, 3, 5, 2, 1], BLOW = [5, 4, 3, 2, 1], PEEP = [4, 5, 3, 2, 1], tHome = tThere + .24, tHold = cue('l10', 'any') + .1, tBackTo = tIce + .15;
  const near = t => seg(t, tThs + .1, tHard + .12) * (1 - seg(t, tHold, tBackTo));   // close-up of the split
  const view = t => { const k = seg(t, tThs + .1, tHard + .12), z = keys(t, [[from, 1], [tWeak + .15, 1.05], [tSpl, 1.08, ease.linear], [tThs + .1, 1.06], [tHard + .12, 1.7], [tHold, 1.73, ease.linear], [tBackTo, 1.2], [tHome, 1.215, ease.linear], [to - .03, 1]]), v = zoomOn(z, lerp(1.2, .6, k), lerp(-1.8, -2, k)), n = near(t); return [z, lerp(v[1], 1.2, n), lerp(v[2], -.95, n)]; };
  return {
    update(t) {
      const burst = seg(t, tSpl - .02, tSpl + .08, ease.linear), dead = 1 - seg(t, tSpl, tSpl + .05), strain = seg(t, from, tWeak) * dead, beat = .5 - .5 * Math.cos((t - tWeak) * 2 * Math.PI / .24);
      const d0 = tOft + .12, drop = t > d0 && t < d0 + .6 ? (t - d0) / .6 : 0;
      const pips = ROW_BACK.map((p, i) => {
        const h = tWeak - .08 + lag(HIDE, i, .07), b = tSpl + .01 + lag(BLOW, i, .05), q = tOft - .02 + lag(PEEP, i, .1), side = i < 4 ? 1 : -1;
        const hid = seg(t, h, h + .13, ease.back) * (1 - seg(t, b, b + .06)), blown = seg(t, b, b + .1, ease.out) * (1 - seg(t, q, q + .2, ease.back)), air = Math.max(0, 1 - ((t - b - .13) / .13) ** 2) * (t > b);
        let o = add(p, idle(t, i, from, to), { lean: .3 * side * blown + .05 * side * wobble(t, q + .15, 4, 8), x: -.1 * side * blown, y: .34 * air, squash: .11 * hid - .12 * air + .16 * pulse(t, b + .24, b + .28, b + .3, b + .45), armL: .5 * blown, armR: .5 * blown, turn: -.35 * side * hid });
        if (strain > 0) o = add(o, { rot: .018 * strain * Math.sin(t * 67 + i), squash: .05 * strain });
        if (t > b && t < q + .03) o.eyes = 'effort'; else if (hid > .4) o.eyes = 'shut'; else if (blink(t, i, from, to)) o.eyes = 'shut';
        // compare: P4 shows the plug, P5 shows the split, the rest look from one to the other
        const pt = pulse(t, tIce - .2 + (i === 4 ? .12 : 0), tIce - .04 + (i === 4 ? .12 : 0), tHome, tHome + .22, ease.back);
        if (i === 3) o = add(o, { armL: .32 * pt, turn: -1.05 * pt, lean: .1 * pt }); else if (i === 4) o = add(o, { armL: .3 * pt, lean: .1 * pt });
        else { const g = pulse(t, tHard + .05 * i, tHard + .15 + .05 * i, tIce + .05 * i, tIce + .15 + .05 * i); o = add(o, { turn: .3 * g - .75 * pulse(t, tIce + .05 * i, tIce + .15 + .05 * i, tHome, tHome + .2), squash: .07 * g }); }
        return hid > .01 ? { ...o, ...cover(Math.min(1, hid)) } : o;
      });
      st.draw(t, { ...over(t < tSpl - .02 ? CUT_LIMIT : CUT_BURST, {
        pipe: { split: burst, bulge: (1 - burst) * (1 - .38 * beat * (t > tWeak) * seg(t, tWeak, tWeak + .05)), shake: strain },
        fill: { push: t < tSpl ? 1 : 0, spray: t > tSpl - .02 ? seg(t, tSpl - .02, tSpl + .8, ease.linear) % 1 : 0, chips: seg(t, tHard - .05, tHard + .2, ease.back), drip: drop, flash: .7 * pulse(t, tIce - .06, tIce + .03, tIce + .1, tIce + .35) },
        gauge: { needle: keys(t, [[tSpl, .95], [tSpl + .25, .04, ease.out]]) + .05 * Math.max(0, wobble(t, tSpl + .25, 5, 9)), hot: dead, shake: strain },
        stage: { pool: seg(t, tSpl + .42, tOft + .35, ease.out), warm: 1 - .35 * pulse(t, tSpl, tSpl + .04, tSpl + .08, tSpl + .3) },
      }), pips });
      const v = view(t); if (t < tIce) il.show(t, from, tThs + .2); else il.show(t, tIce, to);   // away while the close-up puts the gauge behind it
      pin(il, v); few.show(t, tHard, to - .02); pin(few, v, -.55 * near(t));
    },
    camera(t, cam) { look(cam, view(t)); const k = 1 - seg(t, tSpl + .3, tSpl + .5); cam.x += .12 * k * wobble(t, tSpl, 12, 7); cam.y += .1 * k * wobble(t, tSpl + .01, 15, 7); },
    hud(g, t) { const k = near(t); if (k < .01) return; const f = g.createLinearGradient(0, 1570, 0, 1720); f.addColorStop(0, S.style.bg + '00'); f.addColorStop(1, S.style.bg); g.globalAlpha = k; g.fillStyle = f; g.fillRect(0, 1570, 1080, 350); },   // the close view fades out at the bottom
  };
}

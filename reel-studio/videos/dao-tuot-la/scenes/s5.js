/** s5: back from Tết by more than a month on the card, then Pip strips the whole branch in one run. */
import { setup, hangAt, hop, strip, PIP_SIT, CAL_HOME } from './s1.js';
import { sit } from './s3.js';
import { ASLEEP } from './s4.js';
/** index of the stripping day on the card: 40 days before the blossom cell */
export const STRIP_DAY = 8;

export default async function (S) {
  const { cue, from, to, seg, pulse, keys, wobble, ease: E, lerp, clamp } = S, st = await setup(S, { lens: true, note: 'Minh hoạ' }), lin = x => x;
  const tet = cue('l7', 'Tết'), hon = cue('l7', 'hơn'), thang = cue('l7', 'tháng'), ta = cue('l7', 'ta'), tuot = cue('l7', 'tuốt'), sach = cue('l7', 'sạch'), la = cue('l7', 'lá');
  const BIG = { pos: [2.75, -.55, .9], scale: 1.3 }, grab = hon - .06, j1 = ta - .04, z0 = tuot - .03, z1 = sach + .03, j2 = la - .06, land = la + .16;
  const uAt = t => keys(t, [[z0, .045], [z1, .98, k => k * k * (1.9 - .9 * k)]]), rip = strip(uAt, z0, z1);
  return {
    update(t) {
      const w = st.idle(t), big = seg(t, from + .1, tet + .04, E.back) * (1 - seg(t, tuot - .06, tuot + .17)), zip = seg(t, z0, z1, lin), ages = rip(t);
      // every leaf must lie on the soil before the scene ends: the late ones fall faster
      const age = u => { const a = ages(u); return a <= 0 ? a : a * Math.max(1, 1.22 / (to - .04 - (t - a))); };
      const sway = st.sway(t) + w * (.022 * wobble(t, grab, 2.6, 5) - .03 * zip * (1 - seg(t, j2, j2 + .06)) + .035 * wobble(t, j2 + .03, 2.6, 4.5));
      const count = t > tet - .05 && t < tuot, span = seg(t, thang - .16, thang + .06, lin) * (1 - seg(t, tuot - .12, tuot - .03));
      st.draw(t, {
        branch: { age, sway }, ground: { pile: seg(t, sach - .05, to - .05, E.sine) },
        cal: { pos: CAL_HOME.pos.map((v, i) => lerp(v, BIG.pos[i], big)), scale: lerp(1, BIG.scale, big), pulse: pulse(t, tet - .1, tet + .03, hon, hon + .15), now: count ? lerp(48, STRIP_DAY, seg(t, hon - .04, thang - .02, E.sine)) : null, from: count ? 48 : null, leafAt: t > thang - .08 ? STRIP_DAY : null, leafK: E.back(seg(t, thang - .08, thang + .08, lin)), span, swing: st.swing(t) * (1 - span) + w * (.05 * wobble(t, tuot + .1, 2, 4) + .05 * wobble(t, land, 2.2, 5)) },
        lens: { ...ASLEEP, zzz: ASLEEP.zzz + t - from }, lensK: 1 - seg(t, from, from + .25, E.in), note: 1 - seg(t, from + .14, from + .25),
      });
      if (t < z1 + .0001 || t < j2) {
        const [A, hA] = hangAt(st.branch, .40, { y: .4 }), k0 = clamp((t - from - .01) / (grab - from - .01)), k1 = clamp((t - j1) / (z0 - .01 - j1)), b = st.breath(t);
        if (k0 < 1) { const g = seg(k0, .8, 1); st.rig.pose(hop({ ...PIP_SIT }, A, k0, 1.3), { L: { ...hA.L, k: g }, R: { ...hA.R, k: g } }); return; }
        const see = pulse(t, hon, hon + .12, j1 - .1, j1), dangle = Math.sin((t - grab) * 7) * (1 - seg(t, j1 - .1, j1)), arc = Math.sin(Math.PI * zip);
        if (k1 < 1) { const [B, hB] = hangAt(st.branch, .045), r = 1 - pulse(k1, 0, .15, .85, 1), h = k1 < .5 ? hA : hB, o = hop({ ...A, turn: A.turn + .1 * see }, B, k1, .9);
          st.rig.pose({ ...o, x: o.x + .06 * dangle, lean: o.lean - .08 * dangle + b.lean, squash: o.squash + .14 * wobble(t, grab, 4, 8) + b.squash, sway: .25 * dangle + .5 * wobble(t, grab, 3, 5), eyes: k1 > 0 ? 'effort' : t < thang ? 'open' : 'happy' }, { L: { ...h.L, k: r }, R: { ...h.R, k: r } }); return; }
        const [p, h] = hangAt(st.branch, uAt(t), { x: -.3 * arc, turn: .3 * zip, lean: .32 * arc - .25 * wobble(t, z1, 2, 4), squash: -.07 * arc + .1 * wobble(t, z1, 4, 9), eyes: t > z1 + .04 ? 'happy' : 'effort', sway: -.5 * arc }); st.rig.pose(p, h); return;
      }
      const k = clamp((t - j2) / (land - j2)), [A] = hangAt(st.branch, .98, { turn: .3 });
      if (k < 1) { st.rig.pose({ ...hop({ ...A, armL: .5, armR: .5 }, PIP_SIT, k, .55), eyes: 'happy' }); return; }
      const wipe = pulse(t, land, land + .08, to - .12, to - .03);
      sit(st, t, { squash: .26 * w * wobble(t, land, 4, 8), lean: -.1 * wipe, sway: .5 * w * wobble(t, land, 3.5, 5), eyes: t < to - .06 ? 'happy' : 'open', hands: { R: { p: [PIP_SIT.x + .15 + .12 * Math.sin((t - land) * 22), -.55, 1.5], k: wipe } } });
    },
    camera(t, cam) { const w = 1 - seg(t, to - .2, to); cam.x = .05 * w * wobble(t, tuot, 9, 9); cam.y = .03 * w * wobble(t, tuot + .02, 11, 9); },
  };
}

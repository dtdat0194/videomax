// s4: seven warm ribbons leave for the open sky, two thin ones come back. So the blue Glass needle slides under the Air needle while the glass turns cold blue.
import { CAM_OPEN, ROW, RIBBONS_7, GLASS_OPEN } from '../props/poses.js';
import { setup, pill, setCam, idle, blink, lag, faceTo, hop } from './s1.js';
import { illustration, FIVE } from './s3.js';
export const AIRC = '#E0694F', GLSC = '#58B4F5';   // label borders = needle colours, light enough for the night

export default async function (S) {
  const { THREE, kit, root, cue, from, to, seg, pulse, ease, lerp, clamp } = S, { back, out, sine } = ease, st = await setup(S), ill = illustration(S);
  const open = cue('l7', 'open'), sky = cue('l7', 'sky'), enough = cue('l7', 'enough'), bk = cue('l7', 'back'), glass = cue('l8', 'glass'), cold = cue('l8', 'colder'), air = cue('l8', 'air'), around = cue('l8', 'around');
  const less = pill(S, 'Less comes back', [.5, 2.6, -1], { size: 36 }), tA = pill(S, 'Air', [1.2, -.42, .9], { size: 44, border: AIRC }), tG = pill(S, 'Glass', [0, .2, .9], { size: 44, border: GLSC });
  // two small warm spots where the weak heat lands
  const gt = kit.tex(128, 128, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.3, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); });
  const spots = [-1.715, -1.285].map(x => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: gt, color: '#FFAA46', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(x, -.95, GLASS_OPEN.z + .35); m.renderOrder = 6; root.add(m); return m; });
  const A = FIVE, B = { ...RIBBONS_7.open, x0: -4.08, x1: -2.16 }, END = to - .17;
  return {
    update(t) {
      const w = seg(t, open - .08, sky, ease.inOut), sp = lerp((A.x1 - A.x0) / 4, (B.x1 - B.x0) / 6, w), x0 = lerp(A.x0, B.x0, w), drop = seg(t, glass - .08, glass + .26), fade = 1 - seg(t, around, END);
      const ret = seg(t, enough - .16, bk + .02, k => k ** 1.3);
      const ribbons = { ...B, slots: 7, x0, x1: x0 + 6 * sp, n: lerp(5, 7, w), top: lerp(3.5, .3, drop), k: fade, width: lerp(1, .88, w), back: 0 };
      // the two that come back use the free `port` set: beside the seven, not between them, or nobody can count them at phone size
      const weakSet = { ...B, slots: 3, n: 0, k: 1, soft: 1, x0: -1.93, x1: -1.07, backN: 2, back: ret, backWidth: .5, backK: 1 - seg(t, glass - .12, glass + .06) };
      const g = lerp(37, 34, seg(t, cold - .08, cold + .34, k => 1 - (1 - k) ** 2.2)), gk = (37 - g) / 3;
      spots.forEach((m, i) => { const k = pulse(t, bk + .0 + i * .05, bk + .06 + i * .05, bk + .14 + i * .05, bk + .34 + i * .05); m.visible = k > .01; m.material.opacity = k; m.scale.setScalar(.3 + .35 * k); });
      const pips = ROW.map((R, i) => {
        const I = idle(S, t, i), edge = 1 - seg(t, to - .2, to - .02), a = sky - .08 + lag([4, 3, 1, 2, 5], i, .07), b = glass - .06 + lag([5, 4, 3, 2, 1], i, .05), look = seg(t, a, a + .18, back) * (1 - seg(t, b, b + .18)), dial = seg(t, b + .04, b + .22, back) * edge;
        const beg = i === 1 ? pulse(t, enough - .2, enough, glass - .16, glass + .02) : 0, turned = i === 1 ? seg(t, bk + .22, bk + .36) : 0;
        const h0 = around - .1 + lag([1, 2, 3, 4, 5], i, .07), hug = i < 4 ? seg(t, h0, h0 + .12) * edge : 0, shiver = hug * Math.sin(Math.PI * 14 * t), point = i === 4 ? pulse(t, air - .16, air, END - .1, END + .08, back) : 0, n = hop(t, cold + .05 + i * .05, cold + .22 + i * .05, .1);
        const hands = beg ? { L: { p: [-.62, .95 - .2 * turned, 1.0], k: beg }, R: { p: [.62, .95 - .2 * turned, 1.0], k: beg } } : point ? { L: { p: [.3, -1.3, .8], k: clamp(point), world: true } } : {};
        return { x: R.x + .025 * shiver, y: R.y + n.y, rot: I.rot, sway: I.sway + .3 * shiver - .25 * turned * beg, squash: I.squash + .08 * hug + .5 * n.squash + .05 * turned * beg, up: look * (i === 1 ? 1 - .8 * turned : 1),
          turn: R.turn * (1 - dial) * (1 - beg) + faceTo(R.x, 0) * dial, armL: lerp(.12, .05, hug), armR: lerp(.12, .05, hug), ...hands,
          eyes: hug > .4 && t < h0 + .32 ? 'effort' : blink(S, t, i) && look < .5 ? 'shut' : (look > .5 && turned < .5) || (t > cold + i * .04 && t < cold + .4 + i * .04) ? 'wide' : 'open' };
      });
      st.draw(t, { open: { frost: 0, dust: 0, chill: .6 * seg(t, cold - .1, air, sine) }, air: { open: ribbons, port: weakSet }, pips, sky: { stars: .8 + .2 * pulse(t, open - .05, open + .2, glass - .1, glass + .2), wave: clamp((t - open) / 1) },
        dial: { air: 37, glass: g, showGlass: seg(t, glass - .04, glass + .1), glow: .55 * pulse(t, glass - .1, glass + .08, END - .05, to - .03) + .45 * pulse(t, air - .05, air + .04, air + .1, air + .25) } });
      ill.show(t, from - 1, glass - .1); less.show(t, enough - .04, glass - .1); tA.show(t, glass + .04, END); tG.show(t, cold - .1, END);
      tG.position.x = lerp(.42, -.3, gk); tG.position.y = .22 + .06 * Math.sin(Math.PI * gk);
    },
    camera(t, cam) { const p = seg(t, glass - .1, cold + .1, sine) * (1 - seg(t, around + .1, to - .06, sine)), q = seg(t, from, enough, sine) * (1 - seg(t, glass - .1, cold + .1, sine)); setCam(cam, CAM_OPEN, { tx: lerp(CAM_OPEN.tx, -1.9, p), zoom: CAM_OPEN.zoom + .045 * p - .02 * q, ry: -.03 * q }); },
  };
}

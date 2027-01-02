/** s4: flags on two crests, a tape from crest to crest along the direction of travel; then the same tape comes out to the front and 120 true-scale holes fill it. */
import { crew, stage, tag, hop, run, zoomAt, ROWX, CUTT, FROZEN, FY, FZ } from './s3.js';
export default async function (S) {
  const { THREE, root, kit, cue, from, to, seg, pulse, keys, ease, clamp, lerp, wobble, drift, P } = S, RAD = Math.PI / 180, lin = x => x;
  const { kitchen, oven, soup, spin } = await stage(S), wave = await S.prop('wave'), C = crew(S); oven.cavity.add(wave);
  const c1 = cue('l7', 'crest'), c2 = cue('l7', 'crest#2'), these = cue('l7', 'these'), abt = cue('l7', 'about'), cm = cue('l7', 'centimeters'), a3 = cue('l8', 'about'), hun = cue('l8', 'hundred'), hole = cue('l8', 'hole');
  const FA = [-.98, -.7, -1.79], FB = [1.27, -.7, -.97], W0 = [-.98, -.25, -1.79], W1 = [-3.12, -4.85, 2.9], fly = cue('l8') - .17, land = fly + .34, one = a3 + .03, full = hole + .1, snap = hole + .2, home = to - .05;
  const tag12 = tag(S, 'about 12 cm', .15, .35, 1.6), tagH = tag(S, 'one hole', -2.5, -3.3, 3), tagS = tag(S, 'Same scale', 2.2, -3.3, 3), tagE = tag(S, 'Holes enlarged', -1.95, .3, 1.6), twelve = cue('l7', 'twelve');
  // a spot of light that runs along the ribbon from crest to crest
  const dotT = kit.tex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, 'rgba(190,225,255,.8)'); r.addColorStop(1, 'rgba(120,180,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const spots = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: dotT, transparent: true, depthWrite: false, depthTest: false })); m.renderOrder = 6; root.add(m); return m; });
  const onWave = z => [-.342 * 2.6 + .94 * z, 3.1 + .6 * Math.cos((z + 2.75 - 5.65 + .6) / 2.4 * 2 * Math.PI) - 4.4, -4.2 + .94 * 2.6 + .342 * z + .25];
  // pointer to the one hole: ring and line
  const red = kit.mat.glow(P.red, 1.1, { transparent: true, depthTest: false }), ring = new THREE.Mesh(new THREE.TorusGeometry(.3, .03, 12, 64), red), line = new THREE.Mesh(new THREE.PlaneGeometry(.035, 1), red); ring.renderOrder = line.renderOrder = 29; root.add(ring, line);
  const dotAt = [W1[0] + .01 * 2.6, W1[1] - .035 * 2.6, 2.96];
  const BX = [-3.95, -2.05, 0, 1.95, 3.72], BZ = [2.35, 2.15, 2.15, 2.15, 2.35], order = [0, 1, 2, 3, 4];
  // holes on the tape: one, then slowly, then a rush. The last one lands on "hole"
  const count = t => t < one ? 0 : t < hun ? 1 : 1 + 119 * seg(t, hun, full, k => k ** 2.1);
  return {
    update(t) {
      const id = C.idle(t), dim = seg(t, fly, fly + .25) * (1 - seg(t, snap, home - .03)), f = seg(t, fly, land, lin), e = ease.inOut(f), arc = 4 * f * (1 - f);
      oven.rotation.y = 70 * RAD;
      oven.set({ cut: 1, explode: 0, glass: 1, edge: 0, hit: { x: -2.6, y: 3.1, k: 0 }, dim });
      soup.set({ spin: spin(t), heat: 0, steam: 0, t, still: 0 });
      wave.set({ ...FROZEN, glow: (1 - .16 * id * (.5 + .5 * Math.sin(t * 7))) * (1 - seg(t, fly + .05, fly + .3)) });
      const wag = .16 * (wobble(t, cm, 5, 6)), bend = pulse(t, c1 - .01, c1 + .04, c1 + .08, c1 + .3);
      const pull = t < fly ? keys(t, [[abt - .03, 0], [cm - .06, 1.0, k => k ** 1.5], [cm, .975, ease.sine], [cm + .07, 1, ease.sine]]) : 1 - seg(t, snap, snap + .13, ease.in);
      kitchen.tape.position.set(lerp(W0[0], W1[0], e), lerp(W0[1], W1[1], e) + .95 * arc * (1 - .2 * f) + .07 * wobble(t, land, 4, 8) + .012 * Math.sin(t * 5) * pulse(t, land + .2, land + .4, snap - .1, snap), lerp(W0[2], W1[2], ease.out(f)));
      kitchen.tape.rotation.set(0, lerp(-20 * RAD, 0, e), .12 * arc + wag * .3 * (t < fly)); kitchen.tape.scale.setScalar(lerp(1, 2.6, e));
      const fk = a => seg(t, a - .07, a + .15, lin) * (1 - seg(t, fly - .02, fly + .12, lin)), fy = .03 * Math.sin(t * 6) * 0;
      kitchen.set({ tape: { pull, dots: count(t), show: seg(t, abt - .14, abt, lin) * (1 - seg(t, snap + .12, snap + .22, lin)) }, flagA: { x: FA[0], y: FA[1] + fy, z: FA[2], k: fk(c1) }, flagB: { x: FB[0], y: FB[1] + fy, z: FB[2], k: fk(c2) }, gauge: { rise: 0, needle: 0, mark: 0, quiver: 0, t: 0 }, shadow: 1, shadowX: 0 });
      kitchen.flags.children.forEach((g, i) => { const t0 = i ? c2 : c1; g.rotation.set(0, .5 * drift(t, i + 1, .9) * id, .5 * wobble(t, t0 + .05, 4, 6) + .45 * wobble(t, cm, 5, 5) + .05 * Math.sin(t * 7 + i * 2)); });
      // light from crest to crest, twice: the direction the wave travels
      const s0 = these - .03, per = (abt + .02 - s0) / 1;
      spots.forEach((m, i) => { const k = (t - s0 - i * .022) / (per * .8), on = k > 0 && k < 1; m.visible = on; if (!on) return; const w = onWave(-.1 + 2.4 * ease.sine(k)); m.position.set(...w); m.scale.setScalar((.85 - i * .09) * Math.min(1, 6 * k, 6 * (1 - k))); });
      // the one hole
      const r = seg(t, one - .02, one + .13, lin) * (1 - seg(t, snap - .04, snap + .06, lin)); ring.visible = line.visible = r > .01; ring.position.set(...dotAt); ring.scale.setScalar(Math.max(.001, lerp(2.4, 1, ease.back(r)) * (1 + .09 * Math.sin(t * 13) * seg(t, one + .15, one + .3)))); red.opacity = clamp(r * 2);
      const top = -3.6, bot = dotAt[1] + .33; line.position.set(dotAt[0], lerp(bot, top, .5), 2.97); line.scale.y = (top - bot) * clamp(r);
      tag12(t, cm - .02, fly - .03); tagE(t, c1 - .05, twelve - .05); tagH(t, one + .02, snap - .06); tagS(t, one + .12, snap - .03);
      // Pips
      const sweep = lerp(-3.1, 3.1, (count(t) - 1) / 119);            // x of the newest hole
      for (const i of order) {
        const edge = i === 0 || i === 4, mid = !edge, a = fly + [0, .03, .07, .05, .02][i], b = a + .28 + (i === 4 ? .04 : 0), ra = snap + .06 + [.03, 0, .05, .02, .01][i], rb = Math.min(home, ra + .22);
        const r0 = run(S, t, a, b, [ROWX[i], FZ], [BX[i], BZ[i]], edge ? 5 : 3), r1 = run(S, t, ra, rb, [BX[i], BZ[i]], [ROWX[i], FZ], 3), r = t < ra ? r0 : r1, d0 = Math.sign(BX[i] - ROWX[i]);
        const at = seg(t, b - .03, b + .1) * (1 - seg(t, ra - .05, ra + .05));       // standing at the tape
        const look1 = pulse(t, c1 - .05 + i * .035, c1 + .08 + i * .035, c2 - .03, c2 + .1) * (i < 2 ? 1 : .3), look2 = pulse(t, c2 - .03 + .035 * (4 - i), c2 + .1 + .035 * (4 - i), these + .3, these + .5) * (i > 1 ? 1 : .35);
        const base = lerp(CUTT[i], edge ? (i ? -.55 : .55) : 0, at), follow = mid ? clamp((sweep - BX[i]) * .32, -.85, .85) * pulse(t, hun - .1, hun + .1, full + .1, full + .22) : 0;
        const turn = base + .45 * look2 * (i === 2 ? 1 : i < 2 ? .2 : -.3) + follow + (d0 * 1.3 - base) * r0.on + (-d0 * 1.3 - base) * r1.on + (i === 2 || i === 3 ? -.75 * pulse(t, one - .03 + .04 * i, one + .08 + .04 * i, hun - .08, hun + .06) : 0);
        const j0 = [[1, .05], [3, .12], [2, .2]].find(q => q[0] === i), h1 = j0 ? hop(S, t, cm + j0[1], .5, .26) : hop(S, t, cm + .25 + .05 * (i === 4), .24, .2), h2 = i < 2 ? hop(S, t, c1 + .02 + .07 * i, .24, .2) : hop(S, t, c2 + .02 + .07 * (4 - i), .24, .2);
        const squint = i === 1 ? pulse(t, one - .02, one + .12, hun + .1, hun + .25) : 0, fall = i === 2 ? seg(t, full, full + .14, ease.back) * (1 - seg(t, ra - .06, ra + .02)) : 0, wow = mid ? hop(S, t, full + .02 + .05 * Math.abs(i - 2), i === 2 ? .12 : .3, .16) : { y: 0, sq: 0, sway: 0 };
        const eyes = squint > .3 ? 'effort' : fall > .1 || (mid && t > full - .05 && t < ra) ? 'wide' : t > c1 - .02 + i * .03 && t < c1 + .2 && i < 2 || t > c2 - .02 && t < c2 + .22 && i > 1 ? 'wide' : t > cm && t < cm + .5 ? 'happy' : mid && t > hun + .3 && t < full ? 'wide' : 'open';
        const grip = edge ? at : 0, gy = kitchen.tape.position.y, hx = i ? 3.18 : -3.42;
        const hands = edge ? { L: { p: i ? [hx, gy + .12, 2.95] : [hx - .62, gy + .2, 3.02], k: grip }, R: { p: i ? [hx + .25, gy - .1, 2.95] : [hx - .2, gy + .35, 3.02], k: grip } } : {};
        C.put(i, t, { x: r.p[0], z: r.p[1], y: FY + h1.y + h2.y + wow.y - .22 * fall + (i === 0 ? .34 * at : 0), turn, walk: r.walk, squash: h1.sq + h2.sq + wow.sq * .7 + .16 * squint + .12 * fall, rot: .2 * fall, lean: .3 * squint + (mid ? -.12 * follow : 0) - d0 * .22 * r0.on + d0 * .22 * r1.on + .03 * at * (edge ? Math.sin(t * 15 + i) * pulse(t, hun, hun + .2, full, full + .1) : 0),
          sway: h1.sway + h2.sway + wow.sway + .4 * d0 * r1.on * (1 - seg(t, to - .12, to - .02)) - .3 * d0 * r0.on, armL: .12 + .3 * (r0.on + r1.on) + .5 * pulse(t, cm + .03 + i * .02, cm + .12 + i * .02, cm + .4, cm + .55) + .55 * fall, armR: .12 + .3 * (r0.on + r1.on) + .5 * pulse(t, cm + .03 + i * .02, cm + .12 + i * .02, cm + .4, cm + .55) + .55 * fall, eyes }, hands);
      }
    },
    camera(t, cam) { zoomAt(cam, 1 + .13 * seg(t, fly, land + .1, ease.inOut) * (1 - seg(t, snap + .02, home, ease.inOut)) + .02 * pulse(t, abt, cm, fly - .05, fly + .15), 0, -3.3); },
  };
}

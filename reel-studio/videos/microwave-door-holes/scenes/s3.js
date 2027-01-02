/** s3: the glass fades, the metal screen lights up and throws the ribbon back; five Pips roll a lens in front of it, measure one hole, and push the lens away from a frozen wave.
 *  Also exports what s4 and s7 share: crew, stage, labels, poses. */
const RAD = Math.PI / 180, TAU = Math.PI * 2;
/** ROW and ROW-CUT from the storyboard; ROW-LENS moved closer to the wheel than the board says, or the arms do not reach the rim */
export const ROWX = [-3.9, -2.45, -1, .45, 1.9], CUTT = [.9, .7, .3, -.5, -.9], LENSX = [-4.2, -3.4, -2.6, -1.72, 4.08], LENSZ = [3.1, 2.7, 3.1, 2.7, 2.7], FY = -5.2, FZ = 2.5;
export const HOLD = [1.2, -2.6, 1.85], OFFX = 8.6, FROZEN = { A: [-2.6, 3.1, -2.75], H: [-2.6, 3.1, 2.9], B: [-2.25, 3.1, -2.75], head: 5.65, len: 5.5, amp: .6, glow: 1 };
/** oven-local point to world, oven in CUT */
export const cutW = (x, y, z) => { const c = Math.cos(70 * RAD), s = Math.sin(70 * RAD); return [x * c + z * s, y - 4.4, -4.2 - x * s + z * c]; };

/** five Pips. put(i, t, pose, hands): adds breathing, blinking and antenna sway, all 0 at the scene edges; hands {L,R:{p:[x,y,z],k}} aims a hand at a world point */
export function crew(S) {
  const { THREE, clamp, seg, drift, kit, root, from, to } = S, D = new THREE.Vector3(0, -1, 0), v = new THREE.Vector3(), q = new THREE.Quaternion();
  const pips = ROWX.map(() => { const p = kit.mascot(); root.add(p); return p; });
  const idle = t => seg(t, from, from + .2) * (1 - seg(t, to - .22, to - .03));
  const put = (i, t, o, { L, R } = {}) => {
    const pip = pips[i], arms = pip.hands.map(h => h.parent), e = idle(t), breath = Math.sin(t * 5.2 + i * 1.9);
    const blink = e > .6 && (o.eyes ?? 'open') === 'open' && (((t + i * .53) / 1.9) % 1) < .045;
    arms.forEach(a => { a.rotation.set(0, 0, 0); a.scale.set(1, 1, 1); });
    pip.pose({ y: FY, z: FZ, s: .62, ...o, squash: clamp((o.squash || 0) + .018 * breath * e, -.2, .4), lean: (o.lean || 0) + .035 * drift(t, i + 2, .6) * e, sway: (o.sway || 0) + .16 * drift(t, i * 2 + 5, .8) * e,
      armL: clamp((o.armL ?? .12) + .02 * breath * e, .02, .97), armR: clamp((o.armR ?? .12) - .02 * breath * e, .02, .97), eyes: blink ? 'shut' : o.eyes || 'open' });
    [L, R].forEach((r, j) => { if (!r || r.k <= .001) return; pip.updateWorldMatrix(true, true); const a = arms[j]; v.set(...r.p); a.parent.worldToLocal(v).sub(a.position); const len = v.length(); q.setFromUnitVectors(D, v.divideScalar(len)); a.quaternion.slerp(q, r.k); a.scale.y = 1 + (clamp(len / .5, .7, 1.9) - 1) * r.k; });
  };
  return { pips, put, idle };
}
/** a jump that leaves the ground at t0: height, squash before, in the air and on landing, antenna whip */
export function hop(S, t, t0, h = .5, d = .28) {
  const k = S.clamp((t - t0) / d), air = t > t0 && t < t0 + d ? 1 : 0, a = t - t0 - d;
  return { y: h * 4 * k * (1 - k), sq: .17 * S.pulse(t, t0 - .09, t0 - .02, t0 - .01, t0 + .02) - .09 * Math.sin(Math.PI * k) * air + (a > 0 ? .2 * Math.exp(-a * 15) * Math.cos(a * 26) * (1 - S.seg(a, .2, .34)) : 0), sway: a > 0 ? .3 * S.wobble(a, 0, 5, 9) * (1 - S.seg(a, .22, .36)) : .25 * Math.sin(Math.PI * k) * air };
}
/** a run from one place to another: position and step phase (null when standing) */
export const run = (S, t, a, b, p0, p1, steps = 4, e = S.ease.sine) => { const k = S.clamp((t - a) / (b - a)), w = e(k); return { p: p0.map((v, i) => S.lerp(v, p1[i], w)), walk: k > 0 && k < 1 ? k * steps : null, on: S.pulse(t, a - .04, a + .05, b - .07, b + .05), k }; };
/** label pill, popped in at a and out at b */
export function tag(S, text, x, y, z) { const m = S.kit.label(text, { size: 44, weight: 700, bg: 'rgba(22,23,26,.82)', pad: 16 }); m.material.depthTest = false; m.renderOrder = 30; m.position.set(x, y, z); S.root.add(m);
  return (t, a, b, dx = 0) => { const k = S.ease.back(S.clamp((t - a) / .14)) * (1 - S.seg(t, b, b + .1, S.ease.in)); m.visible = t >= a && k > .01; m.scale.setScalar(Math.max(.001, k)); m.position.x = x + dx; m.position.y = y + .018 * S.drift(t, x * 3, .6); }; }
/** the kitchen set with oven and soup; spin is the same in every scene */
export async function stage(S) { const kitchen = await S.prop('kitchen'), oven = await S.prop('oven'), soup = await S.prop('soup'); oven.position.set(0, -4.4, -4.2); soup.position.set(-1.25, .75, -.7); oven.cavity.add(soup); S.root.add(kitchen, oven); return { kitchen, oven, soup, spin: t => TAU * 3 * t / S.duration }; }
/** camera: zoom z about the point (x,y) */
export const zoomAt = (cam, z, x, y) => { cam.zoom = z; cam.tx = x * (1 - 1 / z); cam.ty = y * (1 - 1 / z); };

export default async function (S) {
  const { root, cue, from, to, seg, pulse, keys, ease, clamp, lerp, wobble, drift } = S, lin = x => x;
  const { kitchen, oven, soup, spin } = await stage(S), wave = await S.prop('wave'), lens = await S.prop('lens'), C = crew(S); oven.cavity.add(wave); root.add(lens);
  const thin = cue('l5', 'thin'), metal = cue('l5', 'metal'), hit = cue('l5', 'screen'), L6 = cue('l6'), closer = cue('l6', 'closer'), each = cue('l6', 'Each'), only = cue('l6', 'only'), mm = cue('l6', 'millimeter'), abt = cue('l6', 'about');
  const tagM = tag(S, 'Metal screen', 3.08, .3, 1.6), tagN = tag(S, 'Not to scale', HOLD[0], -4.68, 2.5), tag1 = tag(S, 'about 1 mm', HOLD[0], -3.88, 2.5);
  const V = 5.65 / .58, rollA = L6 - .12, stop = closer + .1, shove = mm + .36, gone = shove + .28, home = to - .05;
  const lensX = t => t < shove - .1 ? keys(t, [[rollA, OFFX], [stop, HOLD[0] - .16, k => 1 - (1 - k) ** 2], [stop + .13, HOLD[0] + .07, ease.sine], [stop + .25, HOLD[0], ease.sine]]) : keys(t, [[shove - .1, HOLD[0]], [shove, HOLD[0] - .1, ease.sine], [gone, OFFX, k => k ** 1.7]]);
  const rim = (lx, a) => [lx + 2.58 * Math.cos(a * RAD), HOLD[1] + 2.58 * Math.sin(a * RAD), HOLD[2] + .12], SCR = cutW(-2.9, 2.2, 2.92);
  const order = [4, 3, 2, 1, 0];                                  // shiver runs away from the ring: P5 first
  return {
    update(t) {
      const lx = lensX(t), id = C.idle(t);
      // oven and ribbon
      const back = seg(t, L6 - .1, L6 + .25);
      oven.rotation.y = 70 * RAD;
      oven.set({ cut: 1, explode: 1 - seg(t, from, from + .27, ease.inOut), glass: 1 - seg(t, from + .05, from + .3) + back, edge: keys(t, [[thin - .08, 0], [thin + .17, .999, ease.inOut], [L6, .999], [L6 + .25, 0]]), hit: { x: -2.6, y: 3.1, k: clamp((t - hit) / .6) } });
      soup.set({ spin: spin(t), heat: 0, steam: 0, t, still: 0 });
      if (t < L6 + .2) wave.set({ ...FROZEN, len: 4.5, head: Math.max(0, 5.65 + (t - hit) * V), glow: 1 - seg(t, hit + .28, hit + .52, lin) });
      else wave.set({ ...FROZEN, head: 5.65 * seg(t, mm + .3, home, k => 1 - (1 - k) ** 1.8) });   // travels in behind the lens and freezes at the join
      kitchen.set({ tape: { pull: 0, dots: 0, show: 0 }, flagA: { k: 0 }, flagB: { k: 0 }, gauge: { rise: 0, needle: 0, mark: 0, quiver: 0, t: 0 }, shadow: 1, shadowX: 0 });
      // lens
      lens.visible = lx < 8.4; lens.position.set(lx, HOLD[1], HOLD[2]);
      lens.set({ roll: -(lx - HOLD[0]) / 2.6, view: 0, zoom: seg(t, each - .1, each + .42, k => 1 - (1 - k) ** 2.4) + .012 * Math.sin(t * 3) * pulse(t, each + .5, each + .7, shove - .2, shove), ruler: clamp((t - abt) / .3), rimGlow: pulse(t, only - .06, only + .1, mm + .1, mm + .35) * (.8 + .2 * Math.sin(t * 16)) + .25 * seg(t, mm, mm + .2), ripple: { head: -2.3, len: 5, n: 1, k: 0, ph: 0 } });
      tagM(t, metal - .04, L6 - .1); tagN(t, each, shove - .05, lx - HOLD[0]); tag1(t, abt + .05, shove - .05, lx - HOLD[0]);
      // Pips
      for (let i = 0; i < 5; i++) {
        const n = order.indexOf(i), d = n * .035, sh = hit + .03 + n * .075, shiver = pulse(t, sh, sh + .03, sh + .16, sh + .34), a = i === 4 ? L6 - .17 : L6 - .1 + .03 * (3 - i), b = i === 4 ? stop + .03 : a + .34;
        const r0 = run(S, t, a, b, [ROWX[i], FZ], [LENSX[i], LENSZ[i]], i === 4 ? 6 : 5), ra = (i === 4 ? shove + .1 : shove + .02 + .03 * (3 - i)), rb = Math.min(home, ra + .26 - .015 * i), r1 = run(S, t, ra, rb, [LENSX[i], LENSZ[i]], [ROWX[i], FZ], 4), r = t < ra ? r0 : r1;
        const dir = i === 4 ? 1 : -1, lookT = i === 4 ? -.9 : .9, held = seg(t, b, b + .12) * (1 - seg(t, ra, ra + .1)), point = i > 2 ? pulse(t, metal - .14 + (4 - i) * .04, metal + (4 - i) * .05, hit + .02, hit + .14) : 0;
        const base = lerp(CUTT[i], lookT, r0.k * (1 - r1.k)), turn = base + (dir * 1.35 - base) * r0.on + (-dir * 1.35 - base) * r1.on;
        const flinch = hop(S, t, from + .1 + d * 1.5, .1, .16), jump = i === 2 ? hop(S, t, mm + .05, .28, .22) : i === 1 ? hop(S, t, mm + .11, .22, .22) : i === 0 ? hop(S, t, mm + .17, .22, .22) : { y: 0, sq: 0, sway: 0 };
        const stretch = pulse(t, only - .08 + .07 * (3 - i), only + .1 + .07 * (3 - i), mm, mm + .15) * (i < 4 ? 1 : .4), push = i > 2 ? pulse(t, shove - .16, shove - .06, shove + .04, shove + .12) : 0;
        const lean = .1 * shiver * Math.sin((t - sh) * 62) + (i === 4 ? 1 : -1) * (-.07 * held * (1 - push) + .06 * push + .1 * stretch) * (i === 4 ? 1 : 1) + (i === 4 ? .2 * held * (1 - stretch) : 0) - dir * .2 * r0.on + dir * .2 * r1.on;
        const eyes = shiver > .15 ? 'effort' : t > mm + .06 + .05 * i && t < mm + .15 + .05 * i ? 'shut' : point > .3 || (t > hit - .12 && t < hit + .1) ? 'wide' : push > .3 ? 'effort' : t > each - .02 + d && t < each + .42 + d ? 'wide' : t > mm + .15 && t < ra ? 'happy' : 'open';
        const hk = held * (1 - 0), hands = i === 4 ? { L: { p: t < ra ? rim(lx, -40) : SCR, k: Math.max(hk, 0) } } : i === 3 ? { R: { p: rim(lx, 219), k: hk } } : {};
        if (point > 0) hands[i === 4 ? 'L' : 'R'] = { p: SCR, k: point };
        C.put(i, t, { x: r.p[0] + .05 * shiver * Math.sin((t - sh) * 58), z: r.p[1], y: FY + flinch.y + jump.y + .1 * stretch * (i === 2 ? 2.2 : 1), turn, walk: r.walk, squash: flinch.sq * .5 + jump.sq - .1 * stretch + .04 * shiver * Math.sin((t - sh) * 47), lean, sway: flinch.sway * .6 + jump.sway + .5 * shiver * Math.sin((t - sh) * 50 - 1) - dir * .35 * (r0.on - r1.on) * (1 - seg(t, to - .12, to - .02)),
          armL: .12 + .3 * (r0.on + r1.on) + .22 * shiver, armR: .12 + .3 * (r0.on + r1.on) + .22 * shiver, eyes }, hands);
      }
    },
    camera(t, cam) { zoomAt(cam, 1 + .05 * seg(t, L6, mm, ease.sine) * (1 - seg(t, shove, home, ease.inOut)), 0, -2.4); const q = t > hit ? Math.exp(-(t - hit) * 16) : 0; cam.x = .05 * q * Math.sin((t - hit) * 80); },
  };
}

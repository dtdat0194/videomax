// s5: only a comparison, in a thought bubble. P3 shoves a beach ball at a keyhole: it jams, squashes, springs back over P3.
import { REST, DOOR } from '../props/dream.js';
export const ROW = { X: [-3.9, -2.45, -1, .45, 1.9], Y: -5.2, Z: 2.5, S: .62, CUT: [.9, .7, .3, -.5, -.9] }, D70 = 70 * Math.PI / 180;
/** mascot with hands that can reach a world point (from battery-bounce-v2 s1) */
export function pipRig({ THREE, clamp }, pip) {
  const arms = pip.hands.map(h => h.parent), v = new THREE.Vector3(), D = new THREE.Vector3(0, -1, 0), q = new THREE.Quaternion();
  return { pip, pose(o, { L, R } = {}) { arms.forEach(a => { a.rotation.set(0, 0, 0); a.scale.set(1, 1, 1); }); pip.pose(o);
    [L, R].forEach((r, i) => { if (!r || r.k <= 0) return; pip.updateWorldMatrix(true, true); const a = arms[i]; v.set(...r.p); a.parent.worldToLocal(v).sub(a.position); const len = v.length(); q.setFromUnitVectors(D, v.divideScalar(len)); a.quaternion.slerp(q, r.k); a.scale.y = 1 + (clamp(len / .5, .7, 1.8) - 1) * r.k; }); } };
}
/** what every scene of this reel shares: kitchen, oven, soup, five Pips. Idle motion is 0 at both edges of the scene */
export async function setup(S) {
  const { root, kit, from, to, duration, seg, ease, drift, clamp, wobble } = S;
  const kitchen = await S.prop('kitchen'), oven = await S.prop('oven'), soup = await S.prop('soup'); oven.position.set(0, -4.4, -4.2); soup.position.set(-1.25, .75, -.7); oven.cavity.add(soup); root.add(kitchen, oven);
  const pips = ROW.X.map(() => { const p = kit.mascot(); root.add(p); return pipRig(S, p); });
  const edge = t => seg(t, from, from + .16, ease.sine) * (1 - seg(t, to - .14, to - .005, ease.sine)), spin = t => 2 * Math.PI * 3 * t / duration;
  const arc = (t, a, b, h) => { const k = clamp((t - a) / (b - a)); return 4 * h * k * (1 - k); };
  /** dip before a jump and squash after it */
  const land = (t, a, b, k = .2) => k * .7 * seg(t, a - .09, a - .01) * (1 - seg(t, a, a + .05)) + (t < b ? 0 : k * Math.exp(-(t - b) * 13) * Math.cos((t - b) * 16));
  const shiver = (t, t0, k = 1) => (t < t0 ? 0 : k * Math.sin((t - t0) * 62) * Math.exp(-(t - t0) * 9));
  const blink = (t, i) => ((t + i * .83) % 2.3) < .1 && edge(t) > .9;
  const base = (t, i) => { const e = edge(t); return { x: ROW.X[i], y: ROW.Y, z: ROW.Z, s: ROW.S, sway: e * .22 * drift(t, i + 3, .7), lean: e * .035 * drift(t, i * 2 + 1, .5), squash: e * .018 * Math.sin(t * 7 + i * 1.3), armL: .12, armR: .12, eyes: 'open' }; };
  return { kitchen, oven, soup, pips, edge, spin, arc, land, shiver, blink, base, wobble };
}

export default async function (S) {
  const { root, kit, cue, from, to, seg, keys, pulse, ease, wobble, clamp, lerp } = S, { kitchen, oven, soup, pips, edge, spin, arc, land, blink, base } = await setup(S);
  const dream = await S.prop('dream'), DY = -1.7; dream.position.set(0, DY, 0); root.add(dream);
  const label = kit.label('Just a comparison', { size: 44, weight: 700, bg: 'rgba(22,23,26,.82)', pad: 16 }); label.renderOrder = 20; root.add(label);
  const tPush = cue('l9', 'pushing'), tBall = cue('l9', 'ball'), tKey = cue('l9', 'keyhole'), tJump = from + .07, tIn = tPush - .03, tBack = tKey + .2, tOver = tKey + .31, tPop = tKey + .43, tDown = tPop + .14, FLOOR = DY - 1.75;
  const ballX = t => (t < tKey ? lerp(REST.x, DOOR.x, .4 * seg(t, tPush, tKey, ease.linear) + .6 * seg(t, tPush, tKey, k => k * k)) : lerp(DOOR.x, -2.9, seg(t, tBack, tPop + .1, k => 1 - (1 - k) ** 1.5)));
  const CHEER = { 0: tBall, 1: tBall + .09, 3: tBall + .17, 4: tBall + .26 };
  return {
    update(t) {
      const open = seg(t, from, from + .25, ease.linear), pop = seg(t, tPop, tPop + .15, ease.linear), dim = seg(t, from, from + .2) * (1 - seg(t, tPop, tPop + .17));
      kitchen.set(); oven.rotation.y = D70; oven.set({ cut: 1, dim }); soup.set({ spin: spin(t), t });
      const x = ballX(t), k = (x - REST.x) / (DOOR.x - REST.x), squash = seg(t, tKey - .01, tKey + .09, ease.out) * (1 - seg(t, tBack - .02, tBack + .06)), over = t > tBack ? arc(t, tBack, tPop + .1, .75) : 0;
      const ball = { x, y: lerp(REST.y, DOOR.y, clamp(k)) + over, z: lerp(REST.z, DOOR.z, clamp(k)), roll: (x - REST.x) / 1.15, squash: clamp(squash + .05 * wobble(t, tKey + .09, 9, 9)) };
      dream.set({ open, pop, ball, keyGlow: .25 * open + .75 * pulse(t, tBall - .12, tBall, tBall + .18, tKey) });
      const lk = seg(t, from + .1, from + .22, ease.back) * (1 - seg(t, tPop, tPop + .09, ease.in)); label.visible = lk > .01; label.scale.setScalar(Math.max(.01, lk)); label.position.set(-1.6, .02 + .03 * Math.sin(t * 5) * edge(t), 2);

      pips.forEach((r, i) => {
        const o = base(t, i); o.turn = ROW.CUT[i];
        if (i !== 2) { // four friends: look up, cheer, flinch at the pop
          const c = CHEER[i], up = seg(t, from + .1 + .05 * i, from + .22 + .05 * i) * (1 - seg(t, to - .16, to - .02)), f = tPop + .02 + .018 * i, rest = 1 - seg(t, to - .07, to - .005), j1 = c - .04, j2 = c + .2;
          const a = pulse(t, j1 - .03, j1 + .07, tKey + .05 + .02 * i, tKey + .17 + .02 * i), fl = pulse(t, f, f + .05, f + .07, f + .18) * rest; o.turn = lerp(o.turn + up * (i < 2 ? .55 : -.55), i < 2 ? .25 : -.25, a);
          o.y += arc(t, j1, j1 + .2, .38) + arc(t, j2, j2 + .2, .28);
          o.squash += (land(t, j1, j1 + .2, .18) * (t < j2 - .05 ? 1 : 0) + land(t, j2, j2 + .2, .18)) * (1 - seg(t, to - .1, to)) + .16 * fl;
          o.armL = o.armR = .12 + a * (.72 + .07 * Math.sin(t * 30 + i)) + .2 * fl;
          o.eyes = t > c && t < tKey ? 'happy' : t >= tKey + .02 * i && t < tPop ? 'wide' : t >= f && t < f + .13 ? 'shut' : blink(t, i) ? 'shut' : 'open'; r.pose(o); return;
        }
        const fly = clamp((t - tJump) / (tIn - tJump)), fx = x - 1.72, slip = t < tKey ? 0 : Math.sin((t - tKey) * 40) * Math.exp(-(t - tKey) * 6) * (t < tBack ? 1 : 0), fall = clamp((t - tPop - .03) / (tDown - tPop - .03)), XK = DOOR.x - 1.72;
        o.turn = lerp(.3, 1.15, seg(t, tJump, tIn)) * (1 - seg(t, tBack, tOver)) + (t > tBack ? .3 * seg(t, tBack, tOver) : 0); let hold = 0;
        if (t < tIn) { o.x = lerp(ROW.X[2], REST.x - 1.72, fly); o.y = lerp(ROW.Y, FLOOR, fly) + arc(t, tJump, tIn, .75); o.z = lerp(ROW.Z, 1.55, fly); o.armL = o.armR = .12 + .6 * Math.sin(Math.PI * fly); o.squash += .2 * pulse(t, from, tJump - .01, tJump, tJump + .04) - .12 * Math.sin(Math.PI * fly); o.eyes = t < from + .05 ? 'open' : 'happy'; }
        else if (t < tBack) { o.x = fx + .12 * slip - .1 * seg(t, tKey, tKey + .1); o.y = FLOOR; o.z = 1.55; hold = seg(t, tIn - .01, tPush + .05); o.lean = -.3 * hold - .1 * seg(t, tKey, tKey + .08); o.walk = (t - tPush) * (t < tKey ? 7 : 16); o.squash += .1 * wobble(t, tIn, 5, 12) + .12 * pulse(t, tKey, tKey + .05, tKey + .1, tBack); o.eyes = 'effort'; }
        else if (t < tPop + .03) { o.x = XK - .1; o.y = FLOOR; o.z = 1.55; const flat = pulse(t, tBack + .02, tOver - .03, tOver + .03, tOver + .11, ease.sine); o.squash = .58 * flat; o.armL = o.armR = .5; o.lean = .2 * Math.sin((t - tOver) * 34) * (1 - flat); o.sway = .8 * Math.sin((t - tOver) * 40); o.eyes = flat > .3 ? 'shut' : 'wide'; }
        else { o.x = lerp(XK - .1, ROW.X[2], fall); o.y = lerp(FLOOR, ROW.Y, fall * fall) + arc(t, tPop + .03, tDown, .25); o.z = lerp(1.55, ROW.Z, fall); const d = 1 - seg(t, tDown, to - .005); o.armL = o.armR = .12 + .6 * d * (fall < 1 ? 1 : d); o.squash = (t < tDown ? -.1 * Math.sin(Math.PI * fall) : .34 * Math.exp(-(t - tDown) * 16) * d); o.sway = t < tDown ? .5 : .5 * d * Math.cos((t - tDown) * 30); o.eyes = t < to - .05 ? 'wide' : 'open'; }
        const wob = .05 * Math.sin(t * 24) * hold, hx = x - 1.0, hz = ball.z + .25; r.pose(o, { L: { p: [hx - .02, DY + ball.y - .42 + wob, hz - .3], k: hold }, R: { p: [hx, DY + ball.y - .5 - wob, hz + .15], k: hold } });
      });
    },
    camera(t, cam) { cam.y = .06 * wobble(t, tKey, 9, 12) * (1 - seg(t, tPop, tPop + .1)); cam.x = .03 * wobble(t, tKey, 11, 12) * (1 - seg(t, tPop, tPop + .1)); },
  };
}

// s1 HOOK: two identical cells, same height. Fresh: dead stop. Used: jumps.
export const SLAB_Y = -4.6, FALL = .258, FRESH = [.23, .23], USED = [.66, .66, .66];

/** Pip with reach: rig.pose(poseArgs, {L:{p:[x,y,z],k}, R:{...}, footL, footR}) aims a hand at a world point (k 0..1) and can lift a foot. Pure. */
export function pipRig(S, pip) {
  const { THREE } = S, arms = pip.hands.map(h => h.parent), legs = pip.children.slice(1, 3), legY = legs.map(l => l.position.y), v = new THREE.Vector3(), D = new THREE.Vector3(0, -1, 0), q = new THREE.Quaternion();
  return { arms, legs, pose(o, { L, R, footL = 0, footR = 0, kickR = 0 } = {}) {
    arms.forEach(a => { a.rotation.set(0, 0, 0); a.scale.set(1, 1, 1); }); pip.pose(o);
    [footL, footR].forEach((f, i) => { legs[i].position.y = legY[i] + f; }); legs[1].rotation.z = kickR;
    [L, R].forEach((r, i) => { if (!r || r.k <= 0) return; pip.updateWorldMatrix(true, true); const a = arms[i]; v.set(...r.p); a.parent.worldToLocal(v).sub(a.position); const len = v.length(); q.setFromUnitVectors(D, v.divideScalar(len)); a.quaternion.slerp(q, r.k); a.scale.y = 1 + (S.clamp(len / .5, .7, 1.8) - 1) * r.k; });
  } };
}
/** DROP from the storyboard: base height above the slab, highest rebound so far, squash and slab dip */
export function drop(S, t, hit, rest) {
  const { bounceHeight, bounceHits, clamp } = S, b = bounceHeight(t, hit - FALL, 4, rest, 120), hits = bounceHits(hit - FALL, 4, rest, 120), a = t - hits[0];
  const peak = rest[0] ** 2 * 4, mark = a < 0 ? 0 : t < hits[0] + (hits[1] - hits[0]) / 2 ? b.y : peak;
  let squash = 0, dip = 0; hits.forEach((h, i) => { const d = t - h, w = [1, .6, .35, .2][i]; if (d >= 0) { squash += .5 * w * clamp(1 - d / .1); dip += w * clamp(1 - d / .15) ** 2; } });
  return { y: b.y, mark, squash, dip: clamp(dip), hits, sit: clamp(1 - b.y / .06) };
}
/** 0..1: in with the fall (release to tHit), held, out again by tHit + .82. Shared by the seat and the camera so Pip stays in frame. */
const near = (S, t, tHit) => S.clamp((t - tHit + FALL) / FALL) ** 2 * (1 - S.seg(t, tHit + .5, tHit + .82));
/** How far the seat sinks below 5.5 during a big bounce. Use together with bouncePush; Pip's pop at most .25. */
export const seatSink = (S, t, tHit) => 1.75 * near(S, t, tHit);
/** Camera for a big bounce: call inside camera(t, cam). Blends from whatever cam is now. side: +1 right cell, -1 left cell.
 *  Framed so the leaping cell and Pip stay below y 470 px and the FRESH/USED tags above y 1570 px. */
export function bouncePush(S, t, tHit, cam, side = 1) {
  const { lerp, clamp } = S, k = near(S, t, tHit), d = t - tHit, s = d >= 0 ? clamp(1 - d / .2) : 0;
  cam.zoom = lerp(cam.zoom, 1.4, k); cam.tx = lerp(cam.tx, .72 * side, k); cam.ty = lerp(cam.ty, -1.27, k);
  cam.x += .04 * Math.sin(d * 90) * s; cam.y -= .07 * Math.cos(d * 75) * s;
}

export default async function (S) {
  const { root, kit, cue, from, to, seg, keys, pulse, ease, wobble, clamp, lerp } = S;
  const slab = await S.prop('slab'), cells = [await S.prop('cell'), await S.prop('cell')], pip = kit.mascot(), rig = pipRig(S, pip);
  slab.position.y = SLAB_Y; root.add(slab, ...cells, pip);
  const tFresh = cue('l1', 'fresh'), tBat = cue('l1', 'battery'), tThud = cue('l1', 'thud'), tUsed = cue('l2', 'used'), tHit = cue('l2', 'bounces');
  const relF = tThud - FALL, relU = tHit - FALL, POP = .35, POPH = .25, D = Math.PI / 180, back = ease.back, out = ease.out, io = ease.inOut;

  return {
    update(t) {
      const end = 1 - seg(t, to - .14, to), F = drop(S, t, tThud, FRESH), U = drop(S, t, tHit, USED);
      // whole rig rocks on the seat; each cell it lets go of kicks it
      const th = (2.4 * Math.sin((t - from) * 5.6) * (1 - seg(t, relF - .28, relF - .03)) + 1.0 * Math.sin((t - tThud) * 7) * pulse(t, tThud, tThud + .2, relU - .2, relU - .02)) * D;
      const bob = end * (.10 * wobble(t, relF, 3.2, 7) + .07 * wobble(t, relU, 3.2, 9) - .22 * wobble(t, tHit + POP, 3.6, 8)) * (1 - pulse(t, relU - .1, relU, relU, relU + .01));
      const pop = POPH * 4 * clamp((t - tHit) / POP) * (1 - clamp((t - tHit) / POP));
      const seat = 5.5 - seatSink(S, t, tHit) + (pop > 0 ? 0 : bob), feet = SLAB_Y + seat + pop;
      // show it, shake it, line it up again, let go
      const upL = pulse(t, tFresh - .1, tFresh + .14, relF - .2, relF - .02, back) * .28, upR = pulse(t, tUsed - .17, tUsed + .0, relU - .09, relU, io) * .07 - .14 * pulse(t, tFresh - .1, tFresh + .14, relF - .2, relF - .02);
      const shL = .085 * Math.sin((t - tBat) * 2 * Math.PI * 7.5) * pulse(t, tBat - .02, tBat + .05, tBat + .24, tBat + .36), shR = .06 * Math.sin((t - tUsed) * 50) * pulse(t, tUsed - .1, tUsed - .04, tUsed + .05, relU - .02);
      const grips = [0, 1].map(i => {
        const s = i ? 1 : -1, c = cells[i], rel = i ? relU : relF, A = i ? U : F, up = i ? upR : upL, r = th + (i ? shR : shL);
        // grip point: 2.6 above the base, turned round the seat with the rig
        const gx = s * 2, gy = 1.1 + up, X = gx * Math.cos(th) - gy * Math.sin(th), Y = .9 + bob + gx * Math.sin(th) + gy * Math.cos(th), held = t < rel;
        c.set({ squash: A.squash });
        if (held) { c.position.set(X + 2.6 * Math.sin(r), Y - 2.6 * Math.cos(r), 0); c.rotation.z = r; } else { c.position.set(gx, SLAB_Y + A.y - .06 * A.dip * A.sit, 0); c.rotation.z = 0; }
        const k = 1 - seg(t, rel, rel + .07, out); return { p: held ? [X - s * .74, Y, .1] : [s * 1.26, 2, .1], k };
      });
      slab.set({ seat, tagL: 1 + .3 * pulse(t, tFresh - .04, tFresh + .08, tFresh + .2, tFresh + .5), tagR: 1 + .3 * pulse(t, tUsed - .04, tUsed + .08, tUsed + .2, tUsed + .5), markL: F.mark, markR: U.mark, shadowL: cells[0].position.y - SLAB_Y, shadowR: cells[1].position.y - SLAB_Y, dip: Math.max(F.dip, U.dip) });

      // Pip: look (-1 left .. 1 right), then squint, then the pop
      const look = keys(t, [[tFresh - .1, 0], [tFresh + .12, -1, back], [tUsed - .2, -1], [tUsed + .0, 1, back], [tHit, .9], [tHit + .12, .15, out], [tHit + POP + .02, 0], [tHit + POP + .13, -.85, back], [tHit + POP + .24, -.85], [tHit + POP + .38, .8, back], [to - .13, .8], [to, 0]]);
      const wince = pulse(t, tThud - .03, tThud + .04, tThud + .2, tThud + .42);
      const land = .30 * Math.exp(-Math.max(0, t - tHit - POP) * 13) * (t >= tHit + POP ? 1 : 0), air = clamp(pop / .15);
      const squash = end * (.1 * wince + land - .07 * air * (t < tHit + POP / 2 ? 1 : .5) + .09 * pulse(t, tHit - .09, tHit - .01, tHit, tHit + .03) - .05 * upL / .28 + .05 * wobble(t, relF, 4, 9));
      const armL = keys(t, [[relF, .5], [relF + .08, .74, out], [tThud + .05, .66], [tThud + .35, .34], [tHit, .3], [tHit + .08, .86, out], [tHit + POP, .7], [tHit + POP + .12, .2, out], [tHit + POP + .26, .3], [to - .12, .2], [to, .12]]);
      const armR = keys(t, [[relU, .5], [relU + .08, .74, out], [tHit, .7], [tHit + .08, .88, out], [tHit + POP, .72], [tHit + POP + .13, .25, out], [tHit + POP + .36, .42, back], [to - .13, .36], [to, .12]]);
      const sway = end * (-.35 * Math.sin((t - from) * 5.6 - .9 * clamp((t - from) * 6)) * (1 - seg(t, .7, 1)) * clamp((t - from) * 8) + .5 * wobble(t, tFresh, 3, 5) + .45 * wobble(t, relF, 4, 6) - .6 * wobble(t, tUsed - .1, 3.4, 6) + .7 * wobble(t, tHit, 4, 4) + .5 * wobble(t, tHit + POP, 5, 7));
      const eyes = t > tThud - .02 && t < tThud + .36 ? 'effort' : t >= tHit - .01 && t < tHit + POP + .3 ? 'wide' : 'open';
      rig.pose({ x: 0, y: feet, s: 1, rot: th, turn: .42 * look * (1 - .45 * wince), lean: -.17 * look + .06 * wince, squash, armL, armR, eyes, sway }, { L: grips[0], R: grips[1] });
    },
    camera(t, cam) { // default at t=0 and at the join; in for the thud, across and closer for the bounce
      const k = seg(t, relF - .12, tThud + .01) * (1 - .45 * seg(t, tThud + .3, tUsed)), d = t - tThud; cam.zoom = 1 + .09 * k; cam.tx = lerp(-.45, .3, seg(t, tThud + .3, tUsed)) * k * (1 - seg(t, tHit, tHit + .5)); cam.ty = -.02 * k;
      if (t > tHit + .3) { cam.zoom = 1; cam.tx = cam.ty = 0; }
      if (d >= 0) cam.y -= .05 * Math.exp(-d * 16) * Math.cos(d * 40) * (d < .5 ? 1 : 0);
      bouncePush(S, t, tHit, cam, 1);
    },
  };
}

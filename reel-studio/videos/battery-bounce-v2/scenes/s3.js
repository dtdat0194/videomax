// s3: a round floor of gel. Pip lands, the shell sinks away, the gel holds its feet, zinc grains pop up under it.
import { pipRig } from './s1.js';
import { nugget, grainMat } from '../props/cell.js';

export default async function (S) {
  const { THREE, root, kit, cue, from, to, seg, keys, pulse, ease, wobble, clamp, lerp, drift, rng } = S;
  const core = await S.prop('core'), pip = kit.mascot(), rig = pipRig(S, pip); root.add(core, pip);
  // the grain Pip rides: same material as the core's grains, a bit bigger
  const geo = nugget(THREE, rng(5), 6, 16), gm = grainMat(THREE, { env: 2.5 }), ball = new THREE.InstancedMesh(geo, gm, 1), BR = .36; geo.setAttribute('aFx', new THREE.InstancedBufferAttribute(new Float32Array([0, .03, .4]), 3)); ball.castShadow = ball.receiveShadow = true; ball.frustumCulled = false; ball.renderOrder = 2; core.add(ball);
  // gel strand between the lifted foot and the surface
  const pts = []; for (let i = 0; i <= 20; i++) { const k = i / 20; pts.push(new THREE.Vector2(.05 + .20 * (1 - k) ** 3 + .07 * k ** 4, k)); }
  const goo = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), kit.mat.soft('#a9b6c2', { transparent: true, opacity: .9, roughness: .15, emissive: new THREE.Color('#55616c'), emissiveIntensity: .6 })); goo.renderOrder = 4; root.add(goo);

  const tMid = cue('l5', 'middle'), tAlk = cue('l5', 'alkaline'), tBat = cue('l5', 'battery'), tThick = cue('l5', 'thick'), tGel = cue('l5', 'gel'), tPack = cue('l5', 'packed'), tZ = cue('l5', 'zinc'), tG = cue('l5', 'grains'), tOut = tG + .5;
  const { in: ein, out, back, sine } = ease, TILT = -42 * Math.PI / 180, U0 = .9, V0 = -.9, v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), M4 = new THREE.Matrix4(), q = new THREE.Quaternion();
  const sq = (t, t0, k, d = 12, f = 22) => (t < t0 ? 0 : k * Math.exp(-(t - t0) * d) * Math.cos((t - t0) * f)), tUp = tThick - .02, tFree = tPack + .33;

  const push = t => seg(t, tUp - .2, tGel + .05) * (1 - seg(t, tZ - .04, tG + .16));

  return {
    update(t) {
      const edge = seg(t, from, from + .4) * (1 - seg(t, tOut, to - .03));
      const dent = t < tGel ? .34 * wobble(t, tMid, 3, 5) : (seg(t, tGel - .01, tGel + .07, out) + .42 * wobble(t, tGel + .05, 2, 3)) * (1 - seg(t, tZ - .06, tZ + .12)) + .12 * wobble(t, tFree, 3, 6) * (1 - seg(t, tZ - .06, tZ + .12));
      const grains = keys(t, [[tZ - .03, 0], [tZ + .13, .30, out], [tG - .02, .34], [tG + .28, 1, sine]]), ride = seg(t, tG, tG + .16, back) * (1 - seg(t, tOut + .02, tOut + .16, ein));
      const roll = ride * .16 * Math.sin((t - tG - .1) * 13) * edge;
      core.position.set(0, -.5, 0); core.rotation.set(keys(t, [[from, 0], [from + .35, TILT, back], [tOut - .02, TILT], [to - .01, 0]]), edge * .035 * drift(t, 2, .5), edge * .02 * drift(t, 5, .4)); core.scale.setScalar(1); core.visible = true;
      core.set({ grains, from: [U0, V0], outer: 1 - seg(t, tBat, tBat + .32, back) + seg(t, tOut, to - .04), sweep: t < tAlk ? 0 : .17 + .83 * seg(t, tAlk, tAlk + .5, sine), dent: { u: U0, v: V0, k: dent }, glow: .65 * seg(t, tGel - .02, tGel + .1, out) * (1 - .35 * seg(t, tZ, tG)) * (1 - seg(t, tOut, to - .04)), jiggle: .9 * pulse(t, tG + .1, tG + .3, tOut - .05, tOut + .1), t, flash: .35 * pulse(t, tG - .01, tG + .05, tG + .08, tG + .35) });
      core.updateMatrixWorld();
      ball.visible = ride > .01; ball.setMatrixAt(0, M4.makeRotationZ(-roll / BR * 1.3).setPosition(U0 + roll, V0, .5 - BR * .95 - (1 - ride) * .55).scale(v.setScalar(BR * clamp(ride * 1.6)))); ball.instanceMatrix.needsUpdate = true;

      // ---- Pip on the gel: local height of the feet
      const pull = pulse(t, tPack - .12, tFree - .02, tFree, tFree + .12, sine), tug = pull * (.8 + .2 * Math.sin((t - tPack) * 34)), footR = .3 * tug, kickR = 1.25 * tug;
      const dome = .06 * (1 - (U0 * U0 + V0 * V0) / 8.41), sink = .27 * seg(t, tGel, tGel + .1, out) * (1 - .6 * tug) * (1 - .5 * seg(t, tFree, tFree + .1)) * (1 - seg(t, tZ - .03, tZ + .08, back));
      const onG = .16 * seg(t, tZ - .02, tZ + .1, back), h = dome - .35 * dent - sink + onG + .31 * ride;
      core.localToWorld(v.set(U0 + roll, V0, h)); let x = v.x, y = v.y, z = v.z;
      const k0 = clamp((t - from) / (tMid - from)); if (k0 < 1) { x = lerp(0, x, k0); y = lerp(2.6, y, k0 * k0); z = lerp(1.5, z, k0); }
      const hop = (t0, t1, H) => { const k = clamp((t - t0) / (t1 - t0)); return 4 * H * k * (1 - k); };
      y += hop(tAlk - .04, tAlk + .16, .28) + hop(tAlk + .2, tAlk + .4, .2) + hop(tUp, tGel, 1.6) + hop(tZ - .02, tZ + .2, .3);
      const k1 = clamp((t - tOut) / (to - tOut)); if (k1 > 0) { const e = 1 - (1 - k1) ** 2; x = lerp(x, 0, sine(k1)); y = lerp(y, 2.6, e); z = lerp(z, 1.5, k1); }

      const bal = ride * Math.sin((t - tG - .1) * 13 + .5) * (1 - k1);
      const turn = keys(t, [[tMid + .08, 0], [tMid + .17, -.5, back], [tMid + .26, -.5], [tMid + .38, .5, back], [tAlk - .06, .4], [tAlk + .46, -2 * Math.PI, sine], [tBat + .02, -2 * Math.PI], [tBat + .12, -2 * Math.PI - .5, back], [tBat + .3, -2 * Math.PI - .4], [tBat + .42, -2 * Math.PI + .3, back], [tUp - .12, -2 * Math.PI]]);
      const armL = keys(t, [[from, .8], [tMid, .92], [tMid + .1, .15, out], [tAlk - .05, .2], [tAlk + .08, .55, back], [tBat, .5], [tBat + .1, .8, back], [tBat + .34, .2], [tUp - .05, .02], [tUp + .07, .9, out], [tGel, .95], [tGel + .1, .45, out], [tPack - .1, .4], [tPack + .15, .7], [tFree, .75], [tFree + .1, .2, out], [tZ, .2], [tZ + .1, .8, out], [tG + .05, .5], [tOut - .06, .45], [tOut + .1, .9, out], [to, .8]]);
      const armR = keys(t, [[from, .8], [tMid, .92], [tMid + .1, .15, out], [tAlk - .05, .2], [tAlk + .08, .55, back], [tBat, .5], [tBat + .1, .8, back], [tBat + .34, .2], [tUp - .05, .02], [tUp + .07, .9, out], [tGel, .95], [tGel + .1, .4, out], [tPack - .1, .4], [tPack + .15, .2], [tFree, .15], [tFree + .1, .7, out], [tZ, .3], [tZ + .1, .8, out], [tG + .05, .5], [tOut - .06, .45], [tOut + .1, .9, out], [to, .8]]);
      const crouch = pulse(t, tUp - .17, tUp - .05, tUp - .03, tUp + .02) + .8 * pulse(t, tOut - .1, tOut - .02, tOut, tOut + .05), fly = pulse(t, tUp, tUp + .05, tUp + .1, tGel - .02) + pulse(t, tOut, tOut + .07, tOut + .12, to - .03);
      const squash = sq(t, tMid, .32) * (t < tAlk ? 1 : 0) + .30 * crouch - .13 * fly + sq(t, tGel, .34, 7, 15) * (t < tZ ? 1 : 0) + .05 * Math.sin((t - tPack) * 34) * pull - .10 * pull + sq(t, tZ + .2, .18) * (t < tOut ? 1 : 0) + sq(t, tG + .02, .16) * (t < tOut ? 1 : 0);
      const lean = .42 * tug - .12 * wobble(t, tFree, 3.5, 7) + .22 * bal + .05 * edge * Math.sin((t - tMid) * 9) * (1 - pull) * (t < tUp - .1 || t > tFree ? 1 : 0);
      const sway = edge * (.6 * wobble(t, tMid, 4, 5) + .5 * wobble(t, tAlk + .4, 4, 5) + .5 * wobble(t, tBat + .1, 4, 5) + .9 * wobble(t, tGel, 3, 4) + .8 * wobble(t, tFree, 5, 6) + .7 * wobble(t, tZ, 5, 6) + .7 * wobble(t, tG, 5, 5) - .3 * bal);
      const eyes = t < tMid + .04 ? 'wide' : t > tBat + .02 && t < tBat + .36 ? 'wide' : t > tUp - .18 && t < tGel ? 'happy' : t >= tGel && t < tGel + .2 ? 'wide' : t >= tGel + .2 && t < tFree + .02 ? 'effort' : t > tZ - .02 && t < tG + .12 ? 'wide' : t >= tG + .12 && t < tOut ? 'happy' : t >= tOut ? 'wide' : 'open';
      rig.pose({ x, y, z, s: .7, rot: -.25 * roll, turn: t > tUp ? 0 : turn, lean, squash, armL, armR, eyes, sway, walk: ride > .5 && t < tOut ? (t - tG) * 7 : null }, { footR, kickR });

      goo.visible = tug > .12 && t < tFree + .03; if (goo.visible) { pip.updateWorldMatrix(true, true); rig.legs[1].localToWorld(a.set(0, -.36, 0)); core.localToWorld(b.set(U0 + .52, V0 - .28, dome - .35 * dent - .05)); a.sub(b); const len = a.length(), thin = 1 - .5 * seg(t, tPack + .05, tFree + .03); q.setFromUnitVectors(UP, a.normalize()); goo.position.copy(b); goo.quaternion.copy(q); goo.scale.set(thin, len, thin); }
    },
    // push in for the sticky moment, pull back to reveal that the whole floor is grains
    camera(t, cam) { const k = push(t); cam.zoom = 1 + .45 * k; cam.tx = .7 * k; cam.ty = -1.18 * k; },
    hud(g, t) { g.globalAlpha = seg(t, from + .2, from + .45) * (1 - seg(t, tOut, tOut + .15)); g.font = '500 40px Sans'; g.fillStyle = '#B8B8B8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Not to scale', 540, 1512); },
  };
}

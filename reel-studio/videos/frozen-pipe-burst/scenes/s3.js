/** s3: at the other end the faucet is shut, so the water between ice and faucet is trapped. P5 tests the lever, P3 goes swimming and is locked in.
 *  Also exports what s4 and s5 use: dive (P3 in and out of the bore), pin (tag that keeps its place on screen), alive, drops. */
import { setup, over, CUT_PLUG, CUT_TRAPPED, ROW, SWIM, LEVER, add, mix, lag, edge, idle, blink, hop, focus, tag, illus } from './s1.js';
const PI = Math.PI;
/** P3 between ROW (k 0) and SWIM (k 1): up, out in front of the pipe, in through the window. Never through copper */
export const dive = (S, k, from = ROW[2], to = SWIM) => { const q = S.clamp(k), o = mix(from, to, q), air = 4 * q * (1 - q);
  o.y = S.lerp(from.y, to.y, q * q * q) + .42 * Math.sin(PI * Math.min(1, q / .8)) * (q < .8); o.z = S.lerp(from.z, to.z, q) + 1.25 * Math.sin(PI * q) ** .8; o.armL += .4 * air; o.armR += .4 * air; o.squash -= .1 * air; return o; };
/** keeps a tag at its usual place and size on screen while the camera is closer. Call it in camera(), after the zoom is set */
export const pin = (m, cam, x = -2.2, y = -5.6, z = 3.1) => { const k = 1 / cam.zoom; m.position.set(cam.tx + x * k, cam.ty + y * k, z * k); m.scale.multiplyScalar(k); };
/** breathing and blinking on top of a pose, all 0 at the scene edges */
export const alive = (S, t, i, p, k = 1) => { const o = add(p, idle(t, i, S.from, S.to, k)); if (o.eyes === 'open' && blink(t, i, S.from, S.to)) o.eyes = 'shut'; return o; };
/** n water drops thrown from a point at t0: splash(t, t0, [x,y,z]) */
export function drops(S, n = 12, seed = 7) {
  const { THREE, kit, root, rng } = S, r = rng(seed), m = kit.mat.plastic('#8CC4F5', { roughness: .08, emissive: '#3F8FE0', emissiveIntensity: .3 }), I = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 10), m, n), M = new THREE.Matrix4(); I.frustumCulled = false; I.visible = false; root.add(I);
  const d = [...Array(n)].map((_, i) => ({ a: (i + r()) / n * 2 * PI, v: 1 + r() * 1.5, u: 2.4 + r() * 2.6, s: .035 + r() * .05 }));
  return (t, t0, [x, y, z]) => { const a = t - t0; I.visible = a > 0 && a < .45; if (!I.visible) return; d.forEach((q, i) => { const s = q.s * (1 - S.seg(a, .25, .45)); M.makeScale(s, s * 1.25, s).setPosition(x + Math.cos(q.a) * q.v * a, y + q.u * a - 11 * a * a, z + .35 + Math.abs(Math.sin(q.a)) * q.v * a); I.setMatrixAt(i, M); }); I.instanceMatrix.needsUpdate = true; };
}

export default async function (S) {
  const { THREE, root, cue, from, to, seg, pulse, keys, ease, lerp, wobble } = S, st = await setup(S), splash = drops(S);
  const end = cue('l5', 'end,'), heave = cue('l5', "faucet's"), shut = cue('l5', 'closed.'), L6 = cue('l6'), water = cue('l6', 'water'), btw = cue('l6', 'between'), trap = cue('l6', 'trapped.');
  const tClosed = tag(S, 'Closed', 2.5, -3.55), note = illus(S), a5 = from + .1, b5 = a5 + .32, a3 = water - .02, b3 = btw + .06;
  // light that runs through the locked-in water, from the ice to the faucet
  const U = { uX: { value: -3 }, uK: { value: 0 }, uAll: { value: 0 } }, glow = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.56), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: 'varying vec2 p;void main(){p=position.xy+vec2(.72,0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform float uX,uK,uAll;void main(){float d=p.x-uX,b=exp(-d*d/(d>0.?.03:.55)),e=smoothstep(.78,.6,abs(p.y))*smoothstep(-1.78,-1.66,p.x);gl_FragColor=vec4(vec3(.30,.62,1.)*(b*uK+uAll)*e,1.);}' })); glow.position.set(.72, -1.9, .36); glow.renderOrder = 3; root.add(glow);
  const stand = { ...LEVER, squash: 0, lean: -.08, eyes: 'open', armR: .2 };
  return {
    update(t) {
      const lean = pulse(t, shut - .06, shut + .03, shut + .16, shut + .24) + .5 * wobble(t, shut + .2, 7, 10), fl = pulse(t, trap - .03, trap + .04, trap + .2, trap + .42), red = Math.max(fl, pulse(t, shut - .03, shut + .04, shut + .22, L6 + .1));
      const o = over(t < trap ? CUT_PLUG : CUT_TRAPPED, { fill: { flash: fl }, faucet: { cut: seg(t, end - .1, end + .14), bead: .8 * seg(t, end, heave + .1, ease.sine) * (1 - seg(t, shut, shut + .22)), lean, flash: red }, gauge: { needle: keys(t, [[trap - .02, .1], [trap + .14, .17, ease.out], [trap + .3, .15, ease.sine]]) } });
      U.uX.value = lerp(-1.9, 3.5, seg(t, water - .03, btw + .2, ease.sine)); U.uK.value = .75 * pulse(t, water - .05, water + .05, btw + .1, btw + .25); U.uAll.value = .12 * pulse(t, water, btw, trap + .1, to - .05) + .3 * fl; glow.visible = U.uK.value + U.uAll.value > .002;
      const inn = edge(t, from, to), pips = ROW.map((p, i) => {
        if (i === 4) { // hurries to the faucet, tests the lever, comes back
          const push = pulse(t, heave - .05, heave + .12, L6 - .16, L6 - .06, ease.sine), back = L6 + .0;
          let q = t < back - .09 ? hop(t, a5, b5, ROW[4], stand, .35) : hop(t, back, back + .34, stand, ROW[4], .4);
          if (push > 0) q = mix(q, { ...LEVER, lean: -.25, squash: .2 + .1 * lean, y: LEVER.y - .0 }, push); q = add(q, { y: .1 * pulse(t, heave - .08, heave, heave + .02, heave + .1), rot: .02 * push * Math.sin(t * 60) * (1 - seg(t, shut + .1, shut + .25)) });
          const ang = -4 * lean * PI / 180, hand = seg(t, b5 + .02, b5 + .14) * (1 - seg(t, L6 - .16, L6 - .04)), k = [3.75 + .895 * Math.cos(ang), -1.07 + .895 * Math.sin(ang), .16];
          q.eyes = push > .5 ? (t > shut + .2 ? 'wide' : 'effort') : q.eyes === 'effort' ? 'open' : q.eyes; const look = pulse(t, trap + .02, trap + .14, to - .25, to - .05); q = add(q, { turn: -.55 * look }); if (look > .5) q.eyes = 'wide';
          return { ...alive(S, t, i, q, 1 - hand), R: { p: k, k: hand, world: true }, L: { p: [k[0] - .2, k[1] + .02, k[2] + .1], k: hand * push, world: true } };
        }
        const d = lag([4, 3, 2, 1], i, .07), far = pulse(t, from + .08 + d, from + .26 + d, L6 - .05 + d, L6 + .12 + d);
        if (i === 2) { // swims, then finds both ways shut
          const k = seg(t, a3, b3, ease.linear), swim = seg(t, b3 - .03, b3 + .1), look = keys(t, [[trap + .02, 0], [trap + .14, -.95], [trap + .27, -.95], [trap + .4, .95], [trap + .48, .95], [to - .01, 0]]);
          let q = k > 0 ? dive(S, k) : add(p, { turn: .7 * far, squash: .16 * pulse(t, a3 - .1, a3 - .02, a3, a3 + .02) });
          q = add(q, { y: inn * swim * .05 * Math.sin((t - b3) * 9) - .13 * wobble(t, b3, 2.6, 7), rot: inn * swim * .09 * Math.sin((t - b3) * 6), turn: look, armL: inn * swim * .1 * Math.sin(t * 13), armR: -inn * swim * .1 * Math.sin(t * 13), sway: .4 * wobble(t, b3, 4, 6) });
          q.eyes = k > 0 && t < trap ? 'happy' : t >= trap && t < to - .03 ? 'wide' : 'open'; return k > 0 ? q : alive(S, t, i, q, 1 - seg(t, a3 - .14, a3));
        }
        const see = pulse(t, water + .02 + d, water + .2 + d, to - .28, to - .04), jump = pulse(t, trap + d, trap + .07 + d, trap + .08 + d, trap + .18 + d), q = add(p, { turn: .7 * far + (i === 3 ? -.45 : .6) * see, pitch: .28 * see, y: .16 * jump, armL: .16 * see + .3 * jump, armR: .16 * see + .3 * jump, squash: -.08 * jump });
        if (see > .5) q.eyes = t > trap ? 'wide' : 'happy'; return alive(S, t, i, q);
      });
      st.draw(t, { ...o, pips, ring: { k: seg(t, a3, a3 + .14, ease.back) } });
      splash(t, b3 - .03, [-.6, -2.0, .5]); tClosed.show(t, shut - .02, L6 + .06); note.show(t, from, to);
    },
    camera(t, cam) { const k = seg(t, from, from + .45) * (1 - seg(t, L6 - .02, L6 + .4)); focus(cam, 1 + .38 * k, 2.6, -2.1); cam.tx += 1 * k; cam.ty -= .38 * k; cam.y = .03 * wobble(t, shut, 9, 12); pin(note, cam); },
  };
}

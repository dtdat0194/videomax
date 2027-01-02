/** Kitchen set: worktop, pulled-out ledge, socket (static, already in place) + tape, two crest flags, leak gauge. Origin: world 0,0,0.
 *  kitchen.tape, kitchen.flags, kitchen.gauge are groups: move, turn and scale them freely, set() never touches their transform.
 *  GAUGE: needle is a share of the LIMIT: 0 = rest, 1 = on the red mark (drawn at 75% of the arc), 1.33 = end of the arc.
 *  Typical leak = LEAK = .03 (tests: 1-3% of the limit). Never show more; use `quiver` with `t` to make it visible. */
export const LEAK = .03;
export default function ({ THREE, kit, P, clamp, ease, lerp, rng }) {
  const g = new THREE.Group(), { mat, mesh, rbox, tex, blob } = kit, flat = { cast: false, receive: false }, HALF = Math.PI / 2;
  const put = (o, x, y, z, to = g) => { o.position.set(x, y, z); to.add(o); return o; };

  // wood: long grain along x. uv follows world x and (y+z), so front faces and tops both get grain
  const grain = (base, dark, light, seed) => { const t = tex(2048, 1024, (c, w, h) => { const r = rng(seed); c.fillStyle = base; c.fillRect(0, 0, w, h);
      for (let i = 0; i < 420; i++) { const y = r() * h, a = 3 + r() * 9, p = r() * 6.28; c.strokeStyle = r() < .68 ? dark : light; c.globalAlpha = .06 + r() * .2; c.lineWidth = .8 + r() * 3.5; c.beginPath(); for (let x = 0; x <= w; x += 64) c.lineTo(x, y + a * Math.sin(x / w * 6.283 * (1 + (i % 2)) + p)); c.stroke(); }
      for (const [x, y] of [[.27, .3], [.71, .62]]) for (let k = 7; k > 0; k--) { c.globalAlpha = .16; c.strokeStyle = dark; c.lineWidth = 3; c.beginPath(); c.ellipse(x * w, y * h, k * 11, k * 4.5, .05, 0, 6.283); c.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const wood = (o, off = 0) => { const p = o.geometry.attributes.position, uv = o.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 11.2 + .5 + off, (p.getY(i) + p.getZ(i)) / 5.5 + off); return o; };
  const topM = mat.soft('#ffffff', { map: grain('#5B3A26', '#2C190E', '#8A5D3D', 3), roughness: .8, clearcoat: 0, envMapIntensity: .35 }), ledM = mat.soft('#ffffff', { map: grain('#80553A', '#4A2C19', '#B07F58', 8), roughness: .8, clearcoat: 0, envMapIntensity: .35 });
  put(wood(mesh(rbox(11.2, .66, 10.5, .1), topM)), 0, -4.73, -3.75);
  put(mesh(new THREE.BoxGeometry(10.9, .2, 2), mat.matte('#1A100A')), 0, -5.14, .3);                       // shadow gap the board slides out of
  put(wood(mesh(rbox(11.2, .5, 2.9, .1), ledM), .37), 0, -5.45, 2.15);
  const lip = mesh(new THREE.CapsuleGeometry(.028, 11, 4, 10), mat.soft('#C99B70'), flat); lip.rotation.z = HALF; put(lip, 0, -5.232, 3.572);   // light worn edge
  const shade = put(blob(12.6, 9), 0, -4.392, -4.2); shade.rotation.x = -HALF; shade.renderOrder = 1;

  // socket: the cord comes in from above at (4.55,-4.1,.6)
  const soc = put(new THREE.Group(), 4.55, -4.4, .6); put(mesh(rbox(.5, .3, .5, .07), mat.soft('#E9E4DA')), 0, .15, 0, soc);
  const well = mesh(new THREE.TorusGeometry(.15, .022, 10, 32), mat.soft('#CFC8BB')); well.rotation.x = HALF; put(well, 0, .3, 0, soc);
  const pit = mesh(new THREE.CircleGeometry(.14, 28), mat.matte('#3A3733'), flat); pit.rotation.x = -HALF; put(pit, 0, .303, 0, soc);
  const led = mesh(new THREE.SphereGeometry(.03, 12, 8), mat.glow(P.accent, 1.2), flat); put(led, .15, .2, .25, soc);

  // tape: the blade slides out of the case. Front face is a texture window, so nothing needs clipping
  const tape = new THREE.Group(), tk = new THREE.Group(), L = 2.4, BH = .18; g.add(tape); tape.add(tk);
  const bladeT = tex(2400, 180, (c, w, h) => { const G = c.createLinearGradient(0, 0, 0, h); G.addColorStop(0, '#DADDE1'); G.addColorStop(.25, '#FBFBF9'); G.addColorStop(.8, '#F1F2F2'); G.addColorStop(1, '#C4C8CE'); c.fillStyle = G; c.fillRect(0, 0, w, h); c.fillStyle = '#23262D'; for (let i = 1; i < 12; i++) c.fillRect(i * 200 - 6, 0, 12, i % 5 ? 62 : 84); c.fillRect(w - 12, 0, 12, 84); });
  const blade = new THREE.Group(); tk.add(blade); const bb = new THREE.BoxGeometry(L, BH, .018); bb.translate(L / 2, 0, -.011); blade.add(mesh(bb, mat.brushed('#D5D9DE')));
  const bf = new THREE.PlaneGeometry(L, BH); bf.translate(L / 2, 0, 0); blade.add(mesh(bf, mat.soft('#ffffff', { map: bladeT, roughness: .4 })));
  put(mesh(new THREE.PlaneGeometry(.1, BH), mat.soft('#F1F2F2', { roughness: .4 }), flat), -.05, 0, 0, tk);   // stub: keeps the first hole clear of the case
  const hook = put(mesh(rbox(.035, .25, .1, .012), mat.metal('steel')), L + .012, -.03, .02, tk), rivet = mesh(new THREE.SphereGeometry(.014, 10, 8), mat.metal('#8E959F')); put(rivet, -.05, .055, .0, hook);
  const body = put(new THREE.Group(), -.22, .03, 0, tk); body.add(mesh(rbox(.34, .36, .2, .09), mat.plastic(P.accent)));
  const cap = mesh(new THREE.CylinderGeometry(.105, .105, .02, 32), mat.soft('#2A2C31')); cap.rotation.x = HALF; put(cap, 0, .01, .105, body); const cap2 = mesh(new THREE.CylinderGeometry(.045, .045, .02, 24), mat.soft(P.accent)); cap2.rotation.x = HALF; put(cap2, 0, .01, .118, body);
  put(mesh(rbox(.05, .2, .15, .015), mat.soft('#2A2C31')), .155, -.03, 0, body);
  const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(.01, 20), new THREE.MeshBasicMaterial({ color: '#14295C' }), 120), m4 = new THREE.Matrix4(); dots.frustumCulled = false; tk.add(dots);

  // flags: origin of each = foot of the pole, 0.45 tall
  const flags = new THREE.Group(); g.add(flags);
  const fl = [0, 1].map(() => { const f = new THREE.Group(); flags.add(f); const pole = mesh(new THREE.CylinderGeometry(.018, .018, .43, 12), mat.metal('steel')); put(pole, 0, .215, 0, f); put(mesh(new THREE.SphereGeometry(.032, 14, 10), mat.soft(P.white)), 0, .43, 0, f); put(mesh(new THREE.SphereGeometry(.045, 14, 8, 0, 6.283, 0, HALF), mat.soft(P.white)), 0, 0, 0, f);
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(.34, -.11); s.lineTo(0, -.22); const c = new THREE.ExtrudeGeometry(s, { depth: .018, bevelEnabled: true, bevelThickness: .006, bevelSize: .006, bevelSegments: 2 }); put(mesh(c, mat.soft(P.red, { emissive: new THREE.Color(P.red), emissiveIntensity: .25 })), .012, .41, -.009, f); return f; });

  // gauge: origin = middle of its foot. Stands up from lying on its face
  const gauge = put(new THREE.Group(), 3.2, -4.4, 0), gk = new THREE.Group(), W = 2.3, CY = 1.05, SPAN = Math.PI * 4 / 3, A0 = Math.PI * 7 / 6, MARK = .75; gauge.add(gk);   // arc 240 deg, runs clockwise from lower left
  const arch = d => { const s = new THREE.Shape(), r = W / 2 - d, q = .2; s.absarc(0, CY, r, 0, Math.PI); s.lineTo(-r, d + q); s.absarc(-r + q, d + q, q, Math.PI, 1.5 * Math.PI); s.absarc(r - q, d + q, q, 1.5 * Math.PI, 2 * Math.PI); s.lineTo(r, CY); return s; };
  const slab = (d, depth, b, m, z) => put(mesh(new THREE.ExtrudeGeometry(arch(d), { depth: depth - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 40 }), m), 0, 0, z + b, gk);
  slab(0, .3, .05, mat.soft('#3E434D', { roughness: .45 }), -.15); slab(.1, .05, .01, mat.soft('#FBF9F4', { roughness: .6 }), .115);
  const pol = (k, r) => [Math.cos(A0 - k * SPAN) * r, CY + Math.sin(A0 - k * SPAN) * r], F = .17;
  const bar = (k, r0, r1, w, m, z = F) => { const o = mesh(new THREE.PlaneGeometry(r1 - r0, w), m, flat), [x, y] = pol(k, (r0 + r1) / 2); o.rotation.z = A0 - k * SPAN; return put(o, x, y, z, gk); };
  const ink = new THREE.MeshBasicMaterial({ color: '#4A4E57' }), ring = (k0, k1, r0, r1, m, z) => put(mesh(new THREE.RingGeometry(r0, r1, 90, 1, A0 - k1 * SPAN, (k1 - k0) * SPAN), m, flat), 0, CY, z, gk);
  ring(0, MARK, .84, .875, new THREE.MeshBasicMaterial({ color: '#A9ADB5' }), F); ring(MARK, 1, .78, .9, new THREE.MeshBasicMaterial({ color: '#F0B5AE' }), F);
  for (let i = 0; i < 6; i++) bar(i * MARK / 6, i ? .76 : .6, .9, i ? .026 : .045, ink, F + .002);
  const redM = mat.glow(P.red, 1), mark = put(mesh(rbox(.46, .12, .06, .04), redM, flat), ...pol(MARK, .8), F + .03, gk); mark.rotation.z = A0 - MARK * SPAN;
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: tex(128, 128, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,90,79,.95)'); r.addColorStop(1, 'rgba(255,90,79,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }), transparent: true, depthWrite: false })); put(gl, ...pol(MARK, .8), F + .004, gk);
  const SW = 40, wg = new THREE.BufferGeometry(), wp = new Float32Array((SW + 1) * 6), idx = []; for (let i = 0; i < SW; i++) idx.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); wg.setAttribute('position', new THREE.BufferAttribute(wp, 3)); wg.setIndex(idx);
  const wedge = new THREE.Mesh(wg, new THREE.MeshBasicMaterial({ color: '#4F8FE6', side: THREE.DoubleSide })); wedge.frustumCulled = false; put(wedge, 0, CY, F + .006, gk);   // blue slice between rest and needle: same angle as the needle, just easier to see
  const needle = put(new THREE.Group(), 0, CY, F + .05, gk), ns = new THREE.Shape(); ns.moveTo(-.2, -.05); ns.lineTo(.5, -.035); ns.lineTo(.84, 0); ns.lineTo(.5, .035); ns.lineTo(-.2, .05); needle.add(mesh(new THREE.ExtrudeGeometry(ns, { depth: .02, bevelEnabled: false }), mat.soft('#1B1D22')));
  const hub = mesh(new THREE.CylinderGeometry(.12, .14, .08, 32), mat.metal('steel')); hub.rotation.x = HALF; put(hub, 0, CY, F + .07, gk);
  for (const x of [-.7, .7]) put(mesh(rbox(.36, .1, .5, .04), mat.soft('#2A2C31')), x, .05, 0, gk);

  /** flagA/B {x,y,z,k}: k and gauge.rise linear 0..1, overshoot inside. gauge.quiver 0..1 with t (s): the needle trembles between 1/3 and all of `needle`, never above it. shadow: 0..1; shadowX follows the oven */
  g.set = ({ tape: T = {}, flagA = {}, flagB = {}, gauge: G = {}, shadow = 1, shadowX = 0 } = {}) => {
    const { pull = 1, dots: n = 0, show = 0 } = T, out = Math.max(.001, clamp(pull)), slide = (1 - out) * L; tk.visible = show > .001; tk.scale.setScalar(Math.max(.001, clamp(show)));
    blade.scale.x = out; bladeT.repeat.x = out; bladeT.offset.x = 1 - out; hook.position.x = out * L + .012;
    const N = Math.round(clamp(n, 0, 120)); let c = 0; for (let i = 0; i < N; i++) { const x = .01 + i * .02 - slide; if (x >= 0) dots.setMatrixAt(c++, m4.makeTranslation(x, -.035, .003)); } dots.count = c; dots.visible = c > 0; dots.instanceMatrix.needsUpdate = true;
    [flagA, flagB].forEach(({ x = 0, y = 0, z = 0, k = 0 }, i) => { const f = fl[i], s = Math.max(.001, ease.back(clamp(k))); f.visible = k > .001; f.position.set(x, y, z); f.scale.set(.5 + .5 * s, s, .5 + .5 * s); });
    const { rise = 0, needle: v = 0, mark: mk = 0, quiver = 0, t = 0 } = G, r = ease.back(clamp(rise)); gk.visible = rise > .001; gk.rotation.x = (1 - r) * HALF; gk.scale.setScalar(lerp(.4, 1, clamp(r)));
    const q = clamp(quiver) * (.5 + .3 * Math.sin(t * 31) + .2 * Math.sin(t * 47 + 1)) * 2 / 3, lim = clamp(v, 0, 1 / MARK) * (1 - q), a = lim * MARK * SPAN; needle.rotation.z = A0 - a;
    for (let i = 0; i <= SW; i++) { const h = A0 - a * i / SW, C = Math.cos(h), D = Math.sin(h); wp.set([C * .3, D * .3, 0, C * .84, D * .84, 0], i * 6); } wg.attributes.position.needsUpdate = true; wedge.visible = a > 1e-4;
    redM.color.set(P.red).multiplyScalar(1 + .9 * clamp(mk)); gl.material.opacity = clamp(mk); mark.scale.setScalar(1 + .18 * clamp(mk));
    shade.position.x = shadowX; shade.material.opacity = .9 * clamp(shadow); shade.visible = shadow > .001;
  };
  Object.assign(g, { tape, flags, gauge }); g.set(); return g;
}

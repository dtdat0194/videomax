/** Old kitchen faucet on the right end of the pipe. Built in place: origin = world 0,0,0 (or LINE). Pipe end x 3.3, axis y -1.9. x 3.2..4.8, y -4.5..-0.4.
 *  Inside (seen with cut): water comes from the left, a red rubber disc is pressed DOWN on a white seat; the way out is below the seat.
 *  Controls are remembered: a control you leave out keeps its last value. */
export default function ({ THREE, kit, P, clamp, lerp, ease }) {
  const g = new THREE.Group(), { mat, mesh, rbox, tex } = kit, flat = { cast: false, receive: false }, HALF = Math.PI / 2, RAD = Math.PI / 180, AX = -1.9, W = '#3F8FE0';
  const put = (o, x, y, z, to = g) => { o.position.set(x, y, z); to.add(o); return o; };
  const V2 = a => a.map(([r, y]) => new THREE.Vector2(r, y)), lathe = (a, m, n = 48) => mesh(new THREE.LatheGeometry(V2(a), n), m);
  const scratch = tex(512, 512, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const y = (i * 61.8) % h; c.globalAlpha = .05 + .1 * ((i * .618) % 1); c.fillStyle = i % 3 ? '#6f675c' : '#fff'; c.fillRect((i * 97) % w - 120, y, 200 + (i * 53) % 300, 1 + i % 2); } });
  const nickel = mat.brushed('#C4BCAE', { map: scratch, roughness: .36 }), worn = mat.brushed('#A39A8B', { roughness: .5 }), inner = mat.matte('#2E2C2A', { side: THREE.DoubleSide }), edgeM = mat.soft('#F3EBDB', { roughness: .4 });

  // everything turned around the pipe axis: lathe y -> world x
  const turned = (pts, m) => { const o = lathe(pts, m, 64); o.rotation.z = -HALF; return put(o, 0, AX, 0); };
  turned([[.5, 3.2], [1.0, 3.2], [1.07, 3.205], [1.1, 3.235], [1.1, 3.265], [1.075, 3.28], [1.1, 3.295], [1.1, 3.325], [1.07, 3.35], [.66, 3.36], [.6, 3.38], [.5, 3.38]], nickel);
  turned([[.5, 4.02], [.57, 4.02], [.585, 4.04], [.585, 4.08], [.56, 4.105], [.46, 4.115], [.43, 4.15], [.2, 4.185], [0, 4.19]], nickel);

  // body shell: a thick ring, split in a fixed back and a front panel that slides away to the right
  const X0 = 3.36, X1 = 4.03, LEN = X1 - X0, UP = 66, DN = 60;
  const shell = (a, b) => { const s = new THREE.Shape(); s.absarc(0, 0, .535, a * RAD, b * RAD, false); s.absarc(0, 0, .46, b * RAD, a * RAD, true); s.closePath();
    const e = new THREE.ExtrudeGeometry(s, { depth: LEN - .03, bevelEnabled: true, bevelThickness: .015, bevelSize: .015, bevelOffset: 0, bevelSegments: 2, curveSegments: 36 }); e.translate(0, 0, .015 - LEN); e.rotateY(HALF); return e; };   // shape x = -world z, so the front is at 180 deg
  put(mesh(shell(180 + DN - 360, 180 - UP), nickel), X1, AX, 0);
  const panel = put(mesh(shell(180 - UP, 180 + DN), nickel), X1, AX, 0);
  const cutaway = new THREE.Group(); g.add(cutaway);
  for (const a of [UP, -DN]) { const s = put(mesh(rbox(LEN, .085, .03, .012, 2), edgeM, flat), (X0 + X1) / 2, AX + Math.sin(a * RAD) * .5, Math.cos(a * RAD) * .5, cutaway); s.rotation.x = HALF - a * RAD + (a > 0 ? -HALF : HALF); }
  const rimArc = new THREE.TorusGeometry(.545, .022, 8, 40, (UP + DN) * RAD); rimArc.rotateZ(-DN * RAD); rimArc.rotateY(-HALF);
  const runner = put(mesh(rimArc, mat.glow('#FFF1D2', 1.5), flat), X0, AX, 0);

  // inside
  const back = mesh(new THREE.CylinderGeometry(.435, .435, LEN, 40, 1, true, HALF, Math.PI), inner, { cast: false }); back.geometry.rotateZ(HALF); put(back, (X0 + X1) / 2, AX, 0, cutaway);
  const SX = 3.71, SY = -2.07, seatM = mat.soft('#F4F1EA', { roughness: .35 });
  for (const [a, b] of [[X0, SX - .2], [SX + .2, X1]]) put(mesh(rbox(b - a, .1, .42, .02, 2), edgeM), (a + b) / 2, SY - .05, -.1, cutaway);
  const ringG = new THREE.TorusGeometry(.215, .05, 12, 36); ringG.rotateX(HALF); put(mesh(ringG, seatM), SX, SY, 0, cutaway);
  const discM = mat.soft('#E2382F', { roughness: .55, emissive: new THREE.Color(P.red), emissiveIntensity: .12 }), plug = put(new THREE.Group(), SX, 0, 0, cutaway);
  plug.add(lathe([[0, 0], [.22, 0], [.25, .025], [.25, .115], [.225, .14], [0, .14]], discM)); put(mesh(new THREE.CylinderGeometry(.17, .2, .05, 32), worn), 0, .165, 0, plug); const stem = put(mesh(new THREE.CylinderGeometry(.05, .05, 1, 16).translate(0, -.5, 0), mat.metal('steel')), SX, -1.33, 0, cutaway);
  const wet = o => mat.gel(W, { opacity: o, roughness: .12, emissive: new THREE.Color(W), emissiveIntensity: .22 });
  const pool = (w, h, x, y, m) => { const o = put(mesh(rbox(w, h, .34, .04, 2), m, flat), x, y, -.16, cutaway); o.renderOrder = 2; return o; };
  pool(LEN + .04, .54, (X0 + X1) / 2 - .02, -1.77, wet(.72)); const below = pool(.4, .24, SX, -2.24, wet(.72));

  // bonnet, lever, knob
  put(lathe([[0, 0], [.24, 0], [.25, .03], [.22, .07], [.15, .1], [.14, .2], [0, .2]], nickel), 3.75, -1.4, .1);
  const nut = put(mesh(new THREE.CylinderGeometry(.18, .18, .09, 6), worn), 3.75, -1.33, .1); nut.rotation.y = .3;
  const lever = put(new THREE.Group(), 3.75, -1.2, .1), hub = mesh(new THREE.CylinderGeometry(.13, .13, .24, 32), nickel); hub.rotation.x = HALF; lever.add(hub);
  const pin = mesh(new THREE.CylinderGeometry(.06, .07, .05, 6), worn); pin.rotation.x = HALF; put(pin, 0, 0, .135, lever);
  const arm = lathe([[0, .05], [.085, .07], [.075, .3], [.055, .62], [.07, .72], [.1, .745], [.1, .775], [0, .79]], nickel, 24); arm.rotation.z = -HALF; arm.scale.z = 1.25; lever.add(arm);
  const knob = put(mesh(new THREE.SphereGeometry(.145, 32, 24), mat.plastic('#F1E6CC', { roughness: .3 })), .895, 0, 0, lever); knob.scale.y = .92;

  // spout: leaves the bottom of the body, comes forward and turns down. Mouth = (4.05,-3.1,.9)
  const M = [4.05, -3.1, .9], path = new THREE.CatmullRomCurve3([[3.72, -2.3, 0], [3.76, -2.5, .22], [3.88, -2.66, .6], [4.01, -2.74, .84], [4.05, -2.9, .9], [4.05, -3.02, .9]].map(a => new THREE.Vector3(...a)));
  g.add(mesh(new THREE.TubeGeometry(path, 48, .165, 24), nickel));
  put(lathe([[.15, 0], [.18, 0], [.2, .02], [.2, .13], [.18, .16], [.16, .17]], nickel, 36), ...M); const hole = mesh(new THREE.CircleGeometry(.16, 32), mat.matte('#1C1E22'), flat); hole.rotation.x = HALF; put(hole, M[0], M[1] + .01, M[2]);

  // water outside: one tube whose rings are moved, a hanging drop, landing rings
  const LAND = -4.5, N = 40, R = 16, sg = new THREE.CylinderGeometry(1, 1, 1, R, N, true), base = sg.attributes.position.array.slice(), sm = mat.gel('#6FB2F2', { opacity: .88, roughness: .08, emissive: new THREE.Color(W), emissiveIntensity: .35 }), stream = mesh(sg, sm, { receive: false }); stream.frustumCulled = false; stream.renderOrder = 3; put(stream, M[0], 0, M[2]);
  const shine = put(new THREE.Mesh(new THREE.CylinderGeometry(1, .7, 1, 6), new THREE.MeshBasicMaterial({ color: '#EAF6FF', transparent: true, opacity: .8 })), 0, 0, 0); shine.renderOrder = 4;
  const rings = [0, 1, 2].map(() => { const r = new THREE.TorusGeometry(1, .07, 6, 40); r.rotateX(HALF); const o = new THREE.Mesh(r, new THREE.MeshBasicMaterial({ color: '#5FA9F0', transparent: true, depthWrite: false })); return put(o, M[0], LAND + .02, M[2]); });
  const hops = [...Array(6)].map((_, i) => { const o = mesh(new THREE.SphereGeometry(.028, 10, 8), sm, flat); o.userData.a = i * 2.4; g.add(o); return o; });
  const bp = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI; bp.push([Math.sin(a) * (1 - .45 * (1 - Math.cos(a)) / 2 * (1 - Math.cos(a)) / 2) + .0001, Math.cos(a) * -1 + (a > 2 ? (a - 2) * .35 : 0)]); }
  const bead = put(lathe(bp, mat.plastic('#6FB2F2', { transparent: true, opacity: .92, roughness: .06, emissive: new THREE.Color(W), emissiveIntensity: .3 }), 28), ...M); const gl = put(new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), mat.glow('#fff', 1.2)), -.4, .15, .82, bead); gl.scale.z = .4;

  const s = { open: 0, cut: 0, stream: 0, bead: 0, lean: 0, flash: 0, t: 0 };
  /** open cut stream bead lean flash 0..1, t in s (stream only; the ripple repeats every 0.5 s) */
  g.set = (o = {}) => {
    Object.assign(s, o); const open = clamp(s.open), cut = clamp(s.cut), q = clamp(s.stream), b = clamp(s.bead), ph = s.t * 2 % 1;
    lever.rotation.z = (45 * open - 4 * s.lean) * RAD; plug.position.y = SY + .05 + .24 * (1 - (1 - open) ** 2.2); stem.scale.y = -1.33 - plug.position.y - .17; below.visible = open > .02;   // the disc lifts early, so a trickle already shows a clear gap
    panel.visible = cut < .999; panel.scale.x = Math.max(.001, 1 - cut); cutaway.visible = cut > .001; runner.visible = cut > .001 && cut < .999; runner.position.x = lerp(X0, X1, cut);
    discM.emissiveIntensity = .12 + .8 * clamp(s.flash);
    const on = q > .001, r0 = .133 * q; stream.visible = shine.visible = on; hops.forEach((h, i) => h.visible = on);
    if (on) { const p = sg.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const k = .5 - base[i + 1], y = lerp(M[1] + .03, LAND, k), r = r0 * (1 + .5 * Math.exp(-k * 9) - .12 * k + .35 * Math.exp((k - 1) * 30)) * (1 + .07 * k * Math.sin(6.2832 * (k * 4 - ph)) + .04 * Math.sin(6.2832 * (k * 7 - ph * 2))); p[i] = base[i] * r + .012 * k * Math.sin(6.2832 * (k * 1.5 - ph)); p[i + 1] = y; p[i + 2] = base[i + 2] * r; } sg.attributes.position.needsUpdate = true; sg.computeVertexNormals();
      shine.scale.set(r0 * .2, 1.25, r0 * .1); shine.position.set(M[0] - r0 * .4, (M[1] + LAND) / 2, M[2] + r0 * .95); }
    rings.forEach((r, i) => { const k = (ph + i) / 3; r.visible = on; r.scale.setScalar(.08 + .42 * k * Math.sqrt(q + .1)); r.material.opacity = (1 - k) * Math.min(1, q * 4); });
    hops.forEach((h, i) => { const k = (ph + i / 6) % 1, d = .05 + .24 * k; h.position.set(M[0] + Math.cos(h.userData.a) * d, LAND + .03 + 1.1 * k * (1 - k) * (.5 + q), M[2] + Math.sin(h.userData.a) * d); });
    bead.visible = b > .001; const br = .15 * Math.cbrt(b); bead.scale.set(br, br * (1 + .25 * b), br); bead.position.y = M[1] + .03 - br * .75 * (.4 + .6 * b);
  };
  g.knob = knob; g.set(); return g;
}

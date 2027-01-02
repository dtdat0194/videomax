/** Cloth sack with beans. Origin: bottom centre. slump 0: hangs from its neck, 2.6 tall, 1.3 wide (neck at y 2.08). slump 1: heap 1.1 tall, 2.0 wide.
 *  The surface is a (around, along) grid. Hanging and heaped outlines have about the same cloth length, so it folds instead of shrinking. */
export default function ({ THREE, kit, clamp, lerp }) {
  const g = new THREE.Group(), { mat, mesh, tex } = kit, N = 200, M = 132, TAU = Math.PI * 2, NECK = .8, SEAM = .62;
  const curve = a => new THREE.SplineCurve(a.map(p => new THREE.Vector2(...p)));
  const hang = curve([[0, 0], [.34, .02], [.57, .2], [.65, .58], [.6, .98], [.46, 1.38], [.28, 1.72], [.15, 1.95], [.105, 2.08], [.22, 2.3], [.4, 2.58]]);
  const heap = curve([[0, 0], [.5, 0], [.87, .03], [1, .27], [.93, .53], [.72, .72], [.44, .82], [.2, .86], [.11, .88], [.21, .99], [.29, 1.06]]);
  const A = [], B = []; for (let j = 0; j <= M; j++) { A.push(hang.getPoint(j / M)); B.push(heap.getPoint(j / M)); }
  const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };
  const crease = x => 1 - Math.sqrt(Math.abs(Math.sin(x / 2)));           // narrow valleys between round pillows
  const pos = new Float32Array((N + 1) * (M + 1) * 3), col = new Float32Array(pos.length), uv = [], ix = [];
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { uv.push(i / N, j / M); if (i < N && j < M) { const a = j * (N + 1) + i, b = a + N + 1; ix.push(a, a + 1, b, a + 1, b + 1, b); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(ix);
  // plain weave as a normal map: over-under threads, 8 x 8 per tile
  const weave = tex(128, 128, c => { const I = c.createImageData(128, 128), T = 16; for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const h = ((x / T | 0) + (y / T | 0)) % 2, a = (x % T + .5) / T * 2 - 1, b = (y % T + .5) / T * 2 - 1, nx = (h ? .75 : .3) * a, ny = (h ? .3 : .75) * b, l = Math.hypot(nx, ny, 1), o = (y * 128 + x) * 4; I.data[o] = 127.5 + 127.5 * nx / l; I.data[o + 1] = 127.5 - 127.5 * ny / l; I.data[o + 2] = 127.5 + 127.5 / l; I.data[o + 3] = 255; } c.putImageData(I, 0, 0); }, false);
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping; weave.repeat.set(16, 11);
  const cloth = mat.matte('#8A3526', { roughness: .88, vertexColors: true, normalMap: weave, normalScale: new THREE.Vector2(.55, .55), sheen: .7, sheenRoughness: .45, sheenColor: new THREE.Color('#d9775a'), side: THREE.DoubleSide, envMapIntensity: .8 });
  const sack = mesh(geo, cloth); sack.frustumCulled = false; sack.receiveShadow = false;   // the shadow map is too coarse for folds; creases are darkened per vertex instead
  g.add(sack);

  const q = new THREE.Vector3(), ax = new THREE.Vector3(.35, 0, -1).normalize(), piv = new THREE.Vector3();
  /** point of the cloth at angle u (0 = front), row v, slump s. Returns crease darkness too. */
  function at(u, v, s, out, a, b) {
    const k = sm(0, 1, clamp(s * 1.3 - .3 * v)), seam = Math.exp(-(((u - SEAM) / .05) ** 2)), up = sm(.22, .7, v), body = sm(.1, .22, v) * (1 - sm(.7, .78, v));
    let r = lerp(a.x, b.x, k), y = lerp(a.y, b.y, k), dark = 0;
    const bulge = Math.sin(Math.PI * clamp(k)) * .07 * body; r += bulge;                                        // beans push out while it falls
    const gat = crease(u * 9 + .9 * Math.sin(u * 2 + 1) + .5 * Math.sin(v * 7 + u)) * up * (v < NECK ? 1 : 1 - sm(NECK, 1, v) * .6); r -= gat * (.035 + .17 * r) * (1 - .25 * k); dark += gat * .95;
    if (v > NECK) { const f = sm(NECK, 1, v); r *= 1 + .2 * f * Math.sin(u * 5 + .6 * Math.sin(u * 2)); y += f * .05 * Math.sin(u * 3 + 1) * (1 - k); }   // ruffle
    const w1 = crease(v * 46 + 2.2 * Math.sin(u * 2 + .7) + 1.3 * Math.sin(u * 5 + 2)) * (.45 + .55 * Math.sin(u * 3 + 1.2) ** 2), w2 = crease(v * 30 - u * 3 + 1.5 * Math.sin(u * 4)) * Math.sin(u * 1.5 + .4) ** 2;
    const buck = (w1 * .06 + w2 * .075) * body * k, soft = .018 * Math.sin(u * 4 + v * 9) * Math.sin(v * 13 - u * 2) * body; r += soft - buck; y -= buck * .5 * up; dark += buck * 9;
    const puck = seam * sm(.03, .12, v) * (1 - sm(.74, .8, v)); r -= puck * .03; dark += puck * .45;
    r *= 1 + k * body * (.05 * Math.sin(u * 2 + .5) + .03 * Math.sin(u * 3)) * .6;
    out.set(Math.sin(u) * r, y, Math.cos(u) * r);
    const top = sm(.5, .82, v) * k; out.x += .2 * top; out.z += .16 * top;
    const tip = sm(.72, .86, v) * k * 1.3; if (tip) { piv.set(.2 * top, lerp(1.95, .8, k), .16 * top); out.sub(piv).applyAxisAngle(ax, tip).add(piv); }   // neck flops over
    out.y = Math.max(.004, out.y); return dark;
  }
  // thread, cord
  const S = 30, stitch = new THREE.InstancedMesh(new THREE.CapsuleGeometry(.013, .034, 4, 8), mat.matte('#F0DDBB'), S * 2); stitch.frustumCulled = false; stitch.castShadow = false; g.add(stitch);
  const rope = mat.matte('#E9D6AE', { roughness: .8 }), tie = new THREE.Group(); g.add(tie);
  for (let i = 0; i < 3; i++) { const t = mesh(new THREE.TorusGeometry(.128, .034, 10, 32), rope); t.rotation.x = Math.PI / 2 + .08 * (i - 1); t.position.y = (i - 1) * .055; tie.add(t); }
  const knot = mesh(new THREE.SphereGeometry(.07, 18, 14), rope); knot.position.set(.03, 0, .16); knot.scale.set(1.15, .9, .8); tie.add(knot);
  const V = (...a) => new THREE.Vector3(...a), tube = (pts, c) => mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, c), 36, .026, 8, c), rope);
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.copy(knot.position); e.add(tube([V(0, 0, 0), V(s * .16, .1, .06), V(s * .27, .02, .07), V(s * .17, -.07, .07)], true)); const end = tube([V(0, 0, .02), V(s * .07, -.12, .08), V(s * .1, -.3, .1)], false), tip = mesh(new THREE.SphereGeometry(.04, 12, 10), rope); tip.position.set(s * .1, -.31, .1); e.add(end, tip); tie.add(e); }

  const Y = V(0, 1, 0), p0 = V(), p1 = V(), dir = V(), nrm = V(), mid = V(), mx = new THREE.Matrix4(), qt = new THREE.Quaternion(), one = V(1, 1, 1), C = new THREE.Vector2(), D = new THREE.Vector2(), R = geo.attributes; let last = -1;
  const pt = (u, v, s, o) => at(u, v, s, o, hang.getPoint(v, C), heap.getPoint(v, D));
  g.set = ({ slump = 0 } = {}) => {
    const s = clamp(slump); if (s === last) return; last = s; let n = 0;
    for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++, n += 3) { const dk = at(i / N * TAU, j / M, s, q, A[j], B[j]), c = 1 - .62 * clamp(dk); pos[n] = q.x; pos[n + 1] = q.y; pos[n + 2] = q.z; col[n] = c; col[n + 1] = c * (.9 + .1 * c); col[n + 2] = c * (.86 + .14 * c); }
    geo.computeVertexNormals(); const no = R.normal.array;
    for (let j = 0; j <= M; j++) { const a = j * (N + 1) * 3, b = a + N * 3; for (let c = 0; c < 3; c++) no[a + c] = no[b + c] = (no[a + c] + no[b + c]) / 2; }
    R.position.needsUpdate = R.color.needsUpdate = R.normal.needsUpdate = true;
    for (let i = 0; i < S * 2; i++) { const side = i % 2 ? 1 : -1, v = .1 + .63 * ((i >> 1) + .5) / S, u = SEAM + side * .07 / Math.max(.3, lerp(hang.getPoint(v, C).x, heap.getPoint(v, D).x, s)); pt(u, v - .006, s, p0); pt(u, v + .006, s, p1); pt(u + .03, v, s, nrm); pt(u - .03, v, s, mid);
      dir.subVectors(p1, p0); nrm.sub(mid).cross(dir).normalize(); mid.addVectors(p0, p1).multiplyScalar(.5).addScaledVector(nrm, .008); stitch.setMatrixAt(i, mx.compose(mid, qt.setFromUnitVectors(Y, dir.normalize()), one)); }
    stitch.instanceMatrix.needsUpdate = true;
    p0.set(0, 0, 0); p1.set(0, 0, 0); for (let i = 0; i < 12; i++) { pt(i / 12 * TAU, NECK - .02, s, mid); p0.add(mid); pt(i / 12 * TAU, NECK + .02, s, mid); p1.add(mid); } p0.divideScalar(12); p1.divideScalar(12);
    tie.position.addVectors(p0, p1).multiplyScalar(.5); tie.quaternion.setFromUnitVectors(Y, dir.subVectors(p1, p0).normalize());
  };
  g.set(); return g;
}

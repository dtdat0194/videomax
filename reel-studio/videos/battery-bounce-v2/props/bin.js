/** Waste bin. 2.8 tall, rim 2.3 wide, base 1.8. Origin: bottom centre. Opaque wall: anything lowered in is hidden. No controls. */
export default function ({ THREE, kit }) {
  const g = new THREE.Group(), { mat, mesh, tex } = kit, rAt = y => .9 + .2 * y / 2.8, N = 288, M = 56, RIBS = 36;
  const smooth = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
  const geo = new THREE.CylinderGeometry(1, 1, 2.72, N, M, true), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) + 1.36, a = Math.atan2(p.getX(i), p.getZ(i)), on = smooth(.3, .38, y) * (1 - smooth(2.2, 2.28, y)), rib = Math.pow(.5 + .5 * Math.cos(a * RIBS), .7);
    const dent = .055 * Math.exp(-(((a - .62) / .2) ** 2) - ((y - .95) / .22) ** 2), r = rAt(y) - .055 * on * (1 - rib) - dent - .04 * (1 - smooth(0, .07, y));   // one old dent, low right
    p.setXYZ(i, Math.sin(a) * r, y, Math.cos(a) * r);
  }
  geo.computeVertexNormals(); const n = geo.attributes.normal, v = new THREE.Vector3();
  for (let j = 0; j <= M; j++) { const a = j * (N + 1), b = a + N; v.set(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  const skin = mat.soft('#B9BEC6', { roughness: .42 }), dark = mat.matte('#101114', { side: THREE.BackSide, envMapIntensity: .25 }); g.add(mesh(geo, skin));
  const inner = mesh(new THREE.CylinderGeometry(1.04, .84, 2.7, 72, 1, true), dark, { cast: false }); inner.position.y = 1.38; g.add(inner);
  const floor = mesh(new THREE.CircleGeometry(.86, 60), mat.matte('#101114', { side: THREE.DoubleSide })); floor.rotation.x = -Math.PI / 2; floor.position.y = .05; g.add(floor);
  const ring = (R, r, y, m) => { const t = mesh(new THREE.TorusGeometry(R, r, 16, 96), m); t.rotation.x = Math.PI / 2; t.position.y = y; g.add(t); };
  ring(1.075, .075, 2.725, mat.plastic('#D3D7DD')); ring(.875, .03, .03, skin);
  return g.set = () => {}, g;
}

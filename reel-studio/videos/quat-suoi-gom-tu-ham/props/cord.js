import { dimmer, keep } from './room.js';
/** Power cord with the current in it, and a clip-on picture gauge (no figures). Origin = room origin, place at (0,-4.2,0). It never turns with the heater.
 *  The heater end is (-.9,.25,-1.6) plus a short boot that reaches into the case at rotation.y .5 and 1.0. */
export const END = [-.9, .25, -1.6], DOTS = 60;
export default function ({ THREE, kit, P, clamp, lerp }) {
  const g = new THREE.Group(), { mat, mesh, rbox } = kit, flat = { cast: false, receive: false }, CY = '#7FE3FF', V3 = (...a) => new THREE.Vector3(...a);
  const put = (o, x, y, z, to = g) => { o.position.set(x, y, z); to.add(o); return o; };
  const path = new THREE.CatmullRomCurve3([[-6.8, .11, 3.2], [-3.6, .11, 4.2], [-2.7, .11, 4], [-1.9, .11, 2.9], [-2.9, .11, -.6], END].map(p => V3(...p)), false, 'centripetal');   // u 0 = left edge, 1 = heater

  // cable: dark back wall, dots, clear front. So the dots sit INSIDE
  const tube = new THREE.TubeGeometry(path, 260, .11, 14), backM = mat.matte('#22313F', { side: THREE.BackSide }), skin = mat.gel('#6D88A3', { opacity: .34, roughness: .25 });
  g.add(mesh(tube, backM)); const front = mesh(tube, skin, { cast: false }); front.renderOrder = 3; g.add(front);
  const a = V3(...END), b = V3(-.62, .3, -1.1), bootM = mat.soft('#3A4D60'), boot = mesh(new THREE.CapsuleGeometry(.16, a.distanceTo(b), 6, 16), bootM); boot.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); boot.position.copy(a).lerp(b, .5); g.add(boot);

  // dots: dot i keeps its number all the way round, so run 0 and run 1 are the same picture
  const TAB = path.getSpacedPoints(600), dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.064, 12, 8), mat.glow(CY, 1.35), DOTS), m4 = new THREE.Matrix4(); dots.frustumCulled = false; g.add(dots);
  const rank = [...Array(DOTS).keys()].map(i => [i, (i * .6180339887) % 1]).sort((p, q) => p[1] - q[1]).reduce((R, [i], n) => (R[i] = n, R), []);   // order of going out: what is left stays evenly spread

  // gauge: 1.3 across, clipped on the cable at (-2.7,0,4), leans back to face the camera
  const G = put(new THREE.Group(), -2.7, 0, 4); G.rotation.x = -.2; const R = .65, C = .65, Z = .152, A0 = Math.PI * 195 / 180, SPAN = Math.PI * 210 / 180, PY = C - .09;
  const disc = (r, d, m, z, o) => { const c = mesh(new THREE.CylinderGeometry(r, r, d, 56), m, o); c.rotation.x = Math.PI / 2; return put(c, 0, C, z, G); };
  const caseM = mat.soft('#2F4254'), faceM = new THREE.MeshBasicMaterial({ color: '#E9F1F4' }), basic = (c, o) => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, ...o });
  disc(R - .03, .26, caseM, -.01); const bez = mesh(new THREE.TorusGeometry(R - .055, .055, 12, 64), caseM); put(bez, 0, C, .12, G);
  put(new THREE.Mesh(new THREE.CircleGeometry(R - .07, 56), faceM), 0, C, Z - .01, G);
  put(mesh(rbox(.44, .24, .36, .06), caseM), 0, .1, .01, G); const pinM = mat.metal('steel'); for (const s of [-1, 1]) { const p = mesh(new THREE.CylinderGeometry(.035, .035, .03, 14), pinM, flat); p.rotation.x = Math.PI / 2; put(p, s * .13, .1, .2, G); }
  const ring = (r0, r1, n, m, z) => { const geo = new THREE.BufferGeometry(), pos = new Float32Array((n + 1) * 6), ix = []; for (let i = 0; i < n; i++) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setIndex(ix);
    const o = new THREE.Mesh(geo, m); o.frustumCulled = false; put(o, 0, PY, z, G); o.arc = (v0, v1) => { for (let i = 0; i <= n; i++) { const h = A0 - lerp(v0, v1, i / n) * SPAN, x = Math.cos(h), y = Math.sin(h); pos.set([x * r0, y * r0, 0, x * r1, y * r1, 0], i * 6); } geo.attributes.position.needsUpdate = true; }; return o; };
  const inkM = basic('#1D3040'), offM = basic('#9DB9C6'), onM = basic('#35C9F2');
  ring(.3, .535, 60, inkM, Z).arc(-.012, 1.012); ring(.325, .51, 60, offM, Z + .003).arc(0, 1); const on = ring(.325, .51, 60, onM, Z + .006);
  const hand = (w, l, m, z) => { const s = new THREE.Shape(); s.moveTo(-.1, -w); s.lineTo(l * .7, -w * .75); s.lineTo(l, 0); s.lineTo(l * .7, w * .75); s.lineTo(-.1, w); return put(new THREE.Mesh(new THREE.ShapeGeometry(s), m), 0, PY, z, G); };
  const ghM = basic('#7590A2', { transparent: true }), arM = basic('#2E5570', { transparent: true }); const gh = hand(.042, .5, ghM, Z + .01); gh.rotation.z = A0 - SPAN;
  const arr = ring(.215, .262, 30, arM, Z + .012), tip = new THREE.Shape(); tip.moveTo(0, .085); tip.lineTo(.15, 0); tip.lineTo(0, -.085); const head = put(new THREE.Mesh(new THREE.ShapeGeometry(tip), arM), 0, PY, Z + .013, G);
  const needle = hand(.058, .52, basic('#0E1821'), Z + .02), hub = mesh(new THREE.CylinderGeometry(.085, .095, .05, 28), caseM, flat); hub.rotation.x = Math.PI / 2; put(hub, 0, PY, Z + .03, G);
  const bolt = new THREE.Shape(); [[.03, .12], [-.085, -.02], [-.01, -.02], [-.03, -.12], [.085, .025], [.01, .025]].forEach(([x, y], i) => i ? bolt.lineTo(x, y) : bolt.moveTo(x, y)); put(new THREE.Mesh(new THREE.ShapeGeometry(bolt), basic('#1D3040')), 0, .35, Z + .004, G);

  const dim = dimmer([backM, skin, bootM, caseM, faceM, inkM, offM, onM, pinM]);
  /** run (loops at 1), density, gauge, ghost, dim 0..1. off 0..1: dots go dark from the heater end backwards (switch-off), 1 = none */
  g.set = keep({ run: 0, density: .85, gauge: .85, ghost: 1, dim: 0, off: 0 }, ({ run, density: d, gauge, ghost, dim: n, off }) => {
    d = clamp(d); for (let i = 0; i < DOTS; i++) { const u = (((i / DOTS + run) % 1) + 1) % 1, r = rank[i], s = Math.max(clamp((d * 1.15 - r / DOTS) / .15), r < 6 ? clamp(d / .02) : 0) * clamp((1 - off * 1.05 - u) / .05 + 1) * (off >= 1 ? 0 : 1);
      const f = u * 600, j = Math.min(599, Math.floor(f)), p = TAB[j], q = TAB[j + 1], k = f - j; m4.makeScale(s, s, s).setPosition(lerp(p.x, q.x, k), lerp(p.y, q.y, k), lerp(p.z, q.z, k)); dots.setMatrixAt(i, m4); }
    dots.instanceMatrix.needsUpdate = true;
    const v = clamp(gauge); needle.rotation.z = A0 - v * SPAN; on.arc(0, v); on.visible = v > .001;
    const e = v + .1, show = clamp(ghost) * clamp((.94 - e) / .06 + 1); gh.visible = ghost > .001; ghM.opacity = clamp(ghost); arr.visible = head.visible = show > .001 && e < .97; arM.opacity = show;
    if (arr.visible) { arr.arc(.97, e + .02); const h = A0 - (e + .03) * SPAN; head.position.x = Math.cos(h) * .238; head.position.y = PY + Math.sin(h) * .238; head.rotation.z = h + Math.PI / 2; }
    dim(clamp(n));
  });
  Object.assign(g, { gauge: G, path }); g.set(); return g;
}

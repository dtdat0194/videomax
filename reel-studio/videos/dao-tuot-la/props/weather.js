/** Small sun or small cold cloud, matte toy finish. ORIGIN = centre of the body, faces +z. Build with S.prop, then pick the body: set({what:'sun'|'cloud'}).
 *  Sun: body radius .75, rays to 1.28, halo 1.5. Cloud: 2.3 x 1.2. Wind: streaks in a box 9 x 6 below and right of the cloud (local x -1..8, y -.8..-6.8, z 0..3.4).
 *  set({what, on, turn, wind, windT}): pure; a control that is left out keeps its value, so pass every control you ever change. wind works for the cloud only and does not scale with `on`. */
const DEF = { what: 'sun', on: 0, turn: 0, wind: 0, windT: 0 }, N = 24;
export default function ({ THREE, kit, clamp, lerp, ease, rng, what: body0 = 'sun' }) {
  const g = new THREE.Group(), sun = new THREE.Group(), cloud = new THREE.Group(), { mat, mesh, tex } = kit, rnd = rng(23), quiet = { cast: false, receive: false }; g.add(sun, cloud);

  // ---------- sun
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(3, 3), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: .35, color: '#FFC46B', map: tex(256, 256, c => { const r = c.createRadialGradient(128, 128, 50, 128, 128, 128); r.addColorStop(0, '#fff'); r.addColorStop(.5, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }) })); halo.position.z = -.25; halo.renderOrder = -2;
  const warm = mat.matte('#FFC46B', { emissive: '#FF9A2E', emissiveIntensity: .32 }), ball = mesh(new THREE.SphereGeometry(.75, 40, 28), warm, quiet), rays = new THREE.Group(), ray = new THREE.CapsuleGeometry(.07, .2, 6, 12), rayM = mat.matte('#FFB24A', { emissive: '#FF8A1E', emissiveIntensity: .35 }); ball.scale.z = .45;
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = mesh(ray, rayM, quiet); r.position.set(-Math.sin(a) * 1.08, Math.cos(a) * 1.08, 0); r.rotation.z = a; r.scale.y = i % 2 ? .8 : 1.15; rays.add(r); }
  sun.add(halo, ball, rays);

  // ---------- cloud: five balls share one skin; the foot is darker
  const grey = mat.matte('#ffffff', { vertexColors: true }), top = new THREE.Color('#A3B6C9'), mid = new THREE.Color('#8FA3B8'), foot = new THREE.Color('#5E7288'), q = new THREE.Color();
  for (const [x, y, z, r] of [[-.77, -.2, 0, .38], [-.3, .02, .05, .47], [.2, .12, -.02, .48], [.74, -.16, .02, .41], [.02, -.24, .16, .36]]) {
    const b = new THREE.SphereGeometry(r, 28, 20), p = b.attributes.position, col = new Float32Array(p.count * 3); b.translate(x, y, z); for (let i = 0; i < p.count; i++) { if (p.getY(i) < -.5) p.setY(i, -.5 + (p.getY(i) + .5) * .35); const k = (p.getY(i) + .6) / 1.2; (k < .45 ? q.lerpColors(foot, mid, k / .45) : q.lerpColors(mid, top, (k - .45) / .55)).toArray(col, i * 3); }
    b.setAttribute('color', new THREE.BufferAttribute(col, 3)); cloud.add(mesh(b, grey, quiet));
  }
  const pts = [[-.62, -.3], [-.2, -.22], [.25, -.26], [.56, -.2], [.62, .02], [.44, .12], [.3, .02], [.38, -.09]].map(([x, y]) => new THREE.Vector3(x, y, .56)); cloud.add(mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, .032, 8), mat.matte('#DCE7F0', { emissive: '#DCE7F0', emissiveIntensity: .25 }), quiet));

  // ---------- wind: each streak crosses the box again and again, thin at both ends of its run
  const DIR = [.83, -.56], ANG = Math.atan2(DIR[1], DIR[0]), streaks = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0, depthWrite: false, map: tex(128, 16, (c, w, h) => { const l = c.createLinearGradient(0, 0, w, 0); l.addColorStop(0, 'rgba(255,255,255,0)'); l.addColorStop(.75, '#fff'); l.addColorStop(1, 'rgba(255,255,255,.2)'); c.fillStyle = l; c.beginPath(); c.roundRect(0, 2, w, h - 4, 6); c.fill(); }) }), N);
  streaks.renderOrder = 5; streaks.boundingSphere = new THREE.Sphere(new THREE.Vector3(3.5, -3.8, 1.7), 6.5); g.add(streaks);
  const S = Array.from({ length: N }, (_, i) => ({ y: -.8 - 6 * ((i * .618) % 1), x: rnd() * 9, z: rnd() * 3.4, len: .9 + rnd() * .9, sp: 6 + rnd() * 3 })), M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), ANG), pos = new THREE.Vector3(), sc = new THREE.Vector3(), wrap = (a, n) => ((a % n) + n) % n, st = { ...DEF, what: body0 };

  g.set = (a = {}) => {
    for (const k in a) if (!(k in DEF)) throw new Error(`weather: no control "${k}"`);
    const { what, on, turn, wind, windT } = Object.assign(st, a), k = ease.back(clamp(on)), body = what === 'sun' ? sun : cloud;
    sun.visible = cloud.visible = false; body.visible = on > .004; body.scale.setScalar(Math.max(.001, k)); rays.rotation.z = turn;
    streaks.visible = what === 'cloud' && wind > .004; if (!streaks.visible) return; streaks.material.opacity = .45 * clamp(wind);
    S.forEach((s, i) => { const d = s.sp * windT, x = wrap(s.x + d * DIR[0], 9), y = -.8 - wrap(-.8 - s.y - d * DIR[1], 6), e = clamp(Math.min(x, 9 - x) / .8) * clamp(Math.min(-.8 - y, y + 6.8) / .6); streaks.setMatrixAt(i, M.compose(pos.set(x - 1, y, s.z), Q, sc.set(s.len, .085 * e + 1e-4, 1))); });
    streaks.instanceMatrix.needsUpdate = true;
  };
  g.set(); return g;
}

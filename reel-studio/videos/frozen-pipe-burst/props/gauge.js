/** Round pressure gauge under the pipe. No digits, no unit, on purpose. Built in place: origin = world 0,0,0 (or LINE). Dial centre (-0.4,-4.02,0.5), radius 0.85.
 *  needle 0..1 runs 260 deg clockwise from the lower left; the coral zone is the last quarter (.75..1). Left-out controls keep their value. */
export default function ({ THREE, kit, P, clamp }) {
  const g = new THREE.Group(), { mat, mesh, rbox, tex } = kit, flat = { cast: false, receive: false }, HALF = Math.PI / 2, RAD = Math.PI / 180, X = -.4, A0 = 220 * RAD, SPAN = 260 * RAD, ZONE = .75;
  const put = (o, x, y, z, to = g) => { o.position.set(x, y, z); to.add(o); return o; };
  const lathe = (a, m, n = 64) => mesh(new THREE.LatheGeometry(a.map(([r, y]) => new THREE.Vector2(r, y)), n), m);
  const brass = mat.metal('#C9973F', { roughness: .3 }), old = mat.brushed('#96702F', { roughness: .5 });

  // tee and stem
  put(lathe([[0, 0], [.3, 0], [.33, .03], [.33, .1], [.27, .14], [.2, .16], [0, .16]], brass, 40), X, -3.0, 0);
  put(mesh(new THREE.CylinderGeometry(.19, .19, .13, 6), old), X, -3.07, 0).rotation.y = .5;
  put(mesh(new THREE.CylinderGeometry(.12, .12, .34, 24), brass), X, -3.24, 0);
  put(mesh(new THREE.SphereGeometry(.14, 20, 14), brass), X, -3.4, .02); const neck = put(mesh(new THREE.CylinderGeometry(.11, .11, .3, 20), old), X, -3.45, .15); neck.rotation.x = HALF;

  // dial: turned around z
  const dial = put(new THREE.Group(), X, -4.02, .5), turn = (a, m) => { const o = lathe(a, m, 80); o.rotation.x = HALF; dial.add(o); return o; };
  turn([[0, -.3], [.7, -.3], [.79, -.25], [.81, -.18], [.81, -.02]], old);
  turn([[.79, -.06], [.83, -.06], [.85, -.03], [.85, .05], [.83, .1], [.79, .125], [.75, .115], [.725, .08], [.715, .0]], brass);
  const face = tex(1024, 1024, (c, w) => { const G = c.createRadialGradient(w * .45, w * .4, 60, w / 2, w / 2, w / 2); G.addColorStop(0, '#FBF3DE'); G.addColorStop(.75, '#F3E7C8'); G.addColorStop(1, '#CDB98D'); c.fillStyle = G; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); const u = w / 2 / .74;
    c.fillStyle = 'rgba(140,100,50,.16)'; for (const [x, y, r] of [[-.3, -.42, .05], [.24, .5, .07], [.1, .46, .03]]) { c.beginPath(); c.arc(x * u, y * u, r * u, 0, 7); c.fill(); }   // age spots
    c.strokeStyle = '#2A2722'; c.lineWidth = .014 * u; c.beginPath(); c.arc(0, 0, .5 * u, -A0, -A0 + SPAN * ZONE); c.stroke();
    for (let i = 0; i < 9; i++) { c.save(); c.rotate(-A0 + SPAN * i / 8); c.fillStyle = '#2A2722'; const big = i % 2 === 0; c.fillRect((big ? .46 : .52) * u, -(big ? .022 : .014) * u, (big ? .2 : .14) * u, (big ? .044 : .028) * u); c.restore(); } });
  put(mesh(new THREE.CircleGeometry(.74, 72), mat.soft('#ffffff', { map: face, roughness: .6, clearcoat: 0, envMapIntensity: .5 }), { cast: false }), 0, 0, .01, dial);
  const arc = (r0, r1, m, z) => put(new THREE.Mesh(new THREE.RingGeometry(r0, r1, 48, 1, A0 - SPAN, SPAN * (1 - ZONE)), m), 0, 0, z, dial);
  const hotC = new THREE.Color(P.red), zoneM = new THREE.MeshBasicMaterial(); arc(.5, .67, zoneM, .014);
  const ticks = new THREE.MeshBasicMaterial({ color: '#2A2722' }); for (const i of [6, 7, 8]) { const a = A0 - SPAN * i / 8, big = i % 2 === 0, o = put(new THREE.Mesh(new THREE.PlaneGeometry(big ? .2 : .14, big ? .044 : .028), ticks), Math.cos(a) * (big ? .56 : .59), Math.sin(a) * (big ? .56 : .59), .017, dial); o.rotation.z = a; }
  const halo = put(new THREE.Mesh(new THREE.CircleGeometry(.72, 64), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: tex(256, 256, (c, w) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.filter = 'blur(14px)'; c.strokeStyle = P.red; c.lineWidth = 42; c.beginPath(); c.arc(0, 0, .585 / .72 * w / 2, -A0 + SPAN * (ZONE + .03), -A0 + SPAN * .97); c.stroke(); }) })), 0, 0, .02, dial);
  const needle = put(new THREE.Group(), 0, 0, .065, dial), n = new THREE.Shape(); n.moveTo(-.2, -.05); n.lineTo(-.17, 0); n.lineTo(-.2, .05); n.lineTo(.1, .04); n.lineTo(.62, .006); n.lineTo(.62, -.006); n.lineTo(.1, -.04);
  needle.add(mesh(new THREE.ExtrudeGeometry(n, { depth: .012, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2 }), mat.soft('#17181B')));
  const hub = lathe([[0, 0], [.1, 0], [.1, .03], [.08, .055], [0, .065]], brass, 32); hub.rotation.x = HALF; put(hub, 0, 0, .065, dial); const slot = put(mesh(rbox(.11, .018, .01, .004, 1), mat.matte('#4A3614'), flat), 0, 0, .131, dial); slot.rotation.z = .6;
  const sheen = put(new THREE.Mesh(new THREE.CircleGeometry(.72, 64), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(256, 256, (c, w) => { const G = c.createLinearGradient(0, 0, w, w); G.addColorStop(.12, 'rgba(255,255,255,0)'); G.addColorStop(.2, 'rgba(255,255,255,.3)'); G.addColorStop(.3, 'rgba(255,255,255,.14)'); G.addColorStop(.31, 'rgba(255,255,255,0)'); c.fillStyle = G; c.fillRect(0, 0, w, w); }) })), 0, 0, .14, dial); sheen.renderOrder = 3;

  const s = { needle: .04, hot: 0, shake: 0, t: 0 };
  /** needle hot shake 0..1, t in s (shake only) */
  g.set = (o = {}) => { Object.assign(s, o); const k = clamp(s.shake), h = clamp(s.hot), a = s.t * 6.2832;
    needle.rotation.z = A0 - SPAN * clamp(s.needle) + k * .035 * (Math.sin(a * 11) + .6 * Math.sin(a * 17 + 1)); dial.position.x = X + k * .012 * Math.sin(a * 13); dial.rotation.z = k * .008 * Math.sin(a * 9 + 2);
    zoneM.color.copy(hotC).multiplyScalar(.72 + .36 * h); halo.material.opacity = .5 * h; halo.visible = h > .001; };
  g.set(); return g;
}

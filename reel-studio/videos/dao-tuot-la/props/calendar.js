/** Hanging card calendar. ORIGIN = the hole at the top centre, faces +z. Card x -1.35..1.35, y 0..-3.3, 0.08 thick; a small tab with the hole stands 0.17 above it.
 *  No digits, no month, no weekday names. One dot = one day, rows of 7, index 0 top left, 48 = TẾT (end of row 7), 49..55 after it. cellAt(i) gives the local place of a day.
 *  set({now, from, leafAt, leafK, tet, pulse, span, days, swing, end}): pure; a control that is left out keeps its value, so pass every control you ever change.
 *  Extra: leafK = size of the leaf sign for its pop (1 = one cell, up to 2.2). String and pills do not swing with the card; pills and bracket are drawn over everything solid (the soil is in front of their place). */
const W = 2.7, H = 3.3, PITCH = .33, TOP = -.835, TET = 48, FRONT = .042;
const DEF = { now: null, from: null, leafAt: null, leafK: 1, tet: 1, pulse: 0, span: 0, days: 0, swing: 0, end: [0, 1, -.45] };

/** five separate notched petals, heart and stamens, one petal up; drawn round (0,0) with radius 1 */
function blossom(c) {
  for (let i = 0; i < 5; i++) {
    c.save(); c.rotate(i / 5 * Math.PI * 2); const g = c.createRadialGradient(0, 0, .1, 0, 0, 1); g.addColorStop(0, '#FBC9D8'); g.addColorStop(.5, '#F7ABC4'); g.addColorStop(1, '#F07FA6');
    c.beginPath(); c.moveTo(0, -.12); c.bezierCurveTo(-.5, -.3, -.56, -.9, -.12, -.98); c.lineTo(0, -.88); c.lineTo(.12, -.98); c.bezierCurveTo(.56, -.9, .5, -.3, 0, -.12); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(176,40,88,.55)'; c.lineWidth = .035; c.stroke(); c.restore();
  }
  c.beginPath(); c.arc(0, 0, .2, 0, 7); c.fillStyle = '#C2185B'; c.fill(); c.fillStyle = '#FFD54F';
  for (let i = 0; i < 10; i++) { const a = i * .628 + .3, r = i % 2 ? .3 : .38; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, .05, 0, 7); c.fill(); }
}

export default function ({ THREE, kit, clamp, lerp, ease, rng }) {
  const g = new THREE.Group(), card = new THREE.Group(), { mat, mesh, tex, label } = kit, rnd = rng(11); g.add(card);
  const put = (o, x, y, z, to = card) => { o.position.set(x, y, z); to.add(o); return o; };
  const flat = (geo, o) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, ...o }));

  // ---------- card: board, printed face, tab with eyelet
  put(mesh(kit.rbox(W, H, .08, .12), mat.matte('#C9BFAE')), 0, -H / 2, 0);
  const s = new THREE.Shape(), x = W / 2 - .13, y = H / 2 - .13; [[x, y, 0], [-x, y, 1], [-x, -y, 2], [x, -y, 3]].forEach(([a, b, q]) => s.absarc(a, b, .11, q * Math.PI / 2, (q + 1) * Math.PI / 2));
  const face = new THREE.ShapeGeometry(s, 8), uv = face.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / W + .5, uv.getY(i) / H + .5);
  const print = tex(810, 990, (c, w, h) => {
    c.fillStyle = '#F6EFE2'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = rnd() < .5 ? 'rgba(120,96,60,.05)' : 'rgba(255,255,255,.2)'; c.fillRect(rnd() * w, rnd() * h, 4 + rnd() * 26, 1.5); }
    c.fillStyle = '#C8402F'; c.fillRect(0, 0, w, 204); c.fillStyle = '#A53022'; c.fillRect(0, 197, w, 7); c.fillStyle = 'rgba(255,240,215,.5)'; c.fillRect(0, 186, w, 3);
    c.fillStyle = 'rgba(150,128,96,.22)'; for (let r = 1; r < 8; r++) c.fillRect(70, (-TOP + (r - .5) * PITCH) * 300 - 1, w - 140, 2);
    c.fillStyle = '#CFC3AC'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h - 62); c.lineTo(62, h); c.fill(); c.fillStyle = '#FFFAF0'; c.beginPath(); c.moveTo(0, h - 62); c.lineTo(62, h); c.lineTo(52, h - 50); c.fill();   // a bent corner
  });
  put(mesh(face, mat.matte('#ffffff', { map: print, roughness: .85, envMapIntensity: .6 }), { cast: false }), 0, -H / 2, FRONT);
  const tab = new THREE.Shape().absarc(0, 0, .17, 0, Math.PI), hole = new THREE.Path().absarc(0, 0, .065, 0, Math.PI * 2, true); tab.lineTo(-.17, -.14); tab.lineTo(.17, -.14); tab.holes.push(hole);
  put(mesh(new THREE.ExtrudeGeometry(tab, { depth: .03, bevelEnabled: true, bevelSize: .008, bevelThickness: .008, bevelSegments: 2, curveSegments: 16 }), mat.matte('#A53022')), 0, 0, FRONT - .01);
  put(mesh(new THREE.TorusGeometry(.085, .022, 8, 28), mat.metal('#D9B25A')), 0, 0, FRONT + .035);
  put(label('TẾT', { size: 56, weight: 800, color: '#FFF1D6' }), .36, -.44, FRONT + .01);
  const art = tex(256, 256, c => { c.translate(128, 128); c.scale(122, 122); blossom(c); }), bloom = d => flat(new THREE.PlaneGeometry(d, d), { map: art });
  put(bloom(.46), -.62, -.37, FRONT + .01).renderOrder = 20;

  // ---------- days
  const cell = i => [(i % 7 - 3) * PITCH, TOP - Math.floor(i / 7) * PITCH];
  /** place of a fractional day: glides along its row, hops to the next row in the last tenth */
  const at = v => { v = clamp(v, 0, 55); const i = Math.min(54, Math.floor(v)), f = v - i, k = i % 7 === 6 ? ease.inOut(clamp((f - .9) / .1)) : f, a = cell(i), b = cell(i + 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
  const dots = new THREE.InstancedMesh(new THREE.CircleGeometry(.105, 24), new THREE.MeshBasicMaterial(), 56), IDLE = new THREE.Color('#B9AE9B').multiplyScalar(.85), LIT = new THREE.Color('#FF8A3C'), M = new THREE.Matrix4(); put(dots, 0, 0, FRONT + .004);
  const ring = (r, w, color, z, order) => { const m = flat(new THREE.RingGeometry(r - w, r, 48), { color }); m.renderOrder = order; return put(m, 0, 0, FRONT + z); };
  const [tx, ty] = cell(TET), tetRing = ring(.235, .035, '#C8402F', .006, 21), halo = ring(.34, .05, '#FFD9A0', .007, 21), flower = put(bloom(.36), tx, ty, FRONT + .01); flower.renderOrder = 22; tetRing.position.x = halo.position.x = tx; tetRing.position.y = halo.position.y = ty;
  const marker = ring(.185, .05, '#FF7A22', .014, 24);
  const sign = put(flat(new THREE.PlaneGeometry(.5, .5), { map: tex(256, 256, c => {
    c.translate(128, 128); c.rotate(-.75); const leaf = k => { c.beginPath(); c.moveTo(-98 * k, 0); c.bezierCurveTo(-40, -58 * k, 40, -46 * k, 112 * k, 0); c.bezierCurveTo(40, 46 * k, -40, 58 * k, -98 * k, 0); };
    leaf(1.08); c.fillStyle = '#FFF8EA'; c.fill(); leaf(.92); c.fillStyle = '#4E9A3A'; c.fill(); c.strokeStyle = '#CDE7A8'; c.lineWidth = 7; c.beginPath(); c.moveTo(-112, 0); c.lineTo(88, 0); c.stroke(); c.lineWidth = 4; for (const q of [-40, 0, 40]) for (const d of [-1, 1]) { c.beginPath(); c.moveTo(q, 0); c.lineTo(q + 26, d * 26); c.stroke(); }
  }) }), 0, 0, FRONT + .018); sign.renderOrder = 25;

  // ---------- string, bracket, pills (they stay still while the card swings)
  const cord = mesh(new THREE.CylinderGeometry(.02, .02, 1, 6).translate(0, .5, 0), mat.matte('#D8C49A')), knot = mesh(new THREE.SphereGeometry(.05, 10, 8), mat.matte('#C9B184')); g.add(cord, knot);
  const INK = 'rgba(22,23,26,.94)', CREAM = '#FFF4DC', pill = t => { const l = label(t, { size: 46, weight: 700, color: '#fff', bg: INK, pad: 20, radius: 26, border: 'rgba(255,255,255,.28)' }); l.renderOrder = 31; l.material.depthTest = false; g.add(l); return l; };
  const pSpan = pill('hơn một tháng'), pDays = pill('khoảng 20 ngày'), beak = flat(new THREE.ShapeGeometry(new THREE.Shape([[-.17, 0], [.17, 0], [0, .24]].map(p => new THREE.Vector2(...p)))), { color: '#16171A', opacity: .94, depthTest: false }), brace = new THREE.Group(), bar = (w, h) => { const b = flat(new THREE.PlaneGeometry(w, h), { color: CREAM, depthTest: false }); b.renderOrder = 30; brace.add(b); return b; }, spine = bar(.055, 1), armA = bar(.16, .055), armB = bar(.16, .055), stem = bar(.16, .055); g.add(brace);
  const BX = -W / 2 - .2, UP = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), st = { ...DEF };

  beak.position.set(.72, pDays.userData.h / 2 - .035, 0); beak.renderOrder = 31; pDays.add(beak);   // points up at the card
  g.cellAt = at;
  g.set = (a = {}) => {
    for (const k in a) if (!(k in DEF)) throw new Error(`calendar: no control "${k}"`);
    const { now, from, leafAt, leafK, tet, pulse, span, days, swing, end } = Object.assign(st, a);
    card.rotation.z = swing; v.set(...end); knot.position.copy(v); cord.scale.y = Math.max(.001, v.length()); cord.quaternion.setFromUnitVectors(UP, v.normalize());
    const trail = now != null && from != null, lo = trail ? Math.min(now, from) : 1, hi = trail ? Math.max(now, from) : 0;
    for (let i = 0; i < 56; i++) { const on = i >= lo - .001 && i <= hi + .001, [px, py] = cell(i), k = i === TET ? 0 : on ? 1.15 : 1; dots.setMatrixAt(i, M.makeScale(k, k, 1).setPosition(px, py, 0)); dots.setColorAt(i, on ? LIT : IDLE); }
    dots.instanceMatrix.needsUpdate = dots.instanceColor.needsUpdate = true;
    marker.visible = now != null; if (now != null) { const [px, py] = at(now); marker.position.x = px; marker.position.y = py; const k = lerp(1, 1.4, clamp(1 - Math.abs(now - TET))); marker.scale.set(k, k, 1); }   // wide enough to go round the blossom
    sign.visible = leafAt != null && leafK > .01; if (sign.visible) { const [px, py] = at(leafAt); sign.position.x = px; sign.position.y = py; sign.scale.set(leafK, leafK, 1); }
    flower.visible = tetRing.visible = tet > .004; flower.material.opacity = tetRing.material.opacity = clamp(tet); flower.scale.setScalar(1 + .3 * pulse); tetRing.scale.setScalar(1 + .12 * pulse); halo.visible = pulse > .01; halo.material.opacity = .9 * clamp(pulse) * clamp(tet); halo.scale.setScalar(.8 + .2 * pulse);
    const y0 = at(leafAt ?? 8)[1], y1 = cell(TET)[1], sk = clamp(span), h = (y0 - y1) * ease.out(clamp(sk / .6)), pk = ease.back(clamp((sk - .4) / .6));
    brace.visible = sk > .01; spine.position.set(BX, y0 - h / 2, .06); spine.scale.y = Math.max(.001, h + .055); armA.position.set(BX + .08, y0, .06); armB.position.set(BX + .08, y0 - h, .06); stem.position.set(BX - .08, (y0 + y1) / 2, .06); stem.visible = pSpan.visible = pk > .01;
    pSpan.scale.setScalar(Math.max(.001, pk)); pSpan.position.set(BX - .14 - pSpan.userData.w / 2 * pk, (y0 + y1) / 2, .08);
    const dk = ease.back(clamp(days)); pDays.visible = dk > .01; pDays.scale.setScalar(Math.max(.001, dk)); pDays.position.set(-1.27, -3.76, .08);   // left of the card's middle: clear of the app buttons on the right
  };
  g.set(); return g;
}

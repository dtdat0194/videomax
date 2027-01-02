/** Landing slab + Pip's lift. 10 wide, 5 deep, 0.85 thick. Origin: centre of the TOP face (stage: 0,-4.6,0). Height marks and seat ignore `dip`, so Pip and measured heights never shift. */
export default function ({ THREE, kit, P, clamp }) {
  const g = new THREE.Group(), plate = new THREE.Group(), { mat, mesh, label, blob, tex } = kit; g.add(plate);
  /** rounded plan w x d, height h with bevel b, top at y */
  const slice = (w, d, h, r, b, y, m) => {
    const s = new THREE.Shape(), X = w / 2 - r, Z = d / 2 - r, H = Math.PI / 2;
    s.absarc(X, Z, r, 0, H); s.absarc(-X, Z, r, H, 2 * H); s.absarc(-X, -Z, r, 2 * H, 3 * H); s.absarc(X, -Z, r, 3 * H, 4 * H);
    const e = new THREE.ExtrudeGeometry(s, { depth: h - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 4, curveSegments: 14 });
    e.rotateX(-Math.PI / 2); e.translate(0, y - h + b, 0); return plate.add(mesh(e, m)), m;
  };
  slice(9.96, 4.96, .70, .3, .07, -.15, mat.soft('#3B3E45', { roughness: .5 }));                 // body
  slice(10, 5, .17, .32, .055, -.006, mat.brushed('#AEB5C0', { roughness: .36 }));                // light bevelled edge
  slice(9.76, 4.76, .1, .22, .006, 0, mat.matte('#565B66', { roughness: .62 }));                   // landing mat
  // a few old landing scuffs on the mat
  const sc = tex(512, 256, (c) => { c.lineCap = 'round'; for (const [x, y, r, a, l] of [[150, 150, 30, .3, 1.2], [176, 120, 22, 2, .8], [352, 140, 32, 3.4, 1.1], [330, 165, 18, .8, 1.4], [420, 90, 26, 4.6, .7], [70, 90, 20, 5, .9]]) { c.strokeStyle = 'rgba(215,222,235,.34)'; c.lineWidth = 1.6; c.beginPath(); c.arc(x, y, r, a, a + l); c.stroke(); } });
  const scuff = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 4.6), new THREE.MeshBasicMaterial({ map: sc, transparent: true, depthWrite: false })); scuff.rotation.x = -Math.PI / 2; scuff.position.y = .004; plate.add(scuff);
  const socket = mesh(new THREE.TorusGeometry(.6, .03, 10, 56), mat.metal('steel')); socket.rotation.x = Math.PI / 2; socket.position.y = .004; plate.add(socket);

  // lift: telescopic post, so nothing pokes out under the plate
  const steel = mat.metal('steel'), cyl = (r, m) => { const c = new THREE.CylinderGeometry(r, r, 1, 28); c.translate(0, .5, 0); const o = mesh(c, m); g.add(o); return o; };
  const post = cyl(.08, steel), sleeve = cyl(.115, mat.brushed('#8E959F')), collar = mesh(new THREE.TorusGeometry(.115, .025, 10, 28), steel); collar.rotation.x = Math.PI / 2; g.add(collar);
  const seatG = new THREE.Group(); g.add(seatG);
  const prof = [[0, -.13], [.3, -.13], [.5, -.1], [.54, -.07], [.55, -.04], [.535, -.012], [.51, 0], [0, 0]].map(p => new THREE.Vector2(...p));
  seatG.add(mesh(new THREE.LatheGeometry(prof, 56), mat.soft('#D5D9DF'))); const pad = mesh(new THREE.CircleGeometry(.44, 48), mat.matte('#565B66')); pad.rotation.x = -Math.PI / 2; pad.position.y = .003; seatG.add(pad);

  const tag = (txt, x) => { const t = label(txt, { size: 43, weight: 800, color: P.white }); t.position.set(x, -.5, 2.5); plate.add(t); return t; }, tags = [tag('FRESH', -2), tag('USED', 2)];
  const mark = s => { const m = mesh(new THREE.CapsuleGeometry(.085, .68, 8, 16), mat.glow(s < 0 ? P.white : P.accent, 1.45), { cast: false, receive: false }); const halo = new THREE.Mesh(new THREE.CapsuleGeometry(.15, .68, 8, 16), mat.glow(s < 0 ? P.white : P.accent, 1, { transparent: true, opacity: .2, depthWrite: false })); halo.renderOrder = 2; m.add(halo); m.rotation.z = Math.PI / 2; m.position.x = s * .775; g.add(m); return m; }, marks = [mark(-1), mark(1)];
  const shade = x => { const b = blob(1, 1); b.rotation.x = -Math.PI / 2; b.position.set(x, .008, 0); b.renderOrder = 1; plate.add(b); return b; }, shades = [shade(-2), shade(2)];

  /** tagL/R may go to 1.3 for a pulse (grows, brightens). shadowL/R: height of that cell's base above the plate, null = none. wideL/R: shadow size, 1 = a cell, 1.35 = heaped bag or bin */
  g.set = ({ seat = 0, tagL = 0, tagR = 0, markL = 0, markR = 0, shadowL = null, shadowR = null, wideL = 1, wideR = 1, dip = 0 } = {}) => {
    plate.position.y = -.06 * dip; seatG.position.y = seat + .006;
    post.visible = sleeve.visible = collar.visible = seat > .14; post.scale.y = Math.max(.01, seat - .1); const h = Math.max(.01, seat * .48); sleeve.scale.y = h; collar.position.y = h;
    [tagL, tagR].forEach((v, i) => { const t = tags[i]; t.visible = v > .01; t.material.opacity = clamp(v); t.scale.setScalar(.85 + .15 * v); t.material.color.setScalar(Math.max(1, v)); });
    [markL, markR].forEach((v, i) => { const m = marks[i], k = clamp(v / .12); m.visible = v > .01; m.position.y = v; m.scale.set(1, Math.max(.05, k), 1); });
    [shadowL, shadowR].forEach((v, i) => { const b = shades[i]; b.visible = v !== null; if (v === null) return; const k = clamp(v / 4), w = (2.7 + 1.4 * k) * (i ? wideR : wideL); b.scale.set(w, w, 1); b.material.opacity = .95 * (1 - .78 * Math.sqrt(k)); });
  };
  g.set(); return g;
}

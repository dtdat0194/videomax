/** Carton of non-stick foil, invented brand "LẤP LÓ". 6.0 x 2.4 x 1.8, 3.5 tall with the tongue. ORIGIN = bottom centre, front faces +z at turn 0.
 *  set({turn (rad), tongue 0..1, mark 0..1, squash 0..1}); unspecified controls keep their value. The group's own position/rotation stay free for the scene. */
const W = 6, H = 2.4, D = 1.8, SZ = -.45, TW = 5.4, TH = 1.9;   // SZ: slit, a little nearer to the back panel
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export default function ({ THREE, kit, P, rng, tr = s => s }) {
  const g = new THREE.Group(), q = new THREE.Group(), { mat, mesh, rbox, tex } = kit; g.add(q);
  const GREEN = '#0B4631', DEEP = '#07301F', CREAM = '#F4E9CF', K = 220, st = { turn: 0, tongue: 0, mark: 0, squash: 0 };
  const add = (geo, m, x, y, z, o) => { const a = mesh(geo, m, o); a.position.set(x, y, z); q.add(a); return a; };
  add(rbox(W, H, D, .07, 3), mat.soft(GREEN, { roughness: .55 }), 0, H / 2, 0);
  const leaf = (c, x, y, s, r, col, vein) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(s, s); c.fillStyle = col; c.beginPath(); c.moveTo(0, 1); c.bezierCurveTo(-.85, .35, -.6, -.6, 0, -1); c.bezierCurveTo(.6, -.6, .85, .35, 0, 1); c.fill(); c.strokeStyle = vein; c.lineWidth = .07; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 1.35); c.lineTo(0, -.6); for (const [y, d] of [[.45, .34], [.05, .36], [-.3, .24]]) { c.moveTo(0, y); c.lineTo(d, y - .3); c.moveTo(0, y); c.lineTo(-d, y - .3); } c.stroke(); c.restore(); };
  /** printed card: paints in units, origin bottom centre of the panel, y down inside text calls is handled here */
  const panel = (w, h, draw) => tex(w * K, h * K, c => { c.scale(K, K); c.translate(w / 2, h); draw(c, w, h); });
  const text = (c, s, x, y, px, font, col) => { c.save(); c.translate(x, -y); c.scale(.01, .01); c.font = font.replace('$', px); c.fillStyle = col; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillText(tr(s), 0, 0); const w = c.measureText(tr(s)).width / 100; c.restore(); return w; };
  const cap = f => { const c = document.createElement('canvas').getContext('2d'); c.font = f.replace('$', 1000); return c.measureText('H').actualBoundingBoxAscent / 1000; };
  const wear = (c, w, h, seed) => { const r = rng(seed); c.fillStyle = 'rgba(244,233,207,.5)'; for (let i = 0; i < 26; i++) { const s = r() < .5 ? -1 : 1, x = s * (w / 2 - r() * r() * .5), y = -(r() < .6 ? r() * .05 : h - r() * .05); c.beginPath(); c.ellipse(x, y, .01 + r() * .05, .008 + r() * .012, 0, 0, 7); c.fill(); } };
  const card = (t, w, h, z, ry) => { const m = mesh(new THREE.PlaneGeometry(w, h), mat.matte('#FFFFFF', { map: t, roughness: .6 }), { cast: false }); m.position.set(0, H / 2, z); m.rotation.y = ry; q.add(m); return m; };
  const G = '400 $px Giant', S = '750 $px Sans', big = 80 / cap(G);

  const fw = W - .16, fh = H - .16;
  card(panel(fw, fh, (c, w, h) => {
    c.fillStyle = GREEN; c.fillRect(-w / 2, -h, w, h); c.fillStyle = DEEP; c.beginPath(); c.moveTo(w / 2, -h); c.lineTo(w / 2, 0); c.lineTo(1.25, 0); c.bezierCurveTo(2.1, -.6, 1.5, -1.5, 2.3, -h); c.fill();
    c.fillStyle = CREAM; c.fillRect(-w / 2, -.09, w, .09); text(c, 'LẤP LÓ', -.55, .96, big, G, CREAM); text(c, 'Giấy bạc chống dính', 0, .36, 50, S, CREAM);
    leaf(c, 2.1, -1.5, .56, .45, '#9CCB6B', DEEP); wear(c, w, h, 5);
  }), fw, fh, D / 2 + .004, 0);
  card(panel(fw, fh, (c, w, h) => { c.fillStyle = GREEN; c.fillRect(-w / 2, -h, w, h); c.fillStyle = CREAM; c.beginPath(); c.roundRect(-w / 2 + .16, -h + .14, w - .32, h - .28, .14); c.fill(); leaf(c, 2.25, -.62, .3, .45, '#9CCB6B', GREEN); leaf(c, -2.25, -.62, .3, -.45, '#9CCB6B', GREEN); wear(c, w, h, 9); }), fw, fh, -D / 2 - .004, Math.PI);

  // ---------- back: line, highlighter bars, arrow. Group `b` looks at the viewer when turn = PI
  const b = new THREE.Group(); b.rotation.y = Math.PI; b.position.z = -D / 2 - .012; q.add(b);
  const YEL = new THREE.Color(P.accent), OFF = new THREE.Color('#CDBf9A'), flatM = (c, o) => new THREE.MeshBasicMaterial({ color: c, ...o }), noSh = { cast: false, receive: false };
  const lines = [['Mặt này', 1.13], ['chạm đồ ăn', .48]], bars = lines.map(([s, y]) => { const c = document.createElement('canvas').getContext('2d'); c.font = S.replace('$', 60); const w = c.measureText(tr(s)).width / 100 + .3, o = mesh(new THREE.PlaneGeometry(w, .6).translate(w / 2, 0, 0), flatM(YEL), noSh); o.position.set(-w / 2, y + .19, .002); b.add(o); return o; });
  const lt = panel(4, 2, c => lines.forEach(([s, y]) => text(c, s, 0, y, 60, S, '#0B3526'))), line = mesh(new THREE.PlaneGeometry(4, 2), flatM('#FFFFFF', { map: lt, transparent: true, depthWrite: false }), noSh); line.position.set(0, 1, .006); line.renderOrder = 5; b.add(line);
  const A0 = 1.72, SHW = .3, HW = .8, HH = .5;                          // arrow: start, shaft, head
  const arrow = (L, w0, w1, hh) => { const s = new THREE.Shape(); s.moveTo(-w0 / 2, 0); s.lineTo(w0 / 2, 0); s.lineTo(w0 / 2, L - hh); s.lineTo(w1 / 2, L - hh); s.lineTo(0, L); s.lineTo(-w1 / 2, L - hh); s.lineTo(-w0 / 2, L - hh); s.closePath(); return new THREE.ShapeGeometry(s); };
  const printed = mesh(arrow(.5, .2, .56, .3), flatM(DEEP), noSh); printed.position.set(0, A0, .002); b.add(printed);
  const shaftM = flatM(YEL), rimM = flatM(DEEP), shaft = mesh(new THREE.PlaneGeometry(SHW, 1).translate(0, .5, 0), shaftM, noSh), shaftR = mesh(new THREE.PlaneGeometry(SHW + .12, 1).translate(0, .5, 0), rimM, noSh); shaft.position.set(0, A0, .008); shaftR.position.set(0, A0 - .05, .005); b.add(shaft, shaftR);

  // ---------- top: lid seam, slit, saw teeth
  add(new THREE.BoxGeometry(TW + .16, .012, .16), flatM('#07150F'), 0, H + .002, SZ, noSh); add(new THREE.BoxGeometry(W - .1, .012, .03), mat.matte(DEEP), 0, H + .002, .35, noSh);
  const saw = new THREE.Shape(), n = 54; saw.moveTo(-TW / 2, -.02); for (let i = 0; i < n; i++) { saw.lineTo(-TW / 2 + (i + .5) * TW / n, .1); saw.lineTo(-TW / 2 + (i + 1) * TW / n, .03); } saw.lineTo(TW / 2, -.02); saw.closePath(); add(new THREE.ExtrudeGeometry(saw, { depth: .02, bevelEnabled: false }), mat.metal('steel'), 0, H, SZ + .1);
  for (const s of [-1, 1]) { const f = add(new THREE.PlaneGeometry(D - .2, H - .2), mat.matte(DEEP), s * (W / 2 + .004), H / 2, 0, { cast: false }); f.rotation.y = s * Math.PI / 2; const e = add(new THREE.CircleGeometry(.42, 40), mat.matte(CREAM), s * (W / 2 + .008), H / 2, 0, { cast: false }); e.rotation.y = s * Math.PI / 2; }

  // ---------- tongue: same look on both sides (FACE-RAW), soft waves, torn upper edge
  const tg = new THREE.Group(); q.add(tg); const r = rng(12), NX = 90, NY = 16, geo = new THREE.PlaneGeometry(TW, TH, NX, NY), p = geo.attributes.position; geo.translate(0, -TH / 2, 0);
  const torn = [...Array(NX + 1)].map((_, i) => -.035 * Math.abs(((i / 3) % 1) - .5) * 2 - .02 * r());
  for (let i = 0; i < p.count; i++) { const c = i % (NX + 1), row = Math.floor(i / (NX + 1)), x = p.getX(i), y = p.getY(i), k = cl((y + 1.1) / 1.1); if (!row) p.setY(i, torn[c]); p.setZ(i, k * (.035 * Math.sin(x * 2.3 + 1) + .02 * Math.sin(x * 5.1 + y * 3)) + k * k * .05); } geo.computeVertexNormals();
  const brush = tex(512, 256, (c, w, h) => { const q = rng(4); c.fillStyle = '#F2F2F2'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(${q() < .5 ? '255,255,255' : '150,156,164'},${.05 + q() * .16})`; c.fillRect(0, q() * h, w, 1 + q() * 2); } });
  tg.add(mesh(geo, mat.metal('#BEC3C9', { metalness: .9, roughness: .4, map: brush, side: THREE.DoubleSide }), { receive: false }));
  // the yellow arrow comes out of the slit on the side that faces the viewer at turn = PI
  const ta = new THREE.Group(), AL = 2; ta.rotation.y = Math.PI; tg.add(ta); const aY = mesh(arrow(AL, SHW, HW, HH), shaftM, noSh), aR = mesh(arrow(AL + .13, SHW + .12, HW + .24, HH + .13), rimM, noSh); aY.position.z = .07; aR.position.set(0, -.05, .065); ta.add(aR, aY);

  const INK = new THREE.Color(DEEP);
  g.set = (o = {}) => {
    for (const k in o) if (o[k] !== undefined) st[k] = o[k];
    const { turn, squash } = st, tongue = cl(st.tongue), m = cl(st.mark); q.rotation.y = turn; q.scale.set(1 + .03 * squash, 1 - .08 * squash, 1 + .03 * squash);
    tg.visible = tongue > .001; tg.position.set(0, H + 1.1 * tongue - .002, SZ);
    bars.forEach((a, i) => { const k = cl(m * 2.4 - i * .5); a.visible = k > .001; a.scale.x = Math.max(.001, k); });
    const k = cl(m * 2.2), rise = cl((m - .3) / .7); shaft.visible = shaftR.visible = k > .001; shaft.scale.y = Math.max(.001, k * (H - .005 - A0)); shaftR.scale.y = Math.max(.001, k * (H - .005 - A0) + .05); printed.visible = k < .99; printed.scale.setScalar(Math.max(.001, 1 - k));
    ta.visible = rise > .001; ta.position.y = -1.1 - AL + mix(-.15, .93, rise);
  };
  g.set(); return g;
}

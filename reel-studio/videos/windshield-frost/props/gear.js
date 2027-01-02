/** Gear for s8: three separate groups, placed by the scene.
 *  cover : origin = windshield centre, +z = glass normal (give it GLASS_OPEN with put()). 3.9 x 2.7.   kettle: origin = top of the handle, .95 x .95.   bubble: origin = centre of the plate, 4.6 x 2.6.
 *  cover.corners = {tl, tr}: Vector3 in cover units, where P1 and P4 hold it; valid after set(). The kettle has no pour control on purpose. */
import { night } from './street.js';
import { GLASS } from './poses.js';

export default function ({ THREE, kit, P, clamp, lerp, ease, rng }) {
  const g = new THREE.Group(), { mat, mesh, tex } = kit, HALF = Math.PI / 2, N = (m, k = .45, c) => night(THREE, m, k, c), put = (o, x, y, z, to) => { o.position.set(x, y, z); to.add(o); return o; };
  const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

  // ---------- cover
  const cover = new THREE.Group(), CW = 3.9, CH = 2.7, NX = 56, NY = 40, cg = new THREE.PlaneGeometry(CW, CH, NX, NY), cp = cg.attributes.position; g.add(cover);
  const quilt = (c, w, h, bump) => { const r = rng(6); c.fillStyle = bump ? '#fff' : '#AEB6C2'; c.fillRect(0, 0, w, h); const q = w / 13;   // diamonds, .3 wide
    for (let j = -1; j < 20; j++) for (let i = -1; i < 15; i++) { const x = (i + (j % 2 ? .5 : 0)) * q, y = j * q / 2, k = c.createRadialGradient(x - q * .08, y - q * .1, 0, x, y, q * .52); k.addColorStop(0, bump ? 'rgba(255,255,255,1)' : 'rgba(216,224,236,.75)'); k.addColorStop(1, bump ? 'rgba(90,90,90,1)' : 'rgba(104,114,136,.55)'); c.fillStyle = k; c.beginPath(); c.moveTo(x, y - q / 2); c.lineTo(x + q / 2, y); c.lineTo(x, y + q / 2); c.lineTo(x - q / 2, y); c.fill(); }
    c.strokeStyle = bump ? '#000' : 'rgba(62,72,98,.85)'; c.lineWidth = bump ? 7 : 2.5; if (!bump) c.setLineDash([9, 5]); for (let i = -20; i < 34; i++) { c.beginPath(); c.moveTo(i * q + q / 2, 0); c.lineTo(i * q + q / 2 + h, h); c.moveTo(i * q + q / 2, 0); c.lineTo(i * q + q / 2 - h, h); c.stroke(); }
    if (!bump) { c.setLineDash([]); c.globalAlpha = .1; for (let i = 0; i < 40; i++) { c.strokeStyle = r() < .5 ? '#fff' : '#3A4460'; c.beginPath(); const x = r() * w, y = r() * h; c.moveTo(x, y); c.lineTo(x + (r() - .5) * 120, y + (r() - .5) * 70); c.stroke(); } } };
  const sheet = mesh(cg, N(mat.soft('#ffffff', { map: tex(1300, 900, (c, w, h) => quilt(c, w, h, false)), bumpMap: tex(1300, 900, (c, w, h) => quilt(c, w, h, true), false), bumpScale: 2.2, roughness: .5, metalness: .15, side: THREE.DoubleSide }), .6, [.72, .82, 1.02])); sheet.frustumCulled = false; cover.add(sheet);
  const ring = []; for (let i = 0; i < NX; i++) ring.push(i); for (let j = 0; j < NY; j++) ring.push(NX + j * (NX + 1)); for (let i = NX; i > 0; i--) ring.push(NY * (NX + 1) + i); for (let j = NY; j > 0; j--) ring.push(j * (NX + 1));
  const PR = 8, pg = new THREE.BufferGeometry(), pp = new THREE.BufferAttribute(new Float32Array(ring.length * PR * 3), 3), pn = new THREE.BufferAttribute(new Float32Array(ring.length * PR * 3), 3), pi = []; for (let i = 0; i < ring.length; i++) for (let j = 0; j < PR; j++) { const a = i * PR + j, b = i * PR + (j + 1) % PR, n = ring.length * PR, c = (a + PR) % n, d = (b + PR) % n; pi.push(a, b, c, b, d, c); }
  pg.setAttribute('position', pp); pg.setAttribute('normal', pn); pg.setIndex(pi); const pipe = mesh(pg, N(mat.soft('#24386B', { side: THREE.DoubleSide }), .6)); pipe.frustumCulled = false; cover.add(pipe);
  const loops = [0, 1].map(() => { const l = mesh(new THREE.TorusGeometry(.085, .022, 8, 24), pipe.material); cover.add(l); return l; }), corners = { tl: new THREE.Vector3(), tr: new THREE.Vector3() };
  const A = new THREE.Vector3(), Bv = new THREE.Vector3(), T = new THREE.Vector3(), Nn = new THREE.Vector3(), O = new THREE.Vector3(), cn = cg.attributes.normal;
  const bow = (x, y) => Math.max(.06, GLASS.bow * (1 - Math.max(Math.abs(x) / 1.6, Math.abs(y) / 1.19) ** 2));   // over the glass, and over the rubber frame (.06) at its edge
  function drape(pull, settle) {
    const p = clamp(pull), out = p * CH, rest = CH - out, rip = Math.sin(Math.PI * clamp(settle)) * .085, rr = .05 + .05 * sm(0, .5, rest / CH);
    for (let j = 0, i = 0; j <= NY; j++) { const s = j / NY * CH;   // s = way along the cloth from its upper edge
      for (let k = 0; k <= NX; k++, i++) { const u = k / NX * 2 - 1; let x = u * CW / 2, y, z;
        if (s <= out) { y = -CH / 2 + out - s; const q = out > 1e-4 ? s / out : 0, side = Math.max(0, Math.abs(x) - 1.93 + .3 * (y + 1.2) / 2.4) / .32;
          z = .05 + bow(x, y) + .42 * Math.sin(Math.PI * p) * Math.sin(Math.PI * Math.min(1, q * .96 + .04)) * (1 - .25 * u * u) - .1 * side * side * sm(.55, 1, p) + .012 * Math.sin(x * 2.3 + y * 3.1)
            + rip * (1 + Math.sin(y * 4.6 + x * .8 - clamp(settle) * 9)) * sm(0, .2, 1 - Math.abs(y) / 1.36); }
        else { const a = (s - out) / rr; y = -CH / 2 - .02 + rr * .55 * Math.sin(a) * .6; z = .05 + bow(x, -CH / 2) - rr * .2 - .012 * (s - out) + rr * .5 * (Math.cos(a) - 1); }   // the rest lies in small folds on the bonnet edge
        cp.setXYZ(i, x, y, z); } }
    cp.needsUpdate = true; cg.computeVertexNormals(); const M = ring.length, R = .036;
    for (let i = 0; i < M; i++) { A.fromBufferAttribute(cp, ring[(i + M - 1) % M]); Bv.fromBufferAttribute(cp, ring[(i + 1) % M]); T.subVectors(Bv, A).normalize(); Nn.fromBufferAttribute(cn, ring[i]); O.crossVectors(Nn, T).normalize(); A.fromBufferAttribute(cp, ring[i]);
      for (let j = 0; j < PR; j++) { const c = Math.cos(j / PR * 6.2832), s = Math.sin(j / PR * 6.2832), k = i * PR + j; pn.setXYZ(k, O.x * c + Nn.x * s, O.y * c + Nn.y * s, O.z * c + Nn.z * s); pp.setXYZ(k, A.x + pn.getX(k) * R, A.y + pn.getY(k) * R, A.z + pn.getZ(k) * R); } }
    pp.needsUpdate = pn.needsUpdate = true; corners.tl.fromBufferAttribute(cp, 0); corners.tr.fromBufferAttribute(cp, NX); loops[0].position.copy(corners.tl).add(A.set(-.06, .05, 0)); loops[1].position.copy(corners.tr).add(A.set(.06, .05, 0));
  }
  cover.corners = corners;

  // ---------- kettle: body centre at y -.58, spout to the left
  const kettle = new THREE.Group(), kb = new THREE.Group(); g.add(kettle); kettle.add(kb); const teal = N(mat.plastic('#3E8E8A', { side: THREE.DoubleSide }), .6), cream = N(mat.soft('#EFE4CC'), .6), dark = N(mat.soft('#22323A'), .6), woodM = N(mat.soft('#9A6236'), .6);
  const lathe = (p, m) => mesh(new THREE.LatheGeometry(p.map(a => new THREE.Vector2(...a)), 56), m), KX = .07;
  put(lathe([[0, -.95], [.27, -.95], [.315, -.93], [.355, -.84], [.37, -.73], [.35, -.61], [.3, -.51], [.235, -.45], [.2, -.435]], teal), KX, 0, 0, kb); put(lathe([[.2, -.452], [.225, -.446], [.23, -.43], [.21, -.415], [.19, -.42]], dark), KX, 0, 0, kb);   // dark enamel rim
  put(lathe([[.205, -.425], [.2, -.405], [.15, -.365], [.08, -.342], [0, -.335]], cream), KX, 0, 0, kb); put(mesh(new THREE.SphereGeometry(.045, 20, 14), woodM), KX, -.3, 0, kb); put(lathe([[.3, -.955], [.32, -.945], [.318, -.925], [.3, -.92]], dark), KX, 0, 0, kb);
  const sc = new THREE.CatmullRomCurve3([[-.2, -.76], [-.33, -.72], [-.4, -.62], [-.45, -.53]].map(([x, y]) => new THREE.Vector3(x, y, 0))), sg = new THREE.TubeGeometry(sc, 28, .075, 18), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const k = Math.floor(i / 19) / 28, c = sc.getPointAt(k), f = lerp(1.15, .58, k); sp.setXYZ(i, c.x + (sp.getX(i) - c.x) * f, c.y + (sp.getY(i) - c.y) * f, c.z + (sp.getZ(i) - c.z) * f); } sg.computeVertexNormals(); kb.add(mesh(sg, teal));
  const lip = mesh(new THREE.TorusGeometry(.045, .012, 8, 24), dark); lip.rotation.set(HALF, .46, 0); put(lip, -.452, -.528, 0, kb);
  const hoop = new THREE.CatmullRomCurve3([[-.25, -.5], [-.235, -.25], [-.13, -.06], [0, -.035], [.13, -.06], [.235, -.25], [.25, -.5]].map(([x, y]) => new THREE.Vector3(x + KX, y, 0))); kb.add(mesh(new THREE.TubeGeometry(hoop, 48, .017, 8), N(mat.metal('#8C95A6'), .6)));
  const grip = mesh(new THREE.CapsuleGeometry(.038, .2, 6, 16), woodM); grip.rotation.z = HALF; put(grip, KX * .5 + .035, -.038, 0, kb); for (const x of [-.25, .25]) put(mesh(new THREE.SphereGeometry(.032, 14, 10), dark), x + KX, -.5, 0, kb);
  const chip = mesh(new THREE.CircleGeometry(.026, 9), dark, { cast: false }); chip.scale.set(1, .7, 1); chip.rotation.set(.35, .45, .4); put(chip, .235, -.875, .305, kb);   // one chip in the enamel
  const sU = [0, 1, 2].map(i => ({ uT: { value: 0 }, uK: { value: 0 }, uS: { value: i } })), sv = 'uniform float uT,uS;varying vec2 u;void main(){u=uv;float h=uv.y;vec3 p=vec3((uv.x-.5)*mix(.09,.26,h),h*(.8-.13*uS),0.);p.x+=sin(h*7.-uT*5.+uS*2.1)*.075*h-h*(.1-.09*uS);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', sf = 'uniform float uT,uK,uS;varying vec2 u;void main(){float e=1.-abs(u.x*2.-1.),h=u.y,a=e*e*(3.-2.*e)*smoothstep(0.,.1,h)*(1.-smoothstep(.45,1.,h))*(.72+.28*sin(h*13.-uT*9.+uS*2.))*smoothstep(0.,.2,uK*1.2-h)*uK*.62;if(a<.004)discard;gl_FragColor=vec4(.86,.89,.95,a);}';
  const steam = sU.map((u, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 24), new THREE.ShaderMaterial({ uniforms: u, vertexShader: sv, fragmentShader: sf, transparent: true, depthWrite: false, side: THREE.DoubleSide })); m.frustumCulled = false; m.renderOrder = 8; put(m, -.455 + i * .012, -.515, .03 - i * .03, kettle); return m; });

  // ---------- thought bubble. Flat plate, every layer a little in front of the last
  const bubble = new THREE.Group(), plate = new THREE.Group(), small = []; g.add(bubble); bubble.add(plate);
  const CB = [[-1.55, -.28, .72], [-1.12, .42, .76], [-.1, .56, .74], [.98, .46, .76], [1.58, -.2, .72], [.95, -.56, .74], [-.05, -.6, .7], [-1.02, -.58, .72], [0, 0, 1.0]];   // union of circles, star-shaped round 0,0
  const ringOf = e => { const a = outline(e, 1), b = outline(e - .06, 1), s = new THREE.Shape(a); s.holes.push(new THREE.Path(b)); return new THREE.ShapeGeometry(s); };
  const outline = (e, raw) => { const s = []; for (let i = 0; i < 240; i++) { const a = i / 240 * 6.28319, c = Math.cos(a), d = Math.sin(a); let m = 0; for (const [x, y, r] of CB) { const b = x * c + y * d, q = b * b - x * x - y * y + (r + e) ** 2; if (q >= 0) m = Math.max(m, b + Math.sqrt(q)); } s.push(new THREE.Vector2(m * c, m * d)); } return raw ? s : new THREE.ShapeGeometry(new THREE.Shape(s)); };
  const bm = (c, o = 1) => { const m = new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o }); m.userData.o = o; bms.push(m); return m; }, bms = [], FILL = bm('#2B3350'), EDGE = bm('#C9D6F2'), LINE = bm('#A9CBF5'), THIN = bm('#6F8DBC'), CRK = bm('#FFFFFF');
  put(new THREE.Mesh(ringOf(0), EDGE), 0, 0, .014, plate); put(new THREE.Mesh(outline(-.03), FILL), 0, 0, .012, plate);
  const stroke = (pts, w, m, to, z) => { for (let i = 1; i < pts.length; i++) { const [a, b] = pts[i - 1], [c, d] = pts[i], l = Math.hypot(c - a, d - b), o = new THREE.Mesh(new THREE.PlaneGeometry(l + w * .5, w), m); o.rotation.z = Math.atan2(d - b, c - a); put(o, (a + c) / 2, (b + d) / 2, z, to); } };
  const glassD = put(new THREE.Group(), 0, .22, .02, plate), rr = (bx, tx, h, r) => { const s = new THREE.Path(), q = [[-bx, -h], [bx, -h], [tx, h], [-tx, h]], n = q.length; for (let i = 0; i < n; i++) { const a = q[(i + n - 1) % n], b = q[i], c = q[(i + 1) % n], da = Math.hypot(a[0] - b[0], a[1] - b[1]), dc = Math.hypot(c[0] - b[0], c[1] - b[1]), p = [b[0] + (a[0] - b[0]) * r / da, b[1] + (a[1] - b[1]) * r / da], e = [b[0] + (c[0] - b[0]) * r / dc, b[1] + (c[1] - b[1]) * r / dc]; i ? s.lineTo(...p) : s.moveTo(...p); s.quadraticCurveTo(...b, ...e); } s.closePath(); return s.getPoints(10).map(p => [p.x, p.y]); };
  stroke(rr(1.3, 1.08, .65, .18), .05, LINE, glassD, 0); stroke(rr(1.19, .99, .555, .13), .018, THIN, glassD, 0); for (const x of [-.95, .1]) { stroke([[x, -.53], [x + .78, -.36]], .03, LINE, glassD, .002); stroke([[x, -.53], [x + .1, -.65]], .03, LINE, glassD, .002); } stroke([[-.86, .1], [-.58, .42]], .022, THIN, glassD, 0); stroke([[-.7, .02], [-.36, .4]], .022, THIN, glassD, 0);
  const dash = []; const crackPath = (pts, k0, k1) => { const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push([pts[i - 1], pts[i], L, l]); L += l; } for (const [a, b, s, l] of seg) { const n = Math.max(1, Math.round(l / .13)), d = l / n; for (let i = 0; i < n; i++) { const m = (i + .5) / n, o = new THREE.Mesh(new THREE.PlaneGeometry(d * .7, .05), CRK); o.rotation.z = Math.atan2(b[1] - a[1], b[0] - a[0]); put(o, lerp(a[0], b[0], m), lerp(a[1], b[1], m), .012, glassD); dash.push([o, lerp(k0, k1, (s + m * l) / L)]); } } };
  crackPath([[-1.14, .3], [-.78, .12], [-.52, .3], [-.14, -.06], [.16, .1], [.5, -.24], [.8, -.1], [1.2, -.4]], 0, .92); crackPath([[-.14, -.06], [-.28, -.34], [-.1, -.6]], .45, .8); crackPath([[.16, .1], [.34, .36], [.28, .6]], .55, .95);
  for (const [x, y, r] of [[.78, -1.5, .2], [1.05, -1.8, .13], [1.2, -2.03, .08]]) { const s = put(new THREE.Group(), x, y, 0, bubble); put(new THREE.Mesh(new THREE.CircleGeometry(r, 40), EDGE), 0, 0, 0, s); put(new THREE.Mesh(new THREE.CircleGeometry(r - .035, 40), FILL), 0, 0, .01, s); small.push(s); }
  const puff = [...Array(10)].map((_, i) => { const a = i / 10 * 6.283 + .3, o = new THREE.Mesh(new THREE.PlaneGeometry(.22, .055), new THREE.MeshBasicMaterial({ color: '#C9D6F2', transparent: true })); o.rotation.z = a; o.userData.a = a; bubble.add(o); return o; });
  bubble.traverse(o => { if (o.isMesh) o.renderOrder = 10 + Math.round(o.position.z * 100) / 100; }); glassD.traverse(o => { if (o.isMesh) o.renderOrder = 11 + o.position.z; });

  /** cover {k, pull, settle}; kettle {k, steam, t, swing}; bubble {open, pop, crack}. All 0..1 except t (s) and swing (rad, +-.12) */
  const st = { cover: { k: 0, pull: 0, settle: 1 }, kettle: { k: 0, steam: 0, t: 0, swing: 0 }, bubble: { open: 0, pop: 0, crack: 0 } };
  g.set = (o = {}) => { for (const k in st) if (o[k]) Object.assign(st[k], o[k]); const C = st.cover, K = st.kettle, B = st.bubble;
    cover.visible = C.k > .001 && C.pull > .012; if (cover.visible) { drape(C.pull, C.settle); const a = clamp(C.k); for (const m of [sheet.material, pipe.material]) { m.transparent = a < .999; m.opacity = a; } }
    kettle.visible = K.k > .001; kettle.scale.setScalar(Math.max(.001, ease.back(clamp(K.k)))); kettle.rotation.z = clamp(K.swing, -.12, .12); sU.forEach((u, i) => { u.uT.value = K.t; u.uK.value = clamp(K.steam); steam[i].visible = K.steam > .002; steam[i].rotation.z = -kettle.rotation.z; });
    const op = clamp(B.open), pp = clamp(B.pop); bubble.visible = op > .001 && pp < .999; small.forEach((s, i) => s.scale.setScalar(Math.max(.001, ease.back(clamp(op * 2.6 - (2 - i) * .35))) * (1 - sm(0, .5, pp))));
    plate.scale.setScalar(Math.max(.001, ease.back(clamp((op - .3) / .7))) * (1 - .1 * ease.out(pp))); plate.visible = op > .3; for (const m of bms) m.opacity = 1 - sm(.1, .7, pp);
    dash.forEach(([m, k]) => { m.visible = B.crack > .001 && k <= B.crack; }); puff.forEach(m => { const d = .86 + .32 * ease.out(pp), a = m.userData.a; m.visible = pp > .02; m.position.set(Math.cos(a) * d * 2.1, Math.sin(a) * d, .03); m.material.opacity = (1 - pp) * sm(0, .15, pp); });
  };
  Object.assign(g, { cover, kettle, bubble }); g.set(); return g;
}

import { dimmer, keep } from './room.js';
/** Bed corner with quilt, curtain, 1 m tape, two signs. Origin: on the floor, place at (0,-4.2,0) like the room; control `x` = world x of the quilt's left edge.
 *  Bed 12 long, 5.8 deep (z -2.5..3.3), quilt top at 5.7. True scale: 1 m = 16.3 units. g.sleep and g.out are free groups (diameter 1.5, face +z). */
export default function ({ THREE, kit, P, clamp, ease, lerp, rng }) {
  const g = new THREE.Group(), { mat, mesh, rbox, tex, blob, label } = kit, flat = { cast: false }, bed = new THREE.Group(), lit = []; g.add(bed);
  const put = (o, x, y, z, to = bed) => { o.position.set(x, y, z); to.add(o); return o; }, use = m => (lit.push(m), m), PI = Math.PI;

  /** surface from fn(i,j,sway) -> [x,y,z,u,v]; the swung shape is a morph target, so sway costs nothing per frame */
  const surf = (nu, nv, fn, m, flip) => { const sh = s => { const p = [], uv = [], ix = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = fn(i / nu, j / nv, s); p.push(q[0], q[1], q[2]); uv.push(q[3], q[4]); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; ix.push(...(flip ? [a, c, b, b, c, d] : [a, b, c, b, d, c])); } }
      const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); G.setIndex(ix); G.computeVertexNormals(); return G; };
    return morph(sh(0), sh(1), m); };
  const swing = [], morph = (A, B, m) => { A.morphAttributes.position = [B.attributes.position]; A.morphAttributes.normal = [B.attributes.normal]; const o = mesh(A, m, flat); o.frustumCulled = false; swing.push(o); return o; };
  const outline = (pts, m) => { const t = s => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts(s).map(p => new THREE.Vector3(...p)), false, 'centripetal'), 160, .1, 6); const o = morph(t(0), t(1), m); o.renderOrder = 6; return o; };
  const lineM = () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, 1.3, 1.3), transparent: true });

  // quilt: one cloth unfolded flat in uv. ZF front edge, r = plan corner = one square, so the seam to the top lies in a stitch
  const ZF = 3.3, ZB = -2.5, TOP = 5.55, IN = .12, r = 1, LX = 12, HL = .5, HF = 2.3;
  const puff = (u, v) => .13 * Math.abs(Math.sin(PI * u) * Math.sin(PI * v)) ** .75;
  const quiltT = tex(512, 512, (c, w) => { const h = w / 2; [[0, 0, '#7E6FB5'], [1, 0, '#8F81C4'], [0, 1, '#8F81C4'], [1, 1, '#7E6FB5']].forEach(([x, y, k]) => { c.fillStyle = k; c.fillRect(x * h, y * h, h, h); }); c.strokeStyle = '#4F4486'; c.lineWidth = 9; for (const k of [0, h, w]) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, w); c.moveTo(0, k); c.lineTo(w, k); c.stroke(); } c.strokeStyle = '#C3B8EA'; c.lineWidth = 3; c.setLineDash([16, 12]); for (const k of [12, h + 12]) { c.beginPath(); c.moveTo(k, 0); c.lineTo(k, w); c.moveTo(0, k); c.lineTo(w, k); c.stroke(); } });
  quiltT.wrapS = quiltT.wrapT = THREE.RepeatWrapping; quiltT.repeat.set(.5, .5); const quiltM = use(mat.matte('#ffffff', { map: quiltT, roughness: .85, side: THREE.DoubleSide }));
  const LZ = ZF - r - ZB, ARC = PI / 2 * r, LF = LX - r - IN, LEN = LZ + ARC + LF, B = .5;   // B = bend radius over the edge
  const edgeAt = s => s < LZ ? [IN + r, ZB + s, -1, 0] : s < LZ + ARC ? (a => [IN + r, ZF - r, -Math.cos(a), Math.sin(a)])((s - LZ) / r) : [IN + r + s - LZ - ARC, ZF - r, 0, 1];
  const quilt = (s, d, w) => { const [cx, cz, nx, nz] = edgeAt(s), hem = lerp(HL, HF, ease.sine(clamp((s - LZ) / (ARC + 1.8)))), bend = B * PI / 2, run = r - B, drop = TOP - B - hem, D = d * (run + bend + drop); let o, y, no, ny;   // o = outwards from the inner line, y = height
    if (D < run) { o = D; y = TOP; no = 0; ny = 1; } else if (D < run + bend) { const a = (D - run) / B; o = run + B * Math.sin(a); y = TOP - B + B * Math.cos(a); no = Math.sin(a); ny = Math.cos(a); } else { o = r; y = TOP - B - (D - run - bend); no = 1; ny = 0; }
    const low = clamp((TOP - B - y) / (TOP - B - HL)), u = cx + nx * D, v = cz + nz * D, p = puff(u - IN, v - ZF), fold = -.1 * low * (1 + Math.sin(s * 2.4)) * .5, hemIn = -.12 * clamp((d - .965) / .035), lift = w * low * low;
    o += no * (p - .13) + fold + hemIn - lift * (.45 + .25 * Math.sin(s * 1.7)); y += ny * (p - .03) + lift * .12; return [cx + nx * o, y, cz + nz * o, u - IN, v - ZF]; };
  bed.add(surf(240, 84, (i, j, w) => quilt(i * LEN, j, w), quiltM));
  bed.add(surf(110, 48, (i, j) => { const x = IN + r + i * LF, z = lerp(ZB, ZF - r, j); return [x, TOP + puff(x - IN, z - ZF) - .03, z, x - IN, z - ZF]; }, quiltM, true));
  const qLine = lineM(), qo = outline(w => { const P = []; for (let i = 0; i <= 14; i++) P.push(quilt(LEN * (1 - i / 14), .985, w)); for (let j = 12; j >= 0; j--) P.push(quilt(0, j / 12, w)); for (let i = 1; i <= 6; i++) P.push([IN + r + LF * i / 6, TOP + .05, ZB]); return P.map(p => p.slice(0, 3)); }, qLine); bed.add(qo);

  // wooden frame, seen under the front hem; pillow on top near the left end, so it is in the picture at CAM-WIDE
  const woodM = use(mat.soft('#8A6A55', { roughness: .6 })), darkM = use(new THREE.MeshBasicMaterial({ color: '#0E1620' }));
  put(mesh(rbox(LX - .8, 1.15, .3, .08), woodM, flat), LX / 2 + .3, 2.05, 2.75); for (const [x, z] of [[.95, 2.7], [.95, -2], [LX - .6, 2.7]]) put(mesh(rbox(.55, 2.3, .5, .08), woodM, flat), x, 1.15, z);
  put(mesh(new THREE.BoxGeometry(LX - 1.2, 3.4, 4.2), darkM, flat), LX / 2 + .4, 3.3, -.1);
  const pilM = use(mat.matte('#EDE8F4', { roughness: .85 })), pil = (i, j, s) => { const a = i * 2 - 1, b = j * 2 - 1, t = Math.pow(Math.max(0, (1 - a ** 4) * (1 - b ** 4)), .5), pin = 1 - .1 * (1 - Math.abs(b)) * Math.abs(a) ** 6; return [a * 1.5 * pin, s * .58 * t, b * 1.15 * (1 - .1 * (1 - Math.abs(a)) * Math.abs(b) ** 6), i, j]; };
  const pillow = put(new THREE.Group(), 2.35, TOP + .55, .2); pillow.rotation.set(.16, -.16, .1); pillow.add(surf(36, 28, (i, j) => pil(i, j, 1), pilM, true), surf(36, 28, (i, j) => pil(i, j, -1), pilM)); const pb = put(blob(4, 3), 2.4, TOP + .12, .3); pb.rotation.x = -PI / 2; pb.renderOrder = 1;
  const under = put(blob(15.5, 9), LX / 2 + .2, .02, .5); under.rotation.x = -PI / 2; under.renderOrder = 1;

  // curtain: 7 folds, gathered at the rod, wider swing at the hem
  const CZ = -3.02, Y0 = .4, Y1 = 14.5, CX0 = 1, CX1 = 11, curt = (i, j, w) => { const k = 1 - j, a = i * 7 * 2 * PI, d = .2 + .14 * k; return [lerp(CX0, CX1, i) + .22 * Math.sin(a * 2 + .5) * (.4 + .6 * k) + w * k * k * (1.5 + .5 * Math.sin(i * 9)), lerp(Y0, Y1, j) + .07 * Math.cos(a) * k + w * k * .22, CZ + d * Math.sin(a), i, j]; };
  const curtM = use(mat.matte('#ffffff', { side: THREE.DoubleSide, roughness: .9, map: tex(1024, 256, (c, w, h) => { for (let x = 0; x < w; x++) { const s = Math.sin(x / w * 14 * PI) * .5 + .5, q = .76 + .24 * s; c.fillStyle = `rgb(${199 * q | 0},${185 * q | 0},${222 * (q * .9 + .1) | 0})`; c.fillRect(x, 0, 1, h); } c.fillStyle = 'rgba(60,46,96,.3)'; c.fillRect(0, h - 9, w, 2); const G = c.createLinearGradient(0, 0, 0, h); G.addColorStop(0, 'rgba(40,34,70,.28)'); G.addColorStop(.25, 'rgba(40,34,70,0)'); c.fillStyle = G; c.fillRect(0, 0, w, h); }) }));
  bed.add(surf(168, 20, curt, curtM));
  const cLine = lineM(), co = outline(w => { const P = []; for (let j = 0; j <= 10; j++) P.push(curt(0, 1 - j / 10, w)); for (let i = 1; i <= 42; i++) P.push(curt(i / 42, 0, w)); for (let j = 1; j <= 10; j++) P.push(curt(1, j / 10, w)); for (let i = 1; i <= 8; i++) P.push(curt(1 - i / 8, 1, w)); return P.map(p => [p[0], p[1], p[2] + .05]); }, cLine); bed.add(co);
  const rodM = use(mat.brushed('#8FA0B2')), rod = mesh(new THREE.CylinderGeometry(.13, .13, 11.4, 16), rodM, flat); rod.rotation.z = PI / 2; put(rod, 6, 14.72, CZ); for (const x of [.25, 11.75]) put(mesh(new THREE.SphereGeometry(.27, 20, 14), rodM, flat), x, 14.72, CZ);
  const ringG = new THREE.TorusGeometry(.2, .045, 8, 20); for (let i = 0; i < 8; i++) { const o = mesh(ringG, rodM, flat); o.rotation.y = PI / 2; put(o, 1.1 + i * 1.4, 14.66, CZ); }

  // tape: stands on a low slope toward the viewer, because flat on the floor it would be 4 px high in CAM-WIDE
  const tape = new THREE.Group(); g.add(tape); const tM = new THREE.MeshBasicMaterial({ transparent: true }), tkM = new THREE.MeshBasicMaterial({ color: '#1B2A36', transparent: true }), W = new THREE.Color('#F7F5F0'), GR = new THREE.Color(P.green);
  const strip = new THREE.Group(); strip.position.set(0, .03, 2.2); strip.rotation.x = -.35; tape.add(strip); const bar = new THREE.Mesh(new THREE.PlaneGeometry(1, .5), tM); bar.position.y = .25; strip.add(bar);
  const capG = rbox(.28, 1.5, .1, .05), caps = [0, 1].map(() => put(new THREE.Mesh(capG, tM), 0, .72, .03, strip)), TN = 39, ticks = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), tkM, TN), m4 = new THREE.Matrix4(); ticks.frustumCulled = false; strip.add(ticks);   // tick every .815 = 5 cm, grows out of the left end
  const lab = label('1 m', { size: 168, weight: 800, color: P.white, bg: '#14522F', pad: 44, radius: 70, border: P.green }); lab.rotation.x = -.2; const labP = put(new THREE.Group(), 0, 2.35, 2.3, tape); labP.add(lab);

  // signs: coin with a printed face, a tick badge lower right
  const sign = (face, draw) => { const s = new THREE.Group(), k = new THREE.Group(); s.add(k); g.add(s); const rim = mesh(new THREE.CylinderGeometry(.75, .75, .12, 64), mat.soft(face), flat); rim.rotation.x = PI / 2; rim.position.z = -.061; const edge = mesh(new THREE.TorusGeometry(.715, .035, 10, 72), new THREE.MeshBasicMaterial({ color: '#F4F0EA' }), flat);
    const f = new THREE.Mesh(new THREE.CircleGeometry(.71, 64), new THREE.MeshBasicMaterial({ map: tex(512, 512, c => { c.fillStyle = face; c.fillRect(0, 0, 512, 512); c.lineJoin = c.lineCap = 'round'; draw(c); }) })); f.position.z = .003; k.add(rim, edge, f);
    // badge: grey power sign with a red stroke through it = heater off (not a green tick, which reads as 'this is fine')
    const t = new THREE.Group(); t.position.set(.5, -.5, .06); const bd = new THREE.Mesh(new THREE.CircleGeometry(.37, 48), new THREE.MeshBasicMaterial({ color: '#F4F0EA' })), gd = new THREE.Mesh(new THREE.CircleGeometry(.33, 48), new THREE.MeshBasicMaterial({ map: tex(256, 256, c => { c.fillStyle = '#4A535C'; c.fillRect(0, 0, 256, 256); c.lineCap = 'round'; c.strokeStyle = '#D5DADF'; c.lineWidth = 24; c.beginPath(); c.arc(128, 138, 62, -Math.PI / 2 + .6, Math.PI * 1.5 - .6); c.stroke(); c.beginPath(); c.moveTo(128, 50); c.lineTo(128, 126); c.stroke(); for (const [w, k] of [[46, '#4A535C'], [24, '#FF5A4F']]) { c.strokeStyle = k; c.lineWidth = w; c.beginPath(); c.moveTo(56, 56); c.lineTo(200, 200); c.stroke(); } }) })); gd.position.z = .004;
    t.add(bd, gd); k.add(t); return { s, k, t }; };
  const sleep = sign('#24407A', c => { c.fillStyle = '#FFE08A'; c.beginPath(); c.arc(268, 178, 92, 0, 7); c.fill(); c.fillStyle = '#24407A'; c.beginPath(); c.arc(312, 150, 80, 0, 7); c.fill(); c.fillStyle = '#F4F0EA'; for (const [x, y, q] of [[366, 128, 11], [392, 212, 8], [146, 132, 8]]) { c.beginPath(); c.arc(x, y, q, 0, 7); c.fill(); }
    c.beginPath(); c.moveTo(112, 318); c.quadraticCurveTo(256, 268, 400, 318); c.quadraticCurveTo(384, 362, 400, 410); c.quadraticCurveTo(256, 446, 112, 410); c.quadraticCurveTo(128, 362, 112, 318); c.fill(); c.strokeStyle = '#9DB0D6'; c.lineWidth = 9; c.beginPath(); c.moveTo(180, 352); c.quadraticCurveTo(256, 378, 332, 352); c.stroke(); });
  const out = sign('#2B6470', c => { c.fillStyle = '#F4F0EA'; c.fillRect(118, 92, 190, 318); c.fillStyle = '#143740'; c.fillRect(138, 112, 150, 298); c.fillStyle = '#E0A868'; c.beginPath(); c.moveTo(138, 112); c.lineTo(208, 146); c.lineTo(208, 440); c.lineTo(138, 410); c.fill(); c.fillStyle = '#5E3B1C'; c.beginPath(); c.arc(192, 296, 9, 0, 7); c.fill();
    c.fillStyle = c.strokeStyle = '#FFD34D'; c.beginPath(); c.arc(330, 166, 36, 0, 7); c.fill(); const L = (w, ...p) => { c.lineWidth = w; c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke(); }; L(50, [322, 232], [312, 298]); L(26, [318, 310], [356, 352], [348, 412]); L(26, [310, 310], [284, 360], [244, 398]); L(20, [326, 228], [374, 272], [408, 258]); L(20, [318, 228], [272, 262], [262, 302]); });

  const dim = dimmer(lit);
  /** x: world x of the quilt's left edge. sway -1..1 (0 = rest): drive it with wobble(). tape0, tape1: world x. tapeA, ok, sleep, out, tick (both badges), dim 0..1.
   *  tickSleep, tickOut: same badge for one sign (null = follow tick). flashQuilt, flashCurtain 0..1: white outline */
  g.set = keep({ x: 7, sway: 0, tape0: 2.65, tape1: 19, tapeA: 0, ok: 0, sleep: 0, out: 0, tick: 0, tickSleep: null, tickOut: null, flashQuilt: 0, flashCurtain: 0, dim: 0 }, s => {
    bed.position.x = s.x; for (const o of swing) o.morphTargetInfluences[0] = s.sway; qo.visible = s.flashQuilt > .001; qLine.opacity = clamp(s.flashQuilt); co.visible = s.flashCurtain > .001; cLine.opacity = clamp(s.flashCurtain);
    const A = clamp(s.tapeA), L = Math.max(.001, s.tape1 - s.tape0), ok = clamp(s.ok); tape.visible = A > .001 && L > .01; tape.position.x = s.tape0; bar.scale.x = L; bar.position.x = L / 2; caps[0].position.x = .14; caps[1].position.x = Math.max(.14, L - .14); tM.opacity = tkM.opacity = A; tM.color.copy(W).lerp(GR, ok);
    let n = 0; for (let i = 1; i <= TN; i++) { const x = i * .815; if (x > L - .3) break; const h = i % 5 ? .2 : .34; ticks.setMatrixAt(n++, m4.makeScale(.09, h, 1).setPosition(x, .5 - h / 2, .012)); } ticks.count = n; ticks.visible = n > 0; ticks.instanceMatrix.needsUpdate = true;
    labP.position.x = L * .4; labP.visible = ok > .001; labP.scale.setScalar(Math.max(.001, ease.back(ok))); lab.material.opacity = A;
    for (const [q, v, t] of [[sleep, s.sleep, s.tickSleep ?? s.tick], [out, s.out, s.tickOut ?? s.tick]]) { q.k.visible = v > .001; q.k.scale.setScalar(Math.max(.001, ease.back(clamp(v)))); q.t.visible = t > .001; q.t.scale.setScalar(Math.max(.001, ease.back(clamp(t)))); }
    dim(clamp(s.dim));
  });
  Object.assign(g, { tape, sleep: sleep.s, out: out.s }); g.set(); return g;
}

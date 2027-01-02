/** HERO car: small rounded toy hatchback, front toward +z. No real make. 4.4 wide (4.7 with mirrors), 4.0 tall, 7.2 long.
 *  ORIGIN = centre of the footprint on the ground. car.glass = Group at the windshield centre (x right, y up along the glass, z out of it; 3.3 x 2.35).
 *  Geometry, frost texture and plain materials are made once and shared by every car of every scene; only the uniforms belong to one car. */
import { GLASS } from './poses.js';
const TAU = Math.PI * 2, GH = Math.hypot(GLASS.ty - GLASS.by, GLASS.tz - GLASS.bz) / 2, SA = Math.sin(-GLASS.rx), CA = Math.cos(GLASS.rx), TW = 1024, TH = 714;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const cache = {}; const once = (k, f) => (cache[k] ??= f());

/** NIGHT: the engine lights are warm and fixed, so every solid surface is cooled and darkened in its own shader and gets a cold edge light from above.
 *  night(material, {head, color, key, uniforms}) also takes extra fragment code (color = after color_fragment). */
export function night(m, { dark = [.32, .32, .43], rim = 1, rimBy = '1.', vhead = '', vert = '', head = '', color = '', rough = '', key = '', uniforms = {} } = {}) {
  const V = a => `vec3(${a.map(x => x.toFixed(3)).join()})`;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, uniforms);
    s.vertexShader = vhead + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${vert}`);
    s.fragmentShader = head + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>\n${color}`).replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${rough}`)
      .replace('#include <opaque_fragment>', `{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.);float up=dot(normal,normalize((viewMatrix*vec4(.25,1.,-.15,0.)).xyz));outgoingLight=outgoingLight*${V(dark)}+vec3(.20,.36,.78)*(${rimBy}*pow(1.-nv,5.5)*smoothstep(-.25,.9,up)*${(1.25 * rim).toFixed(3)});}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => `wf-night${dark}${rim}${key}`; return m;
}

/** FROST picture, 1024 x 714 over the whole glass. R = white of the crystals, G = outward fern tips (shape of the moving front), B = relief light, 0.5 = flat. Linear data. */
export const frostTexture = ({ THREE, rng }) => once('frost', () => {
  const rnd = rng(37), R = (a, b) => a + (b - a) * rnd(), cv = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d', { willReadFrequently: true }); g.lineCap = 'round'; return g; };
  /** one feather: soft leaf behind, curved stem, barbs at about 55 deg that carry their own barbs */
  const fern = (g, x, y, a, L, { curl = 0, w = 3, v = 1, leaf = 0, wide = .34, fine = 1 } = {}) => {
    const n = Math.max(6, L / 7 | 0), P = []; let px = x, py = y, pa = a; for (let i = 0; i <= n; i++) { P.push([px, py, pa]); px += Math.cos(pa) * L / n; py += Math.sin(pa) * L / n; pa += curl / n; }
    const len = k => L * wide * Math.sin(Math.PI * Math.min(1, .12 + .88 * k) ** .7) * (1 - .35 * k), C = x => { const q = Math.round(255 * x); return `rgb(${q},${q},${q})`; };
    if (leaf) { const q = Math.round(255 * leaf); for (const [f, al] of [[1.25, .30], [.95, .35], [.6, .45]]) { g.beginPath(); P.forEach(([X, Y, A], i) => { const l = len(i / n) * f; g.lineTo(X + Math.cos(A - 1.1) * l, Y + Math.sin(A - 1.1) * l); }); [...P].reverse().forEach(([X, Y, A], i) => { const l = len(1 - i / n) * f; g.lineTo(X + Math.cos(A + 1.1) * l, Y + Math.sin(A + 1.1) * l); }); g.closePath(); g.fillStyle = f > 1 ? `rgba(20,20,20,${al})` : `rgba(${q},${q},${q},${al})`; g.fill(); } }
    for (let i = 1; i < n; i++) { const k = i / n, [X, Y, A] = P[i]; for (const s of [-1, 1]) { const l = len(k) * R(.72, 1.1), b = A + s * (.95 + R(-.06, .06)), ex = X + Math.cos(b) * l, ey = Y + Math.sin(b) * l; g.strokeStyle = C(v * R(.66, .98)); g.lineWidth = Math.max(.9, w * .55 * (1 - .5 * k)); g.beginPath(); g.moveTo(X, Y); g.quadraticCurveTo(X + Math.cos(b) * l * .6, Y + Math.sin(b) * l * .6, ex + Math.cos(A) * l * .12, ey + Math.sin(A) * l * .12); g.stroke();
      if (fine && l > 14) for (let q = .3; q < .95; q += 7 / l) { const m = l * .26 * (1.1 - q), c = b - s * .9; g.lineWidth = .9; g.beginPath(); g.moveTo(X + Math.cos(b) * l * q, Y + Math.sin(b) * l * q); g.lineTo(X + Math.cos(b) * l * q + Math.cos(c) * m, Y + Math.sin(b) * l * q + Math.sin(c) * m); g.stroke(); } } }
    for (let i = 1; i <= n; i++) { g.strokeStyle = C(v); g.lineWidth = Math.max(1, w * (1 - .75 * i / n)); g.beginPath(); g.moveTo(P[i - 1][0], P[i - 1][1]); g.lineTo(P[i][0], P[i][1]); g.stroke(); }
  };
  const star = (g, x, y, r) => { const a = R(0, 1); g.fillStyle = 'rgb(26,26,26)'; g.beginPath(); g.arc(x, y, r * .8, 0, 7); g.fill(); for (let i = 0; i < 6; i++) fern(g, x, y, a + i * TAU / 6, r * R(.8, 1.1), { w: 3.2, wide: .42, fine: 0 }); };
  const A = cv(); A.fillStyle = '#303030'; A.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 700; i++) fern(A, R(0, TW), R(0, TH), R(0, TAU), R(30, 80), { curl: R(-.8, .8), w: 2, v: R(.35, .7), wide: .22, fine: 0 });
  // feathers from nuclei in the middle first, then the long ones that grow in from the rim, short ones on top
  const plume = (x, y, a, L, o = {}) => { const curl = R(-1.3, 1.3), w = o.w || 5; for (const d of [-.34, .30, 0]) fern(A, x, y, a + d + R(-.06, .06), L * (d ? R(.45, .7) : 1), { curl: curl + d * 1.2, w: d ? w * .7 : w, leaf: R(.30, .5), wide: R(.17, .24), v: R(.86, 1) }); };
  for (let i = 0; i < 16; i++) { const x = TW * (.12 + .76 * ((i * .618 + .13) % 1)), y = TH * (.16 + .68 * ((i * .382 + .3) % 1)), a = R(0, 6), n = 4; for (let j = 0; j < n; j++) plume(x, y, a + j * TAU / n + R(-.3, .3), R(90, 190), { w: 4 }); }
  const edge = []; for (let s = 0; s < 2 * (TW + TH); s += 50) { const q = s + R(-16, 16), [x, y, a] = q < TW ? [q, TH + 6, -Math.PI / 2] : q < TW + TH ? [TW + 6, TH - (q - TW), Math.PI] : q < 2 * TW + TH ? [TW - (q - TW - TH), -6, Math.PI / 2] : [-6, q - 2 * TW - TH, 0], c = Math.atan2(TH / 2 - y, TW / 2 - x), d = Math.atan2(Math.sin(c - a), Math.cos(c - a)); edge.push([x, y, a + d * .4 + R(-.45, .45), 130 + 330 * rnd() ** 1.4]); }
  edge.sort((p, q) => q[3] - p[3]).forEach(([x, y, a, L]) => plume(x, y, a, L, { w: 6 }));
  for (let i = 0; i < 16; i++) star(A, TW * R(.06, .94), TH * R(.07, .93), R(15, 28));
  const B = cv(); B.fillStyle = '#000'; B.fillRect(0, 0, TW, TH);
  for (let i = 0; i < 900; i++) { const x = R(0, TW), y = R(0, TH), a = Math.atan2((y - TH / 2) * 1.2, x - TW / 2) + R(-.35, .35); fern(B, x, y, a, R(36, 84), { curl: R(-.3, .3), w: 3.4, v: R(.55, 1), leaf: .3, wide: .3, fine: 0 }); }
  const a = A.getImageData(0, 0, TW, TH), b = B.getImageData(0, 0, TW, TH).data, D = a.data, src = new Float32Array(TW * TH), blur = new Float32Array(TW * TH);
  for (let i = 0; i < src.length; i++) src[i] = D[i * 4];
  const at = (x, y) => src[cl(y, 0, TH - 1) * TW + cl(x, 0, TW - 1)]; for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { let s = 0; for (let j = -3; j <= 3; j += 3) for (let i = -3; i <= 3; i += 3) s += at(x + i, y + j); blur[y * TW + x] = s / 9; }
  const bl = (x, y) => blur[cl(y, 0, TH - 1) * TW + cl(x, 0, TW - 1)];
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const i = (y * TW + x) * 4; D[i + 1] = b[i]; D[i + 2] = cl(128 + (bl(x + 3, y + 3) - bl(x - 3, y - 3)) * .9, 0, 255); }
  A.putImageData(a, 0, 0); const t = new THREE.CanvasTexture(A.canvas); t.anisotropy = 8; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t;
});

/** geometry of one car: everything that never moves in ONE mesh (colour, roughness, metal, own light and part number per vertex) */
function build({ THREE, kit }) {
  const V3 = (x, y, z) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c), out = { position: [], normal: [], color: [], aM: [] };
  const weld = geo => { const p = geo.attributes.position, ix = geo.index, map = new Map(), pos = [], id = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2e3)).join(); if (!map.has(k)) { map.set(k, pos.length / 3); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } id.push(map.get(k)); }
    const g = new THREE.BufferGeometry(), I = []; const n = ix ? ix.count : p.count; for (let i = 0; i < n; i += 3) { const t = [0, 1, 2].map(j => id[ix ? ix.getX(i + j) : i + j]); if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) I.push(...t); } g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  /** part: 0 plain, 1 painted body (seams, frost dust) */
  const merge = (list, o) => { for (const [geo, c, [rough = .5, metal = 0, self = 0, part = 0] = []] of list) { const g = geo.index ? geo.toNonIndexed() : geo, col = C(c), n = g.attributes.position.count; for (let i = 0; i < n * 3; i++) { o.position.push(g.attributes.position.array[i]); o.normal.push(g.attributes.normal.array[i]); } for (let i = 0; i < n; i++) { o.color.push(col.r, col.g, col.b); o.aM.push(rough, metal, self, part); } }
    const G = new THREE.BufferGeometry(); for (const k in o) G.setAttribute(k, new THREE.Float32BufferAttribute(o[k], k === 'aM' ? 4 : 3)); G.computeBoundingSphere(); return G; };
  /** pillow box: rounded edges, more points near them, then bent by f */
  const sbox = (w, h, d, r, [nx, ny, nz], f) => { const g = new THREE.BoxGeometry(2, 2, 2, nx, ny, nz), p = g.attributes.position, H = [w / 2, h / 2, d / 2], v = V3(), q = V3(), e = t => Math.sign(t) * (1 - (1 - Math.abs(t)) ** 1.7);
    for (let i = 0; i < p.count; i++) { v.set(e(p.getX(i)) * H[0], e(p.getY(i)) * H[1], e(p.getZ(i)) * H[2]); q.set(...['x', 'y', 'z'].map((k, j) => cl(v[k], -(H[j] - r), H[j] - r))); v.sub(q); if (v.lengthSq() > 1e-9) v.setLength(r); v.add(q); if (f) f(v); p.setXYZ(i, v.x, v.y, v.z); } return weld(g); };
  const RED = '#B5483A', parts = [], add = (g, c, m) => parts.push([g, c, m]), PAINT = [.5, 0, 0, 1];
  // ---------- lower body: bonnet falls forward, soft wings over the lamps, front bowed in plan
  const nose = x => -.26 * (Math.abs(x) / 2.2) ** 2.4;
  const shape = v => { const k = cl((v.y + .75) / 1.5), f = sm(1.0, 3.7, v.z), b = sm(-1.5, -3.6, v.z), ax = Math.abs(v.x), top = 1.9 - .40 * cl((v.z - 1.15) / 2.25) ** 1.15; v.x *= 1 - .05 * f * f - .09 * b * b - .05 * (1 - k) ** 2;
    v.y = lerp(.38, top, k) + k * k * (.07 * (1 - (ax / 2.2) ** 2) + .13 * f * Math.exp(-(((ax - 1.62) / .36) ** 2)) - .05 * f * Math.exp(-(((ax - 1.0) / .25) ** 2))); v.z += nose(v.x) * sm(1.8, 3.4, v.z) - nose(v.x) * sm(-2, -3.4, v.z); };
  add(sbox(4.4, 1.5, 7.2, .42, [30, 14, 34], shape), RED, PAINT);
  add(sbox(4.0, .5, 6.6, .1, [2, 2, 2], v => { v.y += .46; }), '#0b0d12', [.9]);
  // ---------- cabin: tube swept back from the windshield plane. Loops are drawn in glass units (x, v)
  const loop = ({ b, t, y0, y1, rb, rt }) => { const c = [[b, y0, rb], [t, y1, rt], [-t, y1, rt], [-b, y0, rb]], P = [], n = 4; for (let i = 0; i < n; i++) { const [x, y, r] = c[i], [px, py] = c[(i + 3) % n], [qx, qy] = c[(i + 1) % n], a = V3(px - x, py - y, 0), d = V3(qx - x, qy - y, 0), half = Math.acos(cl(a.clone().normalize().dot(d.clone().normalize()), -1, 1)) / 2, l = r / Math.tan(half); a.setLength(l); d.setLength(l); for (let k = 0; k <= 7; k++) { const u = k / 7; P.push([x + a.x * (1 - u) ** 2 + d.x * u * u, y + a.y * (1 - u) ** 2 + d.y * u * u]); } const S = [x + d.x, y + d.y], [nx, ny, nr] = c[(i + 1) % n], back = V3(x - nx, y - ny, 0), fw = V3(c[(i + 2) % n][0] - nx, c[(i + 2) % n][1] - ny, 0), h2 = Math.acos(cl(back.clone().normalize().dot(fw.normalize()), -1, 1)) / 2; back.setLength(nr / Math.tan(h2)); for (let k = 1; k < 10; k++) P.push([lerp(S[0], nx + back.x, k / 10), lerp(S[1], ny + back.y, k / 10)]); } return P; };
  const toCar = (x, v, z = 0) => [x, GLASS.y + v * CA + z * SA, GLASS.z - v * SA + z * CA];
  const skin = (rings, closed = false) => { const n = rings[0].length, pos = rings.flat(2), I = []; for (let k = 0; k < rings.length - 1; k++) for (let j = 0; j < n; j++) { const q = (j + 1) % n, a = k * n + j, b = k * n + q; I.push(a, b + n, b, a, a + n, b + n); } if (closed) { const o = (rings.length - 1) * n, c = rings.at(-1).reduce((s, p) => s.map((v, i) => v + p[i] / n), [0, 0, 0]); pos.push(...c); for (let j = 0; j < n; j++) I.push(o + j, rings.length * n, o + (j + 1) % n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  const pane = { b: GLASS.bx, t: GLASS.tx, y0: -GH, y1: GH, rb: .22, rt: .3 }, Lg = loop(pane), grow = (d, o = {}) => loop({ b: pane.b + d, t: pane.t + d, y0: pane.y0 - d, y1: pane.y1 + d, rb: .22 + d, rt: .3 + d, ...o });
  const Lo = loop({ b: 1.97, t: 1.68, y0: -GH - .2, y1: GH + .27, rb: .25, rt: .52 }), inset = (L, d) => L.map(([x, y]) => [x * (1 - d / 1.8), y * (1 - d / 1.3)]);
  const rear = L => L.map(([x, v]) => { const h = (v + GH) / (2 * GH), y = GLASS.y + v * CA; return [x * lerp(.98, .93, h), y - .05 * h, lerp(-3.25, -2.75, h)]; });
  const F0 = Lo.map(([x, v]) => toCar(x, v)), F1 = rear(Lo), tube = (k, d = 0) => F0.map((p, j) => { const q = F1[j], h = sm(.2, 1, (Lo[j][1] + GH) / (2 * GH)), r = Math.sqrt(1 - cl((k - .86) / .14) ** 2 * .55); return [lerp(p[0], q[0], k) * lerp(.93, 1, r) * (1 + d / 1.8), lerp(p[1], q[1], k) + .15 * h * Math.sin(Math.PI * cl(k * .9 + .06)) * 1 - (1 - r) * .3 * h + d * h, lerp(p[2], q[2], k)]; });
  add(skin([Lg.map(([x, v]) => toCar(x * .985, v * .985, -.1)), grow(.01).map(p => toCar(...p, .0)), inset(Lo, .12).map(p => toCar(...p, .045)), inset(Lo, .05).map(p => toCar(...p, .035)), F0, ...[.06, .15, .3, .45, .6, .75, .86, .92, .96, 1].map(k => tube(k))].map(r => r.slice()), true), RED, PAINT);
  // rubber frame round the glass
  add(skin([grow(-.055).map(p => toCar(...p, .0)), grow(-.05).map(p => toCar(...p, .045)), grow(-.01).map(p => toCar(...p, .06)), grow(.03).map(p => toCar(...p, .045)), grow(.035).map(p => toCar(...p, -.02))]), '#07090d', [.55]);
  // side windows, only a hint
  const n = Lo.length, side = (j0, j1) => { const rows = [.16, .3, .5, .7, .84].map(k => { const a = tube(k, .012); return Array.from({ length: j1 - j0 + 1 }, (_, i) => a[(j0 + i) % n]); }), w = rows[0].length, I = []; rows.slice(1).forEach((_, r) => { for (let i = 0; i < w - 1; i++) { const a = r * w + i; I.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); } }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(rows.flat(2), 3)); g.setIndex(I); g.computeVertexNormals(); return g; };
  add(side(9, 15), '#0d1524', [.15]); add(side(n - 9, n - 3), '#0d1524', [.15]);
  // ---------- inside, seen through the glass: dark liner, dashboard, two seats, wheel
  const inner = skin([.02, .5, .97].map(k => tube(k, -.10)), true); { const I = inner.index.array; for (let i = 0; i < I.length; i += 3) { const t = I[i]; I[i] = I[i + 1]; I[i + 1] = t; } inner.computeVertexNormals(); } add(inner, '#0a0e18', [.95, 0, .25]);
  const move = (g, x, y, z, rx = 0, ry = 0, rz = 0) => { g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x, y, z); return g; };
  add(move(sbox(3.3, .34, .9, .15, [8, 4, 4]), 0, 1.86, .62), '#171d2b', [.9, 0, .2]);
  for (const x of [-.78, .78]) { add(move(sbox(1.08, 1.5, .4, .19, [8, 8, 4]), x, 2.2, -1.15, -.12), '#5b6a88', [.9, 0, 1]); add(move(sbox(.62, .4, .26, .13, [6, 6, 4]), x, 3.16, -1.25, -.12), '#64759a', [.9, 0, 1]); }
  add(move(new THREE.TorusGeometry(.4, .05, 8, 28), .78, 2.28, .08, -.45), '#8292b4', [.6, 0, 1]); add(move(new THREE.BoxGeometry(.74, .07, .04), .78, 2.28, .08, -.45), '#8292b4', [.6, 0, 1]);
  add(move(sbox(.52, .15, .08, .035, [6, 3, 2]), 0, 3.28, -.15, -.2), '#2b3448', [.5, 0, .8]);
  // ---------- face
  const STEEL = '#aeb7c6', nz = x => 3.6 + nose(x);
  for (const s of [-1, 1]) { const X = s * 1.62, Z = 3.47, yaw = s * .2, T = (g, x = 0, y = 0, z = 0) => { g.rotateY(yaw); g.translate(X + x, 1.12 + y, Z + z); return g; };
    const pod = new THREE.CylinderGeometry(.40, .44, .22, 32); pod.rotateX(Math.PI / 2); add(T(pod), RED, [.5]);
    add(T(new THREE.TorusGeometry(.355, .05, 10, 40), s * .02, 0, .11), STEEL, [.3, .9]);
    const lens = new THREE.SphereGeometry(.345, 28, 12, 0, TAU, 0, Math.PI / 2); lens.rotateX(Math.PI / 2); lens.scale(1, 1, .42); add(T(lens, s * .02, 0, .09), '#77869f', [.12, .1, .15]);
    add(move(sbox(.36, .25, .3, .12, [8, 6, 6]), s * 2.16, 2.16, .95, 0, s * -.15), RED, [.5]); add(move(new THREE.CylinderGeometry(.05, .06, .3, 8), s * 1.98, 2.02, .95, 0, 0, s * .9), '#12151c', [.6]);
    for (const z of [2.25, -2.3]) { const w = new THREE.CylinderGeometry(.65, .65, .5, 32), h = new THREE.CylinderGeometry(.36, .36, .04, 20); w.rotateZ(Math.PI / 2); w.translate(s * 1.72, .65, z); h.rotateZ(Math.PI / 2); h.translate(s * 1.98, .65, z); add(w, '#0d0f14', [.9]); add(h, STEEL, [.4, .8]); }
  }
  const bow = (up, z0) => v => { v.y += up * v.x * v.x; v.z += z0 + nose(v.x); };
  add(move(sbox(1.96, .40, .14, .065, [20, 6, 2], bow(.07, 0)), 0, 1.06, 3.6), STEEL, [.35, .8]); add(move(sbox(1.82, .27, .14, .06, [20, 6, 2], bow(.07, .015)), 0, 1.065, 3.6), '#06080c', [.7]); add(move(sbox(1.8, .055, .1, .02, [20, 2, 2], bow(.07, .05)), 0, 1.065, 3.6), STEEL, [.35, .8]);
  add(sbox(4.24, .28, .34, .13, [30, 8, 6], v => { v.y += .56; v.z += 3.58 + nose(v.x) * 1.15; }), '#39404f', [.6]);
  add(move(sbox(1.22, .36, .05, .02, [2, 2, 1]), 0, .6, nz(0) + .19), '#c4cddb', [.5]);
  const body = merge(parts, out);
  // ---------- glass: rings of the same loop, bowed
  const gr = []; for (let i = 0; i <= 10; i++) { const s = i / 10; gr.push(Lg.map(([x, v]) => [x * s, v * s, GLASS.bow * (1 - s * s) + .004])); } const glass = skin(gr);
  // ---------- wiper: pivot at 0, arm along +x, z = out of the glass
  const W = [[move(new THREE.CylinderGeometry(.075, .085, .1, 16), 0, 0, .04, Math.PI / 2), '#171b24', [.5]], [move(new THREE.BoxGeometry(.8, .055, .035), .4, .03, .095, 0, 0, .06), '#171b24', [.5]], [move(new THREE.BoxGeometry(1.4, .035, .05), .74, .085, .085), '#0a0c11', [.6]], [move(new THREE.BoxGeometry(.5, .05, .03), .74, .085, .115), '#242a36', [.4]]];
  const wiper = merge(W.map(([g, ...r]) => [g, ...r]), { position: [], normal: [], color: [], aM: [] });
  // ---------- flying crystal: flat star with six uneven blades
  const cp = []; for (let i = 0; i < 6; i++) { const a = i * TAU / 6, L = [1, .8, .95, .75, 1, .86][i], q = (r, b) => [Math.cos(a + b) * r, Math.sin(a + b) * r, 0]; cp.push(...[0, 0, 0], ...q(.34, -.42), ...q(L, 0), ...[0, 0, 0], ...q(L, 0), ...q(.34, .42)); for (const s of [-1, 1]) { const m = q(L * .45, 0), e = q(L * .74, s * .36), d = q(L * .62, 0); cp.push(...m, ...(s < 0 ? [...e, ...d] : [...d, ...e])); } }
  const star = new THREE.BufferGeometry(); star.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3));
  return { body, glass, wiper, star };
}

const GV = 'varying vec2 vG;varying vec3 vN,vE;void main(){vG=position.xy;vec4 m=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vE=-m.xyz;gl_Position=projectionMatrix*m;}';
/** glass, chill, frost, gleam and glints in one see-through surface (premultiplied) */
const GF = `uniform sampler2D tF;uniform float uF,uC,uG,uS,uT;varying vec2 vG;varying vec3 vN,vE;
void main(){vec2 q=vG/vec2(${GLASS.bx.toFixed(3)},${GH.toFixed(4)}),uv=q*.5+.5;float h=uv.y,nv=abs(dot(normalize(vN),normalize(vE))),e=max(abs(q.x)/mix(1.,.853,h),abs(q.y));
  float s=vG.x+vG.y*.55,st=smoothstep(.25,.33,s)*(1.-smoothstep(.72,.8,s))+.7*smoothstep(.9,.97,s)*(1.-smoothstep(1.06,1.13,s));
  vec3 c=vec3(.006,.012,.030)*.45;float a=.45;c+=vec3(.030,.062,.15)*(.12+.88*h*h)+vec3(.06,.10,.19)*st*(.25+.75*h)+vec3(.05,.10,.22)*smoothstep(.86,1.,e);
  float ck=uC*smoothstep(-.18,.18,h-1.+uC*1.36);c=mix(c,c*.6+vec3(.035,.155,.42)*(.65+.5*h),ck);a=mix(a,.66,ck);
  if(uF>0.){vec4 t=texture2D(tF,uv);float d=length(q)/1.4143,A=uF*1.2-.1-d+.11*(t.g-.5),w=fwidth(A)*.75+.006,m=smoothstep(-w,w,A);
    float cr=smoothstep(.10,.86,t.r),rim=smoothstep(.55,1.,e),L=clamp(cr*.92+.10+.16*rim+(t.b-.5)*.45,0.,1.);
    vec3 f=mix(vec3(.22,.35,.58),vec3(.93,.98,1.05),L);float fa=mix(.80,.98,L);f+=vec3(.55,.6,.65)*smoothstep(.05,0.,A)*(1.-smoothstep(.97,1.,uF));
    vec2 g=floor(vG*26.);float n=fract(sin(dot(g,vec2(12.9898,78.233)))*43758.5453);float sp=step(.965,n)*smoothstep(.36,.05,length(fract(vG*26.)-.5));f+=sp*(.55+uS*.9*sin(uT*9.+n*900.))*vec3(1.,1.05,1.1);
    c=mix(c,f*fa,m*1.)*1.+0.;a=mix(a,fa,m);
    if(uS>0.){for(int i=0;i<6;i++){float fi=float(i);vec2 p=vec2(-1.25+fi*.5,.62*sin(fi*2.4+.6));vec2 r=vG-p;float k=pow(max(0.,sin(uT*5.2+fi*2.1)),3.)*uS*m,z=.16+.22*k;
      float l=length(r),hl=exp(-l*l/(z*z*.5));c=mix(c,c*vec3(.50,.62,.80),hl*k*.7);float x=exp(-abs(r.x)*36.)*max(0.,1.-abs(r.y)/z)+exp(-abs(r.y)*36.)*max(0.,1.-abs(r.x)/z)+exp(-l*l*1100.)*1.4;c+=vec3(1.5,1.7,1.9)*x*k;}}}
  if(uG>0.&&uG<1.){float x=vG.x+vG.y*.5-mix(-2.9,2.9,uG),b=exp(-x*x*26.)+.6*exp(-(x+.42)*(x+.42)*160.);b*=smoothstep(0.,.08,uG)*smoothstep(1.,.92,uG);if(uF>0.)c*=1.-.42*uF*exp(-x*x*3.5)*smoothstep(0.,.08,uG)*smoothstep(1.,.92,uG);c+=vec3(.62,.78,1.)*b*(.85+.9*uF);a=min(1.,a+.3*b);}
  gl_FragColor=vec4(c,a);}`;

export default function (S) {
  const { THREE, kit, rng } = S, g = new THREE.Group(), { body, glass: glassG, wiper, star } = once('geo', () => build(S)), f = (v = 0) => ({ value: v }), frost = frostTexture(S);
  const U = { tF: f(frost), uF: f(), uC: f(), uG: f(), uS: f(), uT: f(), uDust: f(), uB: f() };
  const VA = { vhead: 'attribute vec4 aM;varying vec4 vM;varying vec3 vO,vON;\n', vert: 'vM=aM;vO=position;vON=normal;' };
  const solid = dusty => night(kit.mat.matte('#ffffff', { vertexColors: true, envMapIntensity: .5 }), { ...VA, uniforms: U, rimBy: '(1.-max(dk,min(1.,vM.z*5.)))*(1.-.4*fd)', key: 'car' + +dusty, head: 'varying vec4 vM;varying vec3 vO,vON;uniform sampler2D tF;uniform float uDust;float fd=0.,dk=0.;\n',
    color: `totalEmissiveRadiance+=vColor.rgb*vM.z*.22;if(vM.w>.5){float ax=abs(vO.x),top=smoothstep(.55,.8,vON.y),ln=1.-smoothstep(.010,.024,abs(ax-1.28-.05*sin(vO.z*1.4)));diffuseColor.rgb*=1.-.6*ln*top*step(1.45,vO.z)*step(vO.z,3.2)*step(vO.y,2.05);dk=step(ax,1.8)*step(vO.y,2.1)*step(-3.3,vO.z)*step(vO.z,1.27-(vO.y-1.9)*.914)*step(.5,vON.y);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.004,.006,.012),dk);
      ${dusty ? `if(uDust>0.){vec2 p=mat2(.8,.6,-.6,.8)*vO.xz*31.;p.x+=.5*sin(p.y*1.7);vec2 ip=floor(p);float n=fract(sin(dot(ip,vec2(12.9898,78.233)))*43758.5453),fl=smoothstep(.55,.1,length(p-ip-.5))*n,cl=texture2D(tF,vO.xz*.11+.3).g;float up=smoothstep(.35,.9,vON.y)*step(1.3,vO.y)*(1.-dk);fd=uDust*up*.35*(.62+.25*cl+.35*fl);}` : ''}}`,
    rough: 'roughnessFactor=vM.x;metalnessFactor=vM.y;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.7,2.0,1.95),fd);roughnessFactor=mix(roughnessFactor,.9,fd);' });
  const bm = kit.mesh(body, solid(true)); g.add(bm);
  const shade = once('blob', () => { const b = kit.blob(1, 1); b.material.color.set('#02040a'); return b; }).clone(); shade.rotation.x = -Math.PI / 2; shade.scale.set(6.2, 9.4, 1); shade.position.y = .014; g.add(shade);
  const plate = once('plate', () => kit.label('PIP 37', { size: 27, weight: 850, color: '#141a26' })).clone(); plate.position.set(0, .6, 3.822); plate.renderOrder = 1; g.add(plate);
  const glass = new THREE.Group(); glass.position.set(GLASS.x, GLASS.y, GLASS.z); glass.rotation.x = GLASS.rx; g.add(glass);
  const gm = new THREE.Mesh(glassG, new THREE.ShaderMaterial({ uniforms: U, vertexShader: GV, fragmentShader: GF, transparent: true, premultipliedAlpha: true, depthWrite: false })); gm.renderOrder = 2; glass.add(gm);
  const wm = once('wiperM', () => solid(false)), wipers = [-1.28, .06].map(x => { const o = kit.mesh(wiper, wm), p = new THREE.Group(); p.position.set(x, -GH + .07, .035); p.rotation.order = 'ZYX'; p.add(o); glass.add(p); return p; });
  // burst: start point on the glass, velocity outward and toward us, all computed in the vertex shader from one number
  const N = 40, bg = once('burst', () => { const r = rng(91), o = [], v = [], a = []; for (let i = 0; i < N; i++) { const t = i * 2.39996, d = Math.sqrt((i + .5) / N), x = Math.cos(t) * d * 1.35, y = Math.sin(t) * d * .95, sp = 2.2 + 2.6 * r(), ou = .35 + .5 * r(), zz = Math.sqrt(1 - ou * ou); o.push(...[x, GLASS.y + y * CA + .12 * SA, GLASS.z - y * SA + .12 * CA]); const vx = Math.cos(t) * ou, vy = Math.sin(t) * ou; v.push(vx * sp, (vy * CA + zz * SA * .9) * sp, (-vy * SA + zz * CA) * sp); a.push(.07 + .13 * r() ** 1.5, r() * TAU, 5 + 9 * r(), r()); }
    const G = new THREE.InstancedBufferGeometry(); G.setAttribute('position', star.attributes.position); for (const [k, d, n] of [['aO', o, 3], ['aV', v, 3], ['aR', a, 4]]) G.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(d), n)); G.instanceCount = N; return G; });
  const burstM = new THREE.Mesh(bg, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `uniform float uB;attribute vec3 aO,aV;attribute vec4 aR;varying float vK,vL;void main(){float T=uB*1.1,sc=aR.x*smoothstep(0.,.06,uB)*(1.-smoothstep(.72,1.,uB+.12*aR.w));float a=aR.y+aR.z*T,b=aR.y*3.+aR.z*.7*T;vec3 p=position*sc;p.x*=mix(.4,1.,step(.45,aR.w));p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;p.yz=mat2(cos(b),sin(b),-sin(b),cos(b))*p.yz;
      vL=length(position);vK=.55+.45*abs(cos(b));p+=aO+aV*T-vec3(0.,4.6*T*T,0.);p.y=max(p.y,.06);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader: 'varying float vK,vL;void main(){gl_FragColor=vec4(mix(vec3(.50,.72,1.),vec3(1.05,1.12,1.2),vK*(.55+.45*vL)),.96);}' })); burstM.frustumCulled = false; burstM.renderOrder = 6; g.add(burstM);

  g.glass = glass;
  const c = { frost: 0, dust: 0, chill: 0, gleam: 0, wiper: 0, sparkle: 0, t: 0, burst: 0 };
  /** a control that is left out keeps its last value: frames render out of order, so pass every control you ever change */
  g.set = (o = {}) => { for (const k in c) if (o[k] != null) c[k] = o[k];
    U.uF.value = cl(c.frost); U.uDust.value = cl(c.dust); U.uC.value = cl(c.chill); U.uG.value = cl(c.gleam); U.uS.value = cl(c.sparkle); U.uT.value = c.t; U.uB.value = cl(c.burst); burstM.visible = c.burst > 0 && c.burst < 1;
    for (const p of wipers) p.rotation.set(0, -c.wiper * 35 * Math.PI / 180, .07); };
  g.set(); return g;
}

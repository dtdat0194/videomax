/** Peach tree, hero prop. 1 unit = 100 px. ORIGIN = trunk foot, tree spans local x -0.3..7.3, y 0..6.15, grows to the right.
 *  set({age,bud,bloom,ghost,twitch,glow,petals,sway,dim,seed}); age, bud, bloom, ghost, twitch take a number or function(u). A control left out keeps its value.
 *  g.at(u) = point on the main branch (local, sway included), g.nodes = [{u,pos,dir}]. Exports below are shared with ground, lens and calendar. */
const PI = Math.PI, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k, sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const back = k => (k >= 1 ? 1 : 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2);
export const COL = { bark: '#5A3A33', barkLit: '#8A5F52', lenticel: '#A98472', leafA: '#4E8A3C', leafB: '#7FAE4B', rib: '#CFDE9A', scale: '#7D6A58', scaleEdge: '#A39079', tipPale: '#F3C4CC', tipPink: '#EE86A8', petalEdge: '#F48FB1', petalIn: '#FBC9D8', heart: '#C2185B', anther: '#FFD54F', cup: '#7A3436' };

/** bark: red-brown, pale cross rings and small spots. u = round the twig, v = along it, one repeat = 1 unit in branch.js */
export function barkTexture(kit, rng) {
  const t = kit.tex(128, 512, (g, W, H) => { const r = rng(7); g.fillStyle = COL.bark; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { g.fillStyle = r() < .5 ? 'rgba(40,20,18,.22)' : 'rgba(138,95,82,.28)'; const w = 6 + r() * 20, h = 20 + r() * 90, x = r() * W, y = r() * H; for (const o of [0, -H]) { g.beginPath(); g.ellipse(x, y + o, w / 2, h / 2, 0, 0, 7); g.fill(); } }
    for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(176,140,120,${.35 + r() * .45})`; const w = 8 + r() * 26, y = 6 + r() * (H - 12); g.beginPath(); g.roundRect(r() * W - 8, y, w, 3 + r() * 3, 2); g.fill(); }
    for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(150,112,96,.35)'; g.fillRect(0, (i + .3 + r() * .4) * H / 3, W, 5); } });
  t.wrapS = t.wrapT = kit.THREE.RepeatWrapping; return t;
}
const geo = (THREE, pos, col, idx) => { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); if (col) G.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); G.setIndex(idx); G.computeVertexNormals(); return G; };
const rgb = (THREE, c) => new THREE.Color(c).toArray();

/** lance leaf, foot of the stalk at 0, grows to +Y (1.25 long, .28 wide), folded on the midrib, curves to +X and away from +Z. Vertex colour is a tint: multiply with the leaf green. 64 triangles */
export function leafGeometry(THREE) {
  const P = [], C = [], I = [], N = 9, xs = [-1, -.13, 0, .13, 1], rib = [1.75, 1.45, 1.75];
  for (let j = 0; j <= N; j++) { const v = j / N, y = v * 1.25, b = cl((v - .09) / .91), w = j === 0 ? .016 : Math.max(.004, .14 * Math.pow(Math.sin(PI * Math.pow(b, .78)), .85) * (1 - .25 * b) * 1.12 + (v < .15 ? .014 : 0)), cx = .17 * v * v, cz = .05 * v - .30 * v * v;
    xs.forEach((s, i) => { const a = Math.abs(s); P.push(cx + s * w, y, cz + a * w * .42); const k = a > .5 ? (.86 + .1 * (j % 2)) : 1; C.push(...(a > .5 ? [k, k, k] : a > 0 ? [1.06, 1.04, 1.05] : rib)); }); }
  for (let j = 0; j < N; j++) for (let i = 0; i < 4; i++) { const a = j * 5 + i, b = a + 5; I.push(a, a + 1, b + 1); I.push(a, b + 1, b); }
  return geo(THREE, P, C, I);
}
/** round petal with a notch, foot at 0, grows to +Y (.31 long), cupped to +Z. Real colours per vertex. */
export function petalGeometry(THREE, seg = 12) {
  const P = [], C = [], I = [], E = rgb(THREE, COL.petalEdge), M = rgb(THREE, COL.petalIn), H = rgb(THREE, COL.heart), rings = [.42, .8, 1], cy = .17;
  const put = (x, y, k) => { const d = Math.hypot(x, y - .02) / .31; P.push(x, y, .30 * x * x / .15 * .55 + .05 * sm(.35, 1, d)); const h = 1 - sm(.06, .40, d); for (let q = 0; q < 3; q++) C.push(mix(mix(M[q], E[q], k), H[q], h * .8)); };
  put(0, cy, 0);
  rings.forEach((r, ri) => { for (let i = 0; i < seg; i++) { const a = i / seg * 2 * PI + PI / 2, s = Math.sin(a), c = Math.cos(a), claw = s < 0 ? 1 - .62 * s * s * s * s : 1, notch = 1 - .15 * Math.exp(-c * c / .035) * (s > 0 ? 1 : 0) * r; put(c * .152 * r * claw, cy + s * r * (s < 0 ? .17 : .145) * notch, ri === 2 ? 1 : ri === 1 ? .3 : 0); } });
  for (let i = 0; i < seg; i++) { const n = (i + 1) % seg; I.push(0, 1 + i, 1 + n); for (let r = 0; r < 2; r++) { const a = 1 + r * seg + i, b = 1 + r * seg + n; I.push(a, a + seg, b + seg, a, b + seg, b); } }
  return geo(THREE, P, C, I);
}
/** solid of revolution with a colour per ring: pts [[r,y,colour]...] */
function turned(THREE, pts, n, lobes = 0) { const P = [], C = [], I = []; pts.forEach(([r, y, c]) => { const qs = [].concat(c).map(h => rgb(THREE, h)); for (let i = 0; i < n; i++) { const q = qs[i % qs.length]; const a = i / n * 2 * PI, R = r * (1 + lobes * (i % 2 ? -1 : 1)); P.push(Math.cos(a) * R, y, Math.sin(a) * R); C.push(...q); } }); for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; I.push(a, a + n, b + n, a, b + n, b); } return geo(THREE, P, C, I); }
/** bud sizes for state b, as multiples of the sleeping bud (height 1, width .68): tip = pink inside, cup = brown scales. Same meaning in lens.js */
export const budShape = b => { const o = sm(.12, .35, b), f = sm(.35, .8, b), z = sm(.8, 1, b); return { tipH: .9 + .32 * o + 1.18 * f + .25 * z, tipW: .44 + .22 * o + .94 * f + .1 * z, cupH: 1 - .1 * o - .1 * f, cupW: .68 + .12 * o + .92 * f, pink: sm(.25, .75, b) }; };
/** five-petal outline, dashed, white with a dark soft edge so it holds on the pale fog */
export function outlineTexture(kit) {
  return kit.tex(256, 256, g => { const path = () => { g.beginPath(); for (let i = 0; i <= 200; i++) { const a = i / 200 * 2 * PI, q = ((a / (2 * PI) * 5) % 1 + 1) % 1, lobe = Math.pow(Math.sin(PI * q), .6), notch = .05 * Math.exp(-((q - .5) ** 2) / .006), r = 112 * (.62 + .38 * lobe - notch), t = a - PI / 2 - PI / 5; g[i ? 'lineTo' : 'moveTo'](128 + Math.cos(t) * r, 128 + Math.sin(t) * r); } g.closePath(); };
    g.lineCap = 'round'; g.lineJoin = 'round'; g.setLineDash([26, 20]); path(); g.strokeStyle = 'rgba(38,50,64,.62)'; g.lineWidth = 18; g.stroke(); path(); g.strokeStyle = '#FCFAF8'; g.lineWidth = 10; g.stroke(); });
}

// main branch: local points of BRANCH CURVE (u 0 .25 .5 .75 1), trunk point before, one guide point after
const MAIN = [[.35, 1.1], [.55, 2], [1.85, 3.25], [3.65, 3.95], [5.45, 4.4], [7.15, 4.95], [8.8, 5.6]], NU = [...Array(14)].map((_, i) => .055 + i * .0705);
const TWIGS = [[.20, 1.75, 5.05, 3, .35], [.40, 3.45, 5.65, 3, .3], [.56, 4.65, 3.15, 2, .25], [.66, 5.25, 5.75, 2, .35], [.86, 6.65, 5.95, 2, .3]];
const kink = u => { let d = 1; for (let i = 0; i < 14; i++) d = Math.min(d, Math.abs(u - NU[i])); return d; };
function main(u) { const s = cl(u, 0, 1) * 4, i = Math.min(3, Math.floor(s)), t = s - i, [a, b, c, d] = MAIN.slice(i, i + 4), f = q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
  const z = (u - NU[0]) / .0705, w = Math.abs(((z % 2) + 2) % 2 - 1) - .5; return [f(0) - w * .018, f(1) + w * .032, 0]; }
const GH = [.15, .30, .45, .55, .68, .80, .95];

export default function ({ THREE, kit, rng }) {
  const g = new THREE.Group(), V = (...a) => new THREE.Vector3(...a), Z = V(0, 0, 1), Y = V(0, 1, 0), m4 = new THREE.Matrix4();
  const S = { age: -1, bud: 0, bloom: 0, ghost: 0, twitch: 0, glow: 0, petals: null, sway: 0, dim: 0, seed: 1 }, val = (c, u) => (typeof c === 'function' ? c(u) : c);
  /** sway: rotate about the top of the trunk, growing toward the tip. Returns the angle the thing itself turns */
  const PX = .35, PY = 1.1; function bend(p) { const k = cl(((p.x - PX) * .87 + (p.y - PY) * .49) / 7.8, 0, 1.1) * S.sway, c = Math.cos(k), s = Math.sin(k), x = p.x - PX, y = p.y - PY; p.x = PX + x * c - y * s; p.y = PY + x * s + y * c; return 2 * k; }

  // ---- wood: trunk + main branch + twigs, one mesh, bent on the CPU when sway changes
  const twig = TWIGS.map(([u, x, y, n, c], k) => { const r = main(u), e = main(Math.min(1, u + .04)), T = V(e[0] - r[0], e[1] - r[1], 0).normalize(), A = V(...r), B = V(x, y, k % 2 ? -.22 : .25), L = A.distanceTo(B), K = A.clone().addScaledVector(T, L * c).lerp(A.clone().lerp(B, .5), .35), at = t => { const q = 1 - t, w = (Math.abs(((t * n * 1.15 + .3) % 2) - 1) - .5) * .05 * sm(0, .2, t); return V().addScaledVector(A, q * q).addScaledVector(K, 2 * q * t).addScaledVector(B, t * t).add(V(w, -w * .4, 0)); }; return { u, n, at, L }; });
  const W = { P: [], UV: [], I: [] };
  function tube(at, rad, rings, len) { const N = 8, b0 = W.P.length / 3; for (let j = 0; j <= rings; j++) { const t = j / rings, p = at(t), T = at(Math.min(1, t + .01)).sub(at(Math.max(0, t - .01))).normalize(), A = V().crossVectors(Z, T).normalize(), B = V().crossVectors(T, A), r = rad(t); for (let i = 0; i <= N; i++) { const a = i / N * 2 * PI, q = p.clone().addScaledVector(A, Math.cos(a) * r).addScaledVector(B, Math.sin(a) * r); W.P.push(q.x, q.y, q.z); W.UV.push(i / N, t * len); } }
    for (let j = 0; j < rings; j++) for (let i = 0; i < N; i++) { const a = b0 + j * 9 + i, b = a + 9; W.I.push(a, b + 1, b, a, a + 1, b + 1); } const p = at(1), T = p.clone().sub(at(.99)).normalize(), c = W.P.length / 3, e = b0 + rings * 9; p.addScaledVector(T, rad(1) * .9); W.P.push(p.x, p.y, p.z); W.UV.push(.5, len); for (let i = 0; i < N; i++) W.I.push(e + i, e + i + 1, c); }
  // trunk and main as one tube: first 30% of the rings are the trunk
  const TR = .24, trunk = t => { const k = t / TR, q = 1 - k; return V(2 * q * k * .36 + k * k * .55 - .02 * Math.sin(k * 9), 2 * q * k * .95 + k * k * 2, 0); };
  tube(t => (t < TR ? trunk(t) : V(...main((t - TR) / (1 - TR)))), t => { const u = (t - TR) / (1 - TR); return u < 0 ? mix(.24, .15, Math.pow(t / TR, .7)) + .10 * Math.exp(-t / TR * 9) + .012 * Math.sin(t * 70) : mix(.15, .045, Math.pow(u, .85)) + .022 * (1 - .5 * u) * Math.exp(-(kink(u) ** 2) / .00016); }, 92, 9.5);
  for (const w of twig) tube(w.at, t => mix(.052, .022, t) + .03 * Math.exp(-t * 14) + .008 * Math.exp(-(((t * w.n * 1.15) % 1 - .5) ** 2) / .006), 15, w.L);
  const bark = new THREE.MeshStandardMaterial({ map: barkTexture(kit, rng), roughness: .78 }), base = new Float32Array(W.P), wg = new THREE.BufferGeometry();
  wg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(W.P), 3)); wg.setAttribute('uv', new THREE.Float32BufferAttribute(W.UV, 2)); wg.setIndex(W.I); wg.computeVertexNormals();
  const wood = kit.mesh(wg, bark), SPH = new THREE.Sphere(V(3.55, 3.1, 0), 4.85); wg.boundingSphere = SPH; g.add(wood); let bent = 0;
  function bendWood() { if (S.sway === bent) return; bent = S.sway; const a = wg.attributes.position, q = V(); for (let i = 0; i < base.length; i += 3) { q.set(base[i], base[i + 1], base[i + 2]); bend(q); a.array[i] = q.x; a.array[i + 1] = q.y; } a.needsUpdate = true; }

  // ---- nodes
  const nodes = []; NU.forEach((u, i) => { const p = V(...main(u)), T = V(...main(u + .02)).sub(V(...main(u - .02))).normalize(), side = i % 2 ? -1 : 1; nodes.push({ u, pos: p, T, side, dir: V(-T.y * side, T.x * side, .35).normalize(), r: mix(.15, .045, Math.pow(u, .85)) }); });
  twig.forEach((w, k) => { for (let i = 0; i < w.n; i++) { const t = .30 + .62 * (i + .35) / (w.n - .3), p = w.at(t), T = w.at(t + .03).sub(w.at(t - .03)).normalize(), side = (i + k) % 2 ? -1 : 1; nodes.push({ u: w.u + .03 * (i + 1), pos: p, T, side, dir: V(-T.y * side, T.x * side, .3).normalize(), r: .035, tw: 1 }); } });
  g.nodes = nodes.map(({ u, pos, dir }) => ({ u, pos, dir })); g.at = (u, out = V()) => { out.set(...main(u)); bend(out); return out; };

  // ---- instanced parts
  const std = o => new THREE.MeshStandardMaterial({ color: '#fff', vertexColors: true, roughness: .7, ...o }), mats = [];
  const inst = (G, M, n, cast, tint) => { const o = new THREE.InstancedMesh(G, M, n); o.boundingSphere = SPH; o.castShadow = cast; o.receiveShadow = cast; if (tint) for (let i = 0; i < n; i++) o.setColorAt(i, new THREE.Color('#fff')); g.add(o); mats.push(M); return o; };
  const NL = 60, NB = 60, NF = 44, NP = 14, leafM = std({ side: THREE.DoubleSide, roughness: .6, emissive: new THREE.Color('#FFA640'), emissiveIntensity: 0 });
  const leaves = inst(leafGeometry(THREE), leafM, NL, true, true);
  const sc = COL.scale, se = COL.scaleEdge, cups = inst(turned(THREE, [[.30, 0, COL.cup], [.47, .14, '#6B5848'], [.50, .33, [sc, se]], [.43, .58, [se, '#6B5848']], [.27, .82, ['#6B5848', se]], [.02, 1, sc]], 8), std({ roughness: .85 }), NB, false);
  const tips = inst(turned(THREE, [[.3, 0, '#D9A0B0'], [.47, .25, '#E8C0CC'], [.5, .5, '#FFFFFF'], [.40, .78, '#FFFFFF'], [.2, .95, '#FFF0F4'], [.01, 1, '#FFF0F4']], 10, .035), std({ roughness: .55 }), NB, false, true);
  const petalM = std({ side: THREE.DoubleSide, roughness: .62, emissive: new THREE.Color('#F27FA6') }), petals = inst(petalGeometry(THREE), petalM, NF * 5 + NP, false, true);
  const hearts = inst(turned(THREE, [[.02, -.10, COL.cup], [.05, -.07, COL.cup], [.062, -.01, COL.cup], [.058, .015, COL.heart], [.03, .03, COL.heart], [.001, .032, '#E4588B']], 10).rotateX(PI / 2), std({ roughness: .7 }), NF, false);
  const stamens = (() => { const P = [], C = [], I = [], r = rng(21), f = rgb(THREE, '#FBD7E0'), b = rgb(THREE, '#D24C80'), y = rgb(THREE, COL.anther); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI + r() * .3, R = (i % 3 === 0 ? .05 : .10) + r() * .025, h = .115 + r() * .035, c = Math.cos(a), s = Math.sin(a), n = P.length / 3, w = .0055; P.push(c * .02 - s * w, s * .02 + c * w, .02, c * .02 + s * w, s * .02 - c * w, .02, c * R + s * w, s * R - c * w, h, c * R - s * w, s * R + c * w, h); C.push(...b, ...b, ...f, ...f); I.push(n, n + 1, n + 2, n, n + 2, n + 3);
      const q = .0175, o = n + 4; for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { P.push(c * R + d[0] * q, s * R + d[1] * q, h + d[2] * q); C.push(...y); } for (const t of [[0, 2, 4], [2, 1, 4], [1, 3, 4], [3, 0, 4], [2, 0, 5], [1, 2, 5], [3, 1, 5], [0, 3, 5]]) I.push(...t.map(e => e + o)); }
    return inst(geo(THREE, P, C, I), std({ side: THREE.DoubleSide, roughness: .6 }), NF, false); })();
  const gA = new THREE.InstancedBufferAttribute(new Float32Array(7), 1), gq = new THREE.PlaneGeometry(.97, .97), ghostM = new THREE.MeshBasicMaterial({ map: outlineTexture(kit), transparent: true, depthWrite: false }); gq.setAttribute('aA', gA);
  ghostM.onBeforeCompile = s => { s.vertexShader = 'attribute float aA;varying float vA;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=aA;'); s.fragmentShader = 'varying float vA;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\ndiffuseColor.a*=vA;'); };
  const ghosts = inst(gq, ghostM, 7, false); ghosts.renderOrder = 6; mats.push(bark);

  // ---- plan: where everything sits (only depends on seed)
  const quat = (y, z) => { const a = y.clone().normalize(), x = V().crossVectors(a, z).normalize(), n = V().crossVectors(x, a); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, a, n)); };
  const ghostAt = GH.map((u, i) => V(...main(u)).add(V(0, (i % 2 ? -.1 : .12), .5)));
  let plan, planned; function layout(seed) {
    planned = seed; const r = rng(100 + seed * 17), sg = k => (r() - .5) * 2 * k, L = [], B = [], F = [], cA = new THREE.Color(COL.leafA), cB = new THREE.Color(COL.leafB);
    nodes.forEach((n, i) => {
      const two = i < 14 ? i % 3 !== 2 : i % 3 !== 0, TA = Math.atan2(n.T.y, n.T.x);
      const addLeaf = side => { let a = TA + side * (.55 + r() * .6), d; if (Math.cos(a) > -.25) a -= .28; for (let q = 0; q < 24; q++) { d = V(Math.cos(a), Math.sin(a), .12 + sg(.28)); if (n.pos.y + 1.2 * Math.sin(a) < 5.9 - .12 * Math.abs(Math.cos(a))) break; a += Math.cos(a) > 0 ? -.13 : .13; }
        const right = d.x > 0 ? 1 : -1, N = V(sg(.5), .35 + sg(.45), right), s = .84 + r() * .26; L.push({ u: n.u, p: n.pos.clone().addScaledVector(d, n.r * .7), q: quat(d, N), s, c: cA.clone().lerp(cB, r()), ax: V(sg(1), sg(1), sg(1)).normalize(), w: (4 + r() * 5) * (r() < .5 ? -1 : 1), T: .86 + r() * .2, dx: -.75 + r() * 1.1, dz: sg(.5) + .25, f: r() * 6.3, yaw: r() * 6.3, lift: r() * .03 }); };
      addLeaf(n.side); if (two) addLeaf(-n.side); if (n.u < .44) addLeaf(r() < .5 ? n.side : -n.side);
      const k = i % 13 < 4 ? 3 : 2; for (let j = 0; j < k; j++) { const o = j - (k - 1) / 2, d = n.dir.clone().multiplyScalar(1).addScaledVector(n.T, .55 + o * .75 + sg(.1)).add(V(0, 0, sg(.25))).normalize(); B.push({ u: n.u, p: n.pos.clone().addScaledVector(n.dir, n.r * .8).addScaledVector(n.T, o * .075), d, q: new THREE.Quaternion().setFromUnitVectors(Y, d), s: k === 3 && j === 1 ? .82 : 1 + sg(.1), node: i, j, ax: V().crossVectors(d, Z).normalize(), fl: -1 }); }
    });
    if (L.length > NL) throw new Error('branch: too many leaves ' + L.length);
    // flowers: one per node, a second one on 18 nodes; the flower nearest to each dashed outline opens exactly inside it
    const once = [0, 5, 10, 15, 18, 20, 22, 24].map(i => (i + seed - 1) % 26); nodes.forEach((n, i) => { const mine = B.filter(b => b.node === i), k = once.includes(i) ? 1 : 2; for (let j = 0; j < k; j++) { const b = mine[j ? mine.length - 1 : 0], o = k === 2 ? (j ? .26 : -.20) : sg(.08), face = V(n.dir.x * .45 + sg(.38), n.dir.y * .4 + sg(.35) - .04, 1).normalize(), c = n.pos.clone().addScaledVector(n.dir, n.r + .13 + (j ? .1 : 0)).addScaledVector(n.T, o); c.z += .10 + r() * .1 + j * .07; c.y = Math.min(c.y, 5.82); b.fl = F.length; F.push({ u: n.u, m: i < 14, p: c, from: b.p, q: new THREE.Quaternion().setFromUnitVectors(Z, face).multiply(new THREE.Quaternion().setFromAxisAngle(Z, r() * 6.3)), s: .93 + r() * .13, t: 1 - r() * .1, j: [...Array(5)].map(() => [sg(.07), sg(.13), 1 + sg(.05)]) }); } });
    GH.forEach((u, i) => { let b = null, e = 9; for (const f of F) { const w = Math.abs(f.u - u) + (f.m ? 0 : 1); if (w < e) { e = w; b = f; } } b.m = false; b.p.copy(ghostAt[i]).setZ(.38); b.s = 1.1; });
    const loose = [...Array(NP)].map((_, i) => ({ p: F[(i * 7 + 3) % F.length].p, t: i * .16 + r() * .1, v: 1.05 + r() * .5, dx: -.5 + r() * 1.3, f: r() * 6.3, ax: V(sg(1), sg(1), sg(1)).normalize(), w: 2 + r() * 2.5, yaw: r() * 6.3, s: .8 + r() * .2 }));
    plan = { L, B, F, loose }; L.forEach((l, i) => leaves.setColorAt(i, l.c)); leaves.instanceColor.needsUpdate = true;
  }

  // ---- per frame
  const p = V(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), s = V(), col = new THREE.Color(), pale = new THREE.Color(COL.tipPale), pink = new THREE.Color(COL.tipPink), flatQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0)), E3 = new THREE.Euler(), white = new THREE.Color('#fff');
  const turn = a => q2.setFromAxisAngle(Z, a), done = (o, n) => { o.count = n; o.visible = n > 0; o.instanceMatrix.needsUpdate = true; if (o.instanceColor) o.instanceColor.needsUpdate = true; };
  function drawLeaves() { let n = 0; for (const l of plan.L) { const a = val(S.age, l.u); if (a >= 1.2) continue; p.copy(l.p); const k0 = bend(p); q.copy(l.q).premultiply(turn(k0)); let z = l.s;
      if (a > 0) { const j = cl(a / .1), t = Math.max(0, a - .1), T = l.T, k = cl(t / T), y0 = p.y, out = 1 - (1 - j) ** 2; p.x += .28 * out + l.dx * (1 - Math.exp(-2.2 * t)) + .16 * Math.sin(l.f + t * 7) * sm(0, .35, t) * (1 - k * .6); p.z += l.dz * k; p.y = mix(y0 + .05 * out, .03 + l.lift, .08 * k + .92 * k * k); const spin = l.w * (.12 * out + t) + .35 * Math.sin(l.f + t * 8) * k; q.premultiply(q2.setFromAxisAngle(l.ax, spin)); const land = sm(.78, 1, k); if (land > 0) q.slerp(q2.setFromEuler(E3.set(-PI / 2, 0, l.yaw, 'YXZ')), land); if (a > 1.1) z *= 1 - (a - 1.1) / .1; }
      leaves.setMatrixAt(n, m4.compose(p, q, s.setScalar(Math.max(z, 1e-4)))); leaves.setColorAt(n++, l.c); } done(leaves, n); }
  function drawBuds() { let n = 0; for (const b of plan.B) { const k = cl(val(S.bud, b.u)), bl = b.fl < 0 ? 0 : cl(val(S.bloom, b.u)), tw = cl(val(S.twitch, b.u), -1, 1), h = budShape(k), sh = 1 - sm(0, .45, bl); if (sh <= 0) continue; const L = .15 * b.s, len = 1 + .15 * tw; p.copy(b.p); const a = bend(p); q.copy(b.q).premultiply(q2.setFromAxisAngle(b.ax, .21 * tw * (b.j % 2 ? -1 : 1))).premultiply(turn(a));
      const c = Math.max(.001, sh); cups.setMatrixAt(n, m4.compose(p, q, s.set(h.cupW * L * c, h.cupH * L * len * c, h.cupW * L * c))); tips.setMatrixAt(n, m4.compose(p, q, s.set(h.tipW * L * c, h.tipH * L * len * c, h.tipW * L * c))); tips.setColorAt(n, col.copy(pale).lerp(pink, h.pink)); n++; } done(cups, n); done(tips, n); }
  function drawFlowers() { let n = 0, f = 0; for (const o of plan.F) { const k = Math.min(1.12, val(S.bloom, o.u)); if (k <= .002) continue; const over = Math.max(0, k - 1), e = sm(0, .55, k); p.copy(o.from).lerp(o.p, .35 + .65 * e); const a = bend(p), Q = q.copy(o.q).premultiply(turn(a)).clone(); const c = cl(k * 4);
      hearts.setMatrixAt(f, m4.compose(p, Q, s.setScalar(c * (.7 + .3 * e)))); const st = Math.max(.001, sm(.45, .95, k) * (1 + over)); stamens.setMatrixAt(f, m4.compose(p, Q, s.setScalar(st))); f++;
      for (let i = 0; i < 5; i++) { const kk = back(cl((k - i * .075) / .7)), [jr, jt, js] = o.j[i], tilt = mix(1.5, .2 + jt, kk) - over * .5, z = o.s * js * mix(.34, 1, cl(kk, 0, 1.1)) * cl(k * 5) * (1 + over * .4); q.setFromAxisAngle(Z, i * 2 * PI / 5 + jr).multiply(q2.setFromAxisAngle(V(1, 0, 0), tilt)).premultiply(Q); petals.setMatrixAt(n, m4.compose(p, q, s.set(z * mix(.8, 1, cl(kk)), z, z))); petals.setColorAt(n++, col.setRGB(o.t, o.t * o.t, o.t)); } }
    done(hearts, f); done(stamens, f);
    if (S.petals != null) for (const l of plan.loose) { const t = S.petals - l.t; if (t <= 0) continue; p.copy(l.p); bend(p); const y0 = p.y, y = y0 - l.v * (t - .25 * (1 - Math.exp(-4 * t))), k = cl((y0 - y) / y0); p.y = Math.max(.03, y); const tt = k < 1 ? t : y0 / l.v + .25; p.x += l.dx * tt * .45 + .22 * (Math.sin(l.f + tt * 3.1) - Math.sin(l.f)); p.z += .25 + .5 * k; q.setFromAxisAngle(l.ax, l.f + l.w * tt); const land = sm(.9, 1, k); if (land > 0) q.slerp(q2.setFromEuler(E3.set(-PI / 2, 0, l.yaw, 'YXZ')), land); petals.setMatrixAt(n, m4.compose(p, q, s.setScalar(l.s * cl(t * 8)))); petals.setColorAt(n++, white); }
    done(petals, n); }
  function drawGhosts() { let n = 0; GH.forEach((u, i) => { const k = val(S.ghost, u); if (k <= .004) return; p.copy(ghostAt[i]); bend(p); gA.setX(n, cl(k)); ghosts.setMatrixAt(n++, m4.compose(p, q.setFromAxisAngle(Z, (i % 3 - 1) * .2), s.setScalar(mix(.6, 1, k)))); }); gA.needsUpdate = true; done(ghosts, n); }
  g.set = (o = {}) => {
    for (const k in o) { if (!(k in S)) throw new Error('branch: unknown control ' + k); if (o[k] !== undefined) S[k] = o[k]; }
    if (planned !== S.seed) layout(S.seed); bendWood(); const d = 1 - .45 * cl(S.dim); for (const M of mats) M.color.setScalar(d); leafM.emissiveIntensity = .08 * S.glow * d; petalM.emissiveIntensity = .24 * d;
    drawLeaves(); drawBuds(); drawFlowers(); drawGhosts();
  };
  g.set(); return g;
}

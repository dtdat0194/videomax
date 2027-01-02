/** Soil ridge in a peach field: the stage. ORIGIN = top centre of the ridge (placed at 0,-4.9,0). 44 wide, 6 deep, front goes down to y -5.
 *  set({pile 0..1 fallen leaves, petals 0..1 pink petals on the soil}); a control left out keeps its value. */
import { COL, leafGeometry, petalGeometry } from './branch.js';
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), PI = Math.PI;
const hash = (i, j) => { let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };
export default function ({ THREE, kit, rng }) {
  const g = new THREE.Group(), S = { pile: 0, petals: 0 }, std = o => new THREE.MeshStandardMaterial({ roughness: .95, ...o }), V = (...a) => new THREE.Vector3(...a);
  // profile from the back to the foot of the front: [z, y, lit]
  const prof = [[-3, -.3, 1], [-2.4, -.03, 1], [-1.2, 0, 1], [0, 0, 1], [1.2, 0, 1], [2.2, -.02, 1], [2.68, -.10, .9], [2.92, -.28, .6], [3, -.6, .25], [3, -1.5, .05], [3, -5, 0]], NX = 104, P = [], C = [], U = [], I = [], lo = new THREE.Color('#3A2C27'), hi = new THREE.Color('#5B463C'), c = new THREE.Color();
  const bump = (x, z) => (noise(x * 1.1 + 50, z * 1.3 + 9) - .5) * .09 + (noise(x * 3.1, z * 3 + 30) - .5) * .05;
  for (let i = 0; i <= NX; i++) { const x = -22 + 44 * i / NX; prof.forEach(([z, y, l], j) => { const b = bump(x, z * 1.4 + j); P.push(x, y + (j < 8 ? b : 0), z + (j > 7 ? b * .4 : 0)); c.copy(lo).lerp(hi, l).multiplyScalar(.9 + .25 * noise(x * 2.3, j * 1.7)); C.push(c.r, c.g, c.b); U.push(x / 3, (z - y) / 3); }); }
  const n = prof.length; for (let i = 0; i < NX; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; I.push(a, a + 1, b + 1, a, b + 1, b); }
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); G.setIndex(I); G.computeVertexNormals();
  const grain = kit.tex(256, 256, (q, W, H) => { const r = rng(3); q.fillStyle = '#e4e0dc'; q.fillRect(0, 0, W, H); for (let i = 0; i < 1500; i++) { const k = r(); q.fillStyle = k < .6 ? 'rgba(90,76,68,.22)' : 'rgba(255,250,240,.5)'; q.beginPath(); q.arc(r() * W, r() * H, .6 + r() * 2.2, 0, 7); q.fill(); } }); grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  const soilM = std({ vertexColors: true, map: grain }), soil = kit.mesh(G, soilM, { cast: false }); g.add(soil);
  // the front melts into the stage background (#202020) between about y 1430 and 1585 px. Measured on the screen, so it holds for every camera; the uneven edge belongs to the soil (local x)
  soilM.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vMelt;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvMelt=vec3(position.x,gl_Position.yw);');
    s.fragmentShader = 'varying vec3 vMelt;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `#include <opaque_fragment>
      {float y=960.*(1.-vMelt.y/vMelt.z),x=vMelt.x,e=14.*sin(x*1.3+.6)+9.*sin(x*2.9+2.)+5.*sin(x*6.1);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(${new THREE.Color('#202020').r.toFixed(6)}),smoothstep(1430.,1557.,y+e));}`); };

  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), qt = new THREE.Quaternion(), EX = V(1, 0, 0), E = new THREE.Euler(), s = V(), p = V(), put = (o, i, x, y, z, rx, ry, rz, sx, sy = sx, sz = sx, tilt = 0) => o.setMatrixAt(i, m4.compose(p.set(x, y + Math.abs(tilt) * .22 * sx, z), q.setFromEuler(E.set(rx, ry, rz, 'YXZ')).premultiply(qt.setFromAxisAngle(EX, tilt)), s.set(sx, sy, sz)));
  const inst = (geo, mat, k, receive = true) => { const o = new THREE.InstancedMesh(geo, mat, k); o.receiveShadow = receive; o.frustumCulled = false; g.add(o); return o; };
  { const r = rng(5), o = inst(new THREE.IcosahedronGeometry(1, 0), std({ color: '#fff', flatShading: false }), 60), k = new THREE.Color(); for (let i = 0; i < 60; i++) { const x = -21 + 42 * (i + r()) / 60, z = -2.2 + r() * 4.7, a = .05 + r() * r() * .15; put(o, i, x, bump(x, z) + a * .2, z, r() * 6, r() * 6, r() * 6, a * 1.3, a * .8, a); o.setColorAt(i, k.set('#4A382F').lerp(new THREE.Color('#5F4A3E'), r())); } }
  { const r = rng(6), o = inst(new THREE.BoxGeometry(1, .012, .022), std({ color: '#A58F62' }), 46); for (let i = 0; i < 46; i++) { const x = -20 + 40 * (i + r()) / 46, z = -1.8 + r() * 4.2; put(o, i, x, .035 + bump(x, z) * .5, z, 0, r() * PI, (r() - .5) * .2, .25 + r() * .5, 1, 1); } }

  // far trees: one soft picture, no detail; two bamboo stakes stand in front of them
  const far = kit.tex(1024, 96, (k, W, H) => { const r = rng(8); k.filter = 'blur(3px)'; for (let i = 0; i < 34; i++) { const x = (i + .2 + r() * .6) * W / 34, h = 26 + r() * 40; k.globalAlpha = .30 + r() * .25; k.fillStyle = k.strokeStyle = '#93A5B3'; k.lineWidth = 2.5; for (let j = 0; j < 7; j++) { const a = (j - 3) * .24 + (r() - .5) * .2; k.beginPath(); k.moveTo(x, H); k.quadraticCurveTo(x, H - h * .4, x + Math.sin(a) * h * .7, H - h * Math.cos(a)); k.stroke(); } k.beginPath(); k.ellipse(x, H - h * .66, h * .42, h * .34, 0, 0, 7); k.globalAlpha *= .6; k.fill(); } k.filter = 'none'; k.globalAlpha = 1; k.globalCompositeOperation = 'destination-in'; const f = k.createLinearGradient(0, 0, 0, H); f.addColorStop(0, '#000'); f.addColorStop(.7, '#000'); f.addColorStop(1, 'rgba(0,0,0,.5)'); k.fillStyle = f; k.fillRect(0, 0, W, H); });
  const row = new THREE.Mesh(new THREE.PlaneGeometry(44, 2.6), new THREE.MeshBasicMaterial({ map: far, transparent: true, depthWrite: false })); row.position.set(0, .95, -5.5); row.renderOrder = -3; g.add(row);
  const st = inst(new THREE.CylinderGeometry(.045, .05, 1, 6), new THREE.MeshBasicMaterial({ color: '#8C9CA8' }), 2, false); put(st, 0, -4.9, .9, -5.4, 0, 0, .05, 1, 2.6, 1); put(st, 1, 5.1, .75, -5.4, 0, 0, -.07, 1, 2.3, 1);

  // what falls: leaves and petals lie flat, each grows in on its turn
  const A = new THREE.Color(COL.leafA), B = new THREE.Color(COL.leafB), NL = 30, NP = 26;
  const lie = (N, seed, x0, x1) => { const r = rng(seed), o = [...Array(N)].map((_, i) => ({ x: x0 + (x1 - x0) * (((i * 11) % N) + .2 + r() * .6) / N, z: -.7 + r() * 3, ry: r() * 6.3, rx: -PI / 2 + (r() - .5) * .22, rz: (r() - .5) * .2, s: .78 + r() * .24, k: r(), t: .22 + r() * .38 })); return o; };
  const LL = lie(NL, 31, -3.5, 4), PP = lie(NP, 32, -3.6, 4.2), leaves = inst(leafGeometry(THREE), std({ vertexColors: true, side: THREE.DoubleSide, roughness: .65 }), NL), petals = inst(petalGeometry(THREE, 10), std({ vertexColors: true, side: THREE.DoubleSide, roughness: .62 }), NP);
  const c2 = new THREE.Color(); LL.forEach((l, i) => leaves.setColorAt(i, c2.copy(A).lerp(B, l.k)));
  const draw = (o, L, k, y) => { let m = 0; for (let i = 0; i < L.length; i++) { const a = cl(k * (L.length + 1) - i), l = L[i]; if (a > .003) put(o, m++, l.x, y + bump(l.x, l.z) + .02 * l.k, l.z, l.rx, l.ry, l.rz, l.s * a, l.s * a, l.s * a, l.t); else break; } o.count = m; o.visible = m > 0; o.instanceMatrix.needsUpdate = true; };
  g.set = (o = {}) => { for (const k in o) { if (!(k in S)) throw new Error('ground: unknown control ' + k); if (o[k] !== undefined) S[k] = o[k]; } draw(leaves, LL, S.pile, .07); draw(petals, PP, S.petals, .055); };
  g.set(); return g;
}

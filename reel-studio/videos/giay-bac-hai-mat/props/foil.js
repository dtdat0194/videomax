/** Kitchen foil, hero prop: one bendable sheet, mirror on +z, satin grey on -z. 1 unit = 100 px. ORIGIN = centre of the sheet, sheet in the local XY plane.
 *  set({w,h,thick,lift,fold,raw,done,hills,glowF,glowB,sweep,pipX,pipY,tear,ghostFrom,dashW,ghostA}); a control that is left out keeps its value, so pass every control you ever change.
 *  lift may also be function(localX, localY). The mesh is rebuilt only when a shape input changes. */
const T = 6.2, TAN = Math.tan(18 * Math.PI / 180), BIG = 1e4, PI = Math.PI;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const hash = (i, j) => { let n = (Math.imul(i, 374761393) + Math.imul(j, 668265263)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u *= u * (3 - 2 * u); v *= v * (3 - 2 * v); return (hash(i, j) * (1 - u) + hash(i + 1, j) * u) * (1 - v) + (hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u) * v; };

/** textures shared by foil and roll: painted mirror bands, handling creases (normal map), grain. All repeat every 6.2 units. */
const cache = new WeakMap();
export function looks(kit, rng) {
  if (cache.has(kit)) return cache.get(kit);
  const { THREE } = kit, rep = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const band = rep(kit.tex(1024, 4, (g, W, H) => { let x = 0; for (const [w, c] of [[1.15, '#FFFFFF'], [.62, '#4A515C'], [.9, '#AEB7C3'], [.5, '#FFFFFF'], [1.1, '#4A515C'], [1.0, '#AEB7C3'], [.93, '#4A515C']]) { g.fillStyle = c; g.fillRect(x / T * W, 0, w / T * W + 1, H); x += w; } }));
  const N = 768, ht = new Float32Array(N * N), r = rng(11), px = T / N;
  for (let c = 0; c < 64; c++) { const big = c < 22, a = r() * PI, ca = Math.cos(a), sa = Math.sin(a), cx = r() * N, cy = r() * N, R = big ? .7 + r() * 1.1 : .2 + r() * .4, wd = big ? .16 + r() * .3 : .05 + r() * .1, am = wd * (big ? .10 : .13) * (r() < .5 ? -1 : 1), q = Math.ceil(R * 1.7 / px);
    for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const X = i * px, Y = j * px, d = Math.abs(X * ca + Y * sa) / wd; if (d >= 1) continue; const e = (X * X + Y * Y) / (R * R); ht[((Math.round(cy + j) % N + N) % N) * N + (Math.round(cx + i) % N + N) % N] += am * (1 - d) * Math.exp(-e * 1.6); } }
  const normal = rep(kit.tex(N, N, g => { const im = g.createImageData(N, N), d = im.data; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = (j * N + i) * 4, y = N - 1 - j, gx = (ht[y * N + (i + 1) % N] - ht[y * N + (i + N - 1) % N]) / (2 * px), gy = (ht[((y + 1) % N) * N + i] - ht[((y + N - 1) % N) * N + i]) / (2 * px), l = Math.hypot(gx, gy, 1); d[k] = 127.5 - 127.5 * gx / l; d[k + 1] = 127.5 - 127.5 * gy / l; d[k + 2] = 127.5 + 127.5 / l; d[k + 3] = 255; } g.putImageData(im, 0, 0); }, false));
  const grain = rep(kit.tex(256, 256, g => { const im = g.createImageData(256, 256), q = rng(5); for (let i = 0; i < im.data.length; i += 4) { im.data[i] = im.data[i + 1] = im.data[i + 2] = q() * 255; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }, false));
  const o = { band, normal, grain }; cache.set(kit, o); return o;
}
export const GLSL = `vec3 lin(vec3 c){return pow(c,vec3(2.2));}
 const vec3 cShiny=vec3(.776,.814,.863),cDull=vec3(.366,.392,.423),cRaw=vec3(.515,.546,.584);`;   // #E4E9EF #A3A8AE #BEC3C9, linear
const DEC = 'uniform sampler2D tBand,tGrain;uniform float uRaw,uDone,uSweep,uGlowF,uGlowB,uPipX,uPipY,uW,uH;varying vec2 vL;float gRaw,gEnv;';
const RAWK = `gRaw=clamp(max(uRaw,1.-smoothstep(uDone-.075,uDone+.075,vL.x)),0.,1.);float brush=texture2D(tGrain,vec2(vL.x/22.,vL.y/1.5)).r*.6+texture2D(tGrain,vec2(vL.x/9.,vL.y/.6)).r*.4-.5;`;

function patch(mat, U, head, map, key) {
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = 'varying vec2 vL;' + head + '\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\nvL=uv*${T.toFixed(1)};${head ? 'vE=aE;' : ''}`);
    let f = DEC + GLSL + head.replace(/attribute[^;]*;/, '') + '\n' + s.fragmentShader; for (const k in map) { const c = `#include <${k.replace('<', '')}>`; if (!f.includes(c)) throw new Error('no chunk ' + k); f = f.replace(c, k[0] === '<' ? map[k] + '\n' + c : c + '\n' + map[k]); } s.fragmentShader = f; };
  mat.customProgramCacheKey = () => key; return mat;
}
function faceMat(THREE, L, U, front) {
  const m = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: 1, metalness: 1, normalMap: L.normal, normalScale: new THREE.Vector2(1, 1).multiplyScalar(front ? 1 : .42) });
  return patch(m, U, '', {
    color_fragment: RAWK + (front ? `vec3 cn=texture2D(normalMap,vNormalMapUv).xyz*2.-1.;vec2 bu=vec2((vL.x-vL.y*${TAN.toFixed(4)})/${T.toFixed(1)}+cn.x*.085+cn.y*.045,.5);vec3 band=texture2D(tBand,bu).rgb;vec3 look=cShiny*band;`
      : `vec3 look=cDull*(1.+.04*(texture2D(tGrain,vL*1.1).r-.5))*(.98+.42*pow(.5+.5*sin(vL.x*1.1+vL.y*.6+.5),2.));`) + `diffuseColor.rgb=mix(look,cRaw*(1.+.16*brush),gRaw);`,
    roughnessmap_fragment: `roughnessFactor=mix(${front ? '.07' : '.62'},.4,gRaw);`, metalnessmap_fragment: `metalnessFactor=mix(${front ? '1.' : '.75'},.9,gRaw);`,
    lights_fragment_maps: `gEnv=mix(${front ? '1.6' : '.9'},1.2,gRaw);radiance=mix(vec3(dot(radiance,vec3(.3,.5,.2))),radiance,.22)*gEnv;irradiance=mix(vec3(dot(irradiance,vec3(.3,.5,.2))),irradiance,.3)*gEnv;`,
    '<opaque_fragment': `{vec2 q=vec2(uW,uH)*.5-abs(vL);float e=min(q.x,q.y),aw=fwidth(e);float rim=(1.-smoothstep(.028-aw,.028+aw,e))*(1.-gRaw);` + (front ? `
      outgoingLight+=band*.25*(1.-gRaw);outgoingLight=mix(outgoingLight,vec3(1.25),rim);
      if(uPipX>-9e3){vec2 p=vec2(vL.x-uPipX,vL.y-uPipY)+cn.xy*.35;float k=clamp(p.y/1.9,0.,1.);float r=.5*pow(sin(3.14159*min(1.,.2+k*.8)),.62)*(1.-.12*k);float a=(1.-smoothstep(-.10,.10,abs(p.x)-r))*smoothstep(-.06,.10,p.y)*(1.-smoothstep(1.78,1.95,p.y));
        float ey=1.-smoothstep(.6,1.5,length(vec2(abs(p.x)-.17,(p.y-1.08)*.6)/.085));outgoingLight=mix(outgoingLight,mix(vec3(1.,.54,.035),vec3(.03,.025,.02),ey*.8),a*.45);}
      float s=uSweep>0.&&uSweep<1.?1.:0.,mg=1.2+uH*.17,d=vL.x-vL.y*${TAN.toFixed(4)}-mix(-uW*.5-mg,uW*.5+mg,uSweep)+cn.x*.5,w=fwidth(d);
      outgoingLight+=s*vec3(1.,1.02,1.05)*(1.7*(1.-smoothstep(.40-w,.40+w,abs(d)))+.8*(1.-smoothstep(.07-w,.07+w,abs(d+.66)))+.25*exp(-d*d*1.2));
      outgoingLight=outgoingLight*(1.+.5*uGlowF)+uGlowF*vec3(.10,.17,.27);` : `
      outgoingLight=mix(outgoingLight,outgoingLight*1.5+.05,rim);
      float s=uSweep>0.&&uSweep<1.?1.:0.,d=(vL.x-mix(-uW*.5-2.6,uW*.5+2.6,uSweep))/1.15;outgoingLight+=s*.13*exp(-d*d);
      outgoingLight+=uGlowB*vec3(.50,.40,.25);`) + '}' }, 'foil' + front);
}
/** aE = (across the cut -1..1, 1 bright half / 0 grey half, shade) */
const edgeMat = (THREE, U) => patch(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), U, 'attribute vec3 aE;varying vec3 vE;', { color_fragment: RAWK + `vec3 c=mix(vec3(.212,.235,.262)*(1.+.12*brush),vec3(.905,.939,.973)*1.15,vE.y);
  float st=texture2D(tGrain,vec2((vL.x+vL.y)/20.,vE.x*.10)).r-.5;c=mix(c,cRaw*(.86+.22*vE.x+.22*st),gRaw)*vE.z;c+=mix(vec3(.584,.485,.323)*uGlowB*.95,vec3(.35,.5,.8)*uGlowF,vE.y);diffuseColor.rgb=c;` }, 'foiledge');

export default function ({ THREE, kit, rng }) {
  const g = new THREE.Group(), L = looks(kit, rng), u = v => ({ value: v });
  const U = { tBand: u(L.band), tGrain: u(L.grain), uRaw: u(0), uDone: u(-BIG), uSweep: u(0), uGlowF: u(0), uGlowB: u(0), uPipX: u(-BIG), uPipY: u(0), uW: u(1), uH: u(1) };
  const MF = faceMat(THREE, L, U, true), MB = faceMat(THREE, L, U, false), ME = edgeMat(THREE, U);
  /** two grids: long and thin for the mill, square cells for the fold */
  function grid(NX, NY) {
    const nx = NX + 1, n = nx * (NY + 1), m = NX >> 1, buf = k => new THREE.BufferAttribute(new Float32Array(k), 3).setUsage(THREE.DynamicDrawUsage), uv = new THREE.BufferAttribute(new Float32Array(n * 2), 2);
    const index = (rev, gap) => { const a = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { if (gap && i === m) continue; const p = j * nx + i, q = p + nx; rev ? a.push(p, q + 1, p + 1, p, q, q + 1) : a.push(p, p + 1, q + 1, p, q + 1, q); } return new THREE.BufferAttribute(new Uint32Array(a), 1); };
    const face = (mat, rev) => { const G = new THREE.BufferGeometry(), P = buf(n * 3), N = buf(n * 3); G.setAttribute('position', P); G.setAttribute('normal', N); G.setAttribute('uv', uv); const ix = [index(rev), index(rev, true)]; G.setIndex(ix[0]); const o = kit.mesh(G, mat); o.frustumCulled = false; g.add(o); return { G, P: P.array, N: N.array, o, ix }; };
    const F = face(MF, false), B = face(MB, true), M = new Float32Array(n * 3), hill = new Float32Array(n);
    // cut edges: bottom, top, left, right, then the two lips of a tear
    const row = j => [...Array(nx)].map((_, i) => j * nx + i), col = i => [...Array(NY + 1)].map((_, j) => j * nx + i), runs = [[row(0), 1], [row(NY), 1], [col(0), .82], [col(NX), .82], [col(m), .9], [col(m + 1), .9]], src = runs.flatMap(r => r[0]);
    const EP = buf(src.length * 12), EU = new THREE.BufferAttribute(new Float32Array(src.length * 8), 2), EA = new THREE.BufferAttribute(new Float32Array(src.length * 12), 3), ei = [[], []]; let c = 0;
    runs.forEach(([r, sh], k) => { r.forEach((_, i) => { const b = c * 4; [[1, 1], [0, 1], [0, 0], [-1, 0]].forEach(([t, s], e) => EA.setXYZ(b + e, t, s, sh)); if (i < r.length - 1) for (const e of [0, 2]) for (const z of [0, 1]) if (z ? !(k < 2 && i === m) : k < 4) ei[z].push(b + e, b + e + 1, b + 4 + e, b + e + 1, b + 5 + e, b + 4 + e); c++; }); });
    const EG = new THREE.BufferGeometry(); EG.setAttribute('position', EP); EG.setAttribute('uv', EU); EG.setAttribute('aE', EA); const eix = ei.map(a => new THREE.BufferAttribute(new Uint32Array(a), 1)); EG.setIndex(eix[0]); const E = new THREE.Mesh(EG, ME); E.frustumCulled = false; g.add(E);
    return { NX, NY, nx, n, m, F, B, M, uv, hill, hk: '', src, EP, EU, E, eix };
  }
  const flat = grid(320, 44), bent = grid(150, 112);
  const DN = 700, dashM = new THREE.MeshBasicMaterial({ color: kit.P.white, transparent: true }), dash = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), dashM, DN); dash.frustumCulled = false; dash.renderOrder = 7; g.add(dash);

  const S = { w: 6.2, h: 4.65, thick: .04, lift: null, fold: 0, raw: 0, done: null, hills: 0, glowF: 0, glowB: 0, sweep: 0, pipX: null, pipY: null, tear: null, ghostFrom: null, dashW: .07, ghostA: 1 };
  const th = x => typeof S.thick === 'function' ? S.thick(x) : S.thick, lf = (x, y) => S.lift ? S.lift(x, y) : 0, out = [0, 0, 0];
  /** z = offset from the centre surface. The corner rolls over a tube of radius r round a 45 deg line, then settles to .16 in front */
  function bend(x, y, z) {
    const f = S.fold; if (f > .01) { const r = .16 * Math.min(1, f / .8), s0 = -PI * r / 2, s = ((x - S.w / 2) - (y + S.h / 2) + f) * Math.SQRT1_2, a = (s - s0) / r;
      if (a > 0) { let along, H; if (a < PI) { along = s0 + (r - z) * Math.sin(a); H = r - (r - z) * Math.cos(a); } else { const t = s + s0; along = -s; H = 2 * r - (2 * r - .16 * r / .16) * sm(0, 1.3, t) - z; } const d = (along - s) * Math.SQRT1_2; x += d; y -= d; out[0] = x; out[1] = y; out[2] = H + lf(x, y); return; } }
    out[0] = x; out[1] = y; out[2] = z + lf(x, y);
  }
  const put = (A, k) => { A[k] = out[0]; A[k + 1] = out[1]; A[k + 2] = out[2]; };
  function normals({ nx, NX, NY, m }, { P, N }, sg, torn) {
    for (let j = 0; j <= NY; j++) { const ja = (j > 0 ? j - 1 : 0) * nx, jb = (j < NY ? j + 1 : NY) * nx; for (let i = 0; i < nx; i++) { let a = i > 0 ? i - 1 : 0, b = i < NX ? i + 1 : NX; if (torn) { if (i === m) b = m; if (i === m + 1) a = m + 1; }
      const p = (j * nx + a) * 3, q = (j * nx + b) * 3, r = (ja + i) * 3, s = (jb + i) * 3, ax = P[q] - P[p], ay = P[q + 1] - P[p + 1], az = P[q + 2] - P[p + 2], bx = P[s] - P[r], by = P[s + 1] - P[r + 1], bz = P[s + 2] - P[r + 2];
      const X = ay * bz - az * by, Y = az * bx - ax * bz, Z = ax * by - ay * bx, l = sg / (Math.hypot(X, Y, Z) || 1), k = (j * nx + i) * 3; N[k] = X * l; N[k + 1] = Y * l; N[k + 2] = Z * l; } }
  }
  function build(G) {
    const { w, h, hills, tear } = S, { NX, NY, nx, m, F, B, M, uv, hill } = G, x0 = -w / 2, x1 = S.ghostFrom == null ? w / 2 : cl(S.ghostFrom, x0, w / 2), torn = !!tear && tear.k > 0, tx = torn ? cl(tear.x, x0 + .3, x1 - .3) : 0, done = S.done ?? -BIG;
    const hk = hills > 0 && `${x0},${x1},${h},${torn && tx}`;
    for (let i = 0; i < nx; i++) {
      const xn = torn ? (i <= m ? x0 + (tx - x0) * i / m : tx + (x1 - tx) * (i - m - 1) / (NX - m - 1)) : x0 + (x1 - x0) * i / NX, t = Math.max(.004, th(xn)), am = hills > 0 ? hills * Math.min(.05, t * .4) * sm(done - .02, done + .13, xn) : 0;
      for (let j = 0; j <= NY; j++) {
        const y = -h / 2 + h * j / NY, v = j * nx + i, k = v * 3; let x = xn, z = 0, X = xn;
        if (torn) { const L = i <= m, d = Math.abs(xn - tx), o = cl((tear.k * 1.6 - j / NY) / .6), jag = (noise(y * 4.6 + 3, 1) - .5) * .42 + (noise(y * 11 + 7, 2) - .5) * .16, ex = (noise(y * 6 + (L ? 20 : 50), 3) - .5) * .18 * o, near = Math.exp(-d * d * 9); x += jag * near; const c = cl(1 - d / .75); X = x + (L ? -1 : 1) * (.35 * o * Math.exp(-d * 1.1) + ex * near); z = .35 * o * c * c * (.75 + .5 * noise(y * 2.3, L ? 9 : 4)); }
        uv.setXY(v, x / T, y / T); if (hk && hk !== G.hk) hill[v] = cl((noise(x * 4.4 + 40, y * 4.4 + 9) * .62 + noise(x * 8.3, y * 8.3 + 60) * .38 - .2) * 1.65);
        bend(X, y, z + t / 2); put(F.P, k); bend(X, y, z - t / 2 + am * hill[v]); put(B.P, k); bend(X, y, z); put(M, k);
      }
    }
    if (hk) G.hk = hk; normals(G, F, 1, torn); normals(G, B, -1, torn); uv.needsUpdate = true;
    for (const f of [F, B]) { f.G.attributes.position.needsUpdate = f.G.attributes.normal.needsUpdate = true; f.G.setIndex(f.ix[+torn]); }
    const e = G.EP.array, eu = G.EU.array, ua = uv.array; G.src.forEach((v, c) => { const a = v * 3; for (let q = 0; q < 3; q++) { const b = c * 12 + q; e[b] = F.P[a + q]; e[b + 3] = e[b + 6] = M[a + q]; e[b + 9] = B.P[a + q]; } for (let q = 0; q < 4; q++) { eu[c * 8 + q * 2] = ua[v * 2]; eu[c * 8 + q * 2 + 1] = ua[v * 2 + 1]; } });
    G.E.geometry.setIndex(G.eix[+torn]); G.EP.needsUpdate = G.EU.needsUpdate = true;
  }
  const A = new THREE.Vector3(), C = new THREE.Vector3(), D = new THREE.Vector3(), Q = new THREE.Quaternion(), K = new THREE.Vector3(), M4 = new THREE.Matrix4(), EX = new THREE.Vector3(1, 0, 0);
  function dashes() {
    const { w, h, fold, ghostFrom: gf, dashW } = S, a = -w / 2, b = -h / 2; let n = 0;
    const walk = (len, at) => { for (let s = 0; s < len && n < DN; s += .46) for (let q = 0; q < 4 && n < DN; q++) { const p0 = at(Math.min(len, s + q * .07)), p1 = at(Math.min(len, s + q * .07 + .07)); if (Math.min(p0[0], p1[0]) < gf - 1e-4) continue;
      bend(...p0, 0); A.fromArray(out); bend(...p1, 0); C.fromArray(out); D.subVectors(C, A); const l = D.length(); if (l < 1e-4) continue; Q.setFromUnitVectors(EX, D.divideScalar(l)); dash.setMatrixAt(n++, M4.compose(A.add(C).multiplyScalar(.5), Q, K.set(l + .004, dashW, dashW))); } };
    walk(2 * (w + h), s => s < w ? [a + s, b] : s < w + h ? [-a, b + s - w] : s < 2 * w + h ? [-a - (s - w - h), -b] : [a, -b - (s - 2 * w - h)]);
    if (fold > .3) walk(fold * Math.SQRT2, s => [w / 2 - fold + s * Math.SQRT1_2, b + s * Math.SQRT1_2]);   // the turned edge
    dash.count = n; dash.instanceMatrix.needsUpdate = true;
  }
  // a shape input given as a function is compared by its values
  const sig = () => { const { w, h } = S, a = [w, h, S.fold, S.hills, S.hills ? S.done : 0, S.ghostFrom, S.ghostFrom == null ? 0 : S.dashW, S.tear ? S.tear.k : 0, S.tear ? S.tear.x : 0]; if (typeof S.thick === 'function') for (let i = 0; i <= 160; i++) a.push(S.thick((i / 160 - .5) * w)); else a.push(S.thick);
    if (S.lift) { const ny = S.lift.length > 1 ? 12 : 0; for (let j = 0; j <= ny; j++) for (let i = 0; i <= 160; i += ny ? 4 : 1) a.push(S.lift((i / 160 - .5) * w, ny ? (j / ny - .5) * h : 0)); } return a; };
  let last = [];
  g.set = (o = {}) => {
    for (const k in o) { if (!(k in S)) throw new Error('foil: unknown control ' + k); if (o[k] !== undefined) S[k] = o[k]; }
    S.fold = cl(S.fold, 0, Math.min(S.w, S.h)); const now = sig(), G = S.fold > .01 ? bent : flat, ghost = S.ghostFrom != null, solid = !ghost || S.ghostFrom > -S.w / 2 + .01;
    if (now.length !== last.length || now.some((v, i) => v !== last[i])) { last = now; if (solid) build(G); if (ghost) dashes(); }
    for (const q of [flat, bent]) q.F.o.visible = q.B.o.visible = q.E.visible = solid && q === G;
    dash.visible = ghost && S.ghostA > .002; dashM.opacity = cl(S.ghostA);
    U.uW.value = S.w; U.uH.value = S.h; U.uRaw.value = S.raw; U.uDone.value = S.done ?? -BIG; U.uSweep.value = S.sweep; U.uGlowF.value = S.glowF; U.uGlowB.value = S.glowB; U.uPipX.value = S.pipX ?? -BIG;
    U.uPipY.value = S.pipY ?? -S.h / 2 + S.fold * (S.pipX == null ? 0 : sm(-.35, .25, S.pipX - (S.w / 2 - S.fold)));   // stands on the turned edge when the corner covers its place
  };
  g.set(); return g;
}

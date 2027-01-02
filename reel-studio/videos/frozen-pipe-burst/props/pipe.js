/** HERO copper pipe with a stepped cutaway window, split, bulge, frost and main valve.
 *  ORIGIN = world 0,0,0: built in place (axis y -1.9, z 0, along x, outer radius 1.0, bore .84). Everything is cut in the prop's own space, so it may be moved and scaled.
 *  Surface coordinates used below: x along the pipe, a = angle (0 toward us, + up), r = radius.
 *  g.splitAt [x,y,z]. g.wheel: fixed Object3D at the right rim of the valve wheel (for hands; it does not turn). */
const AY = -1.9, RO = 1, RI = .84, D2R = Math.PI / 180, AC = 42 * D2R, SX = 1.4, SL = .9, W0 = -3.9, W1 = 2.55, L0 = .2, L1 = 2.62;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
const patch = (src, map) => { for (const k in map) { if (k === 'head') { src = map[k] + '\n' + src; continue; } const c = `#include <${k.replace('<', '')}>`; if (!src.includes(c)) throw new Error('pipe: no chunk ' + k); src = src.replace(c, () => (k[0] === '<' ? map[k] + '\n' + c : c + '\n' + map[k])); } return src; };

/** outline of the stepped window in (x, a): dense points, corners rounded */
const OUT = (() => {
  const C = [[W0, -80, .13], [.3, -80, .035], [.3, -75, .035], [W1, -75, .13], [W1, 15, .13], [.3, 15, .05], [.3, 80, .13], [W0, 80, .13]].map(([x, d, r]) => [x, d * D2R, r]), key = [], n = C.length;
  for (let i = 0; i < n; i++) { const p = C[(i + n - 1) % n], c = C[i], q = C[(i + 1) % n], to = (e) => { const l = Math.hypot(e[0] - c[0], e[1] - c[1]); return [c[0] + (e[0] - c[0]) * c[2] / l, c[1] + (e[1] - c[1]) * c[2] / l]; }, a = to(p), b = to(q);
    for (let j = 0; j <= 6; j++) { const t = j / 6, u = 1 - t; key.push([u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]]); } }
  const o = []; key.forEach((a, i) => { const b = key[(i + 1) % key.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(l / .07)); for (let j = 0; j < m; j++) o.push([lerp(a[0], b[0], j / m), lerp(a[1], b[1], j / m)]); }); return o;
})();
/** signed distance to that outline, below 0 inside */
const sdWin = (x, a) => { let d = 1e9, s = 1; for (let i = 0, j = OUT.length - 1; i < OUT.length; j = i++) { const A = OUT[i], B = OUT[j], ex = B[0] - A[0], ey = B[1] - A[1], wx = x - A[0], wy = a - A[1], k = cl((wx * ex + wy * ey) / (ex * ex + ey * ey)); d = Math.min(d, (wx - ex * k) ** 2 + (wy - ey * k) ** 2); if ((A[1] > a) !== (B[1] > a) && x < ex * (a - A[1]) / ey + A[0]) s = -s; } return s * Math.sqrt(d); };
const TX = { x0: -4.1, w: 6.9, h: 3.2, W: 690, H: 320 };
let winData; const winTex = THREE => { if (!winData) { winData = new Uint8Array(TX.W * TX.H); for (let j = 0; j < TX.H; j++) for (let i = 0; i < TX.W; i++) winData[j * TX.W + i] = Math.round(cl(sdWin(TX.x0 + (i + .5) / TX.W * TX.w, ((j + .5) / TX.H - .5) * TX.h) / .2 + .5) * 255); }
  const t = new THREE.DataTexture(winData, TX.W, TX.H, THREE.RedFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t; };
const WIN = `uniform sampler2D uWin;uniform float uX;varying vec3 vP;float winD(){return (texture2D(uWin,vec2((vP.x+4.1)/6.9,vP.y/3.2+.5)).r-.5)*.2;}`;
/** the crack does not run straight */
const zig = x => .05 * Math.sin(x * 8.3 + .6) + .028 * Math.sin(x * 19 + 2);
const torn = x => .5 * Math.sin(x * 23 + 1) + .32 * Math.sin(x * 41 + 2.2) + .25 * Math.sin(x * 67);
/** ragged front of the rime: the same formula in JS and GLSL */
const rag = (x, a) => (Math.sin(x * 7.1 + a * 3) + .6 * Math.sin(x * 13.7 - a * 5 + 1.3) + .7 * Math.sin(x * 3.1 + a * 9 + 2) + .5 * Math.sin(x * 21 + a * 14)) / 2.8;

export default function ({ THREE, kit, rng }) {
  const g = new THREE.Group(), { mat, mesh } = kit, V3 = (x, y, z) => new THREE.Vector3(x, y, z), NO = { cast: false, receive: false };
  const U = { uWin: { value: winTex(THREE) }, uX: { value: -99 }, uCut: { value: 0 }, uB: { value: 0 }, uS: { value: V3(0, 0, 0) }, uF: { value: 0 }, uShake: { value: V3(0, 0, 0) }, uHeal: { value: -99 }, uHealK: { value: 0 } };
  const SHAKE = 'transformed+=uShake*exp(-pow((position.x-1.4)/1.7,2.));';
  const fin = (m, key, v = {}, f = {}) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, U); const sh = v.begin_vertex || ''; s.vertexShader = patch(s.vertexShader, { ...v, begin_vertex: sh + SHAKE, head: 'uniform vec3 uShake;' + (v.head || '') }); s.fragmentShader = patch(s.fragmentShader, f); }; m.customProgramCacheKey = () => 'fp-pipe-' + key; return m; };
  const put = (geo, m, o = {}, par = g) => { const e = mesh(geo, m, o); if (o.order != null) e.renderOrder = o.order; par.add(e); return e; };
  const VP = { head: 'attribute vec3 aP;varying vec3 vP;', begin_vertex: 'vP=aP;' }, CUTOFF = 'float wd=winD();if(wd<0.&&vP.x<uX)discard;';
  let S = { cut: 0, frost: 0, bulge: 0, split: 0, wheel: 0, heal: 0, shake: 0, t: 0 }, slit = { h: 0, w: 0, lip: 0 };

  // ---------- the surface: (x, a, r, side of the slit) -> point
  const lens = x => { const u = Math.abs(x - SX) / Math.max(slit.h, 1e-4); return u >= 1 ? 0 : 1 - u ** 1.7; };
  const place = (x, a, r, side, o) => {
    const d = Math.abs(a - AC), bx = Math.abs(x - SX), q = d / 1.25; let th = a;
    if (S.bulge > 0 && bx < 1 && q < 1) r += .16 * S.bulge * (1 - bx * bx) ** 2 * (1 - q ** 3) ** 2;
    if (slit.w > 0 && d < .46) { const l = lens(x); if (l > 0) { const n = torn(x + side * .7); const e = d < .1 ? (1 - d / .1) ** 2 : 0; th += zig(x) * l * (1 - d / .46) ** 1.5 + side * slit.w * l * (1 - d / .46) ** 1.2 + side * .035 * slit.w / .3 * n * e * Math.sqrt(l) * (side > 0 ? 1.7 : 1); if (d < .3) r += slit.lip * Math.sqrt(l) * (1 - d / .3) ** 2 * (1 + .2 * n * e); } }
    o[0] = x; o[1] = AY + r * Math.sin(th); o[2] = r * Math.cos(th); return o;
  };
  const live = [];   // geometries that follow bulge and split
  const geoOf = (q, idx, smooth) => { // q: flat list of x, a, r, side, inner
    const n = q.length / 5, G = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), aP = new Float32Array(n * 3), uv = new Float32Array(n * 2), A = [0, 0, 0], B = [0, 0, 0], C = [0, 0, 0];
    for (let i = 0; i < n; i++) { aP[i * 3] = q[i * 5]; aP[i * 3 + 1] = q[i * 5 + 1]; aP[i * 3 + 2] = q[i * 5 + 4]; uv[i * 2] = (q[i * 5] + 7.5) / 10.8; uv[i * 2 + 1] = q[i * 5 + 1] / (2 * Math.PI) + .5; }
    for (const [k, a, s] of [['position', pos, 3], ['normal', nor, 3], ['aP', aP, 3], ['uv', uv, 2]]) G.setAttribute(k, new THREE.BufferAttribute(a, s)); G.setIndex(idx);
    const fit = () => { for (let i = 0; i < n; i++) { const x = q[i * 5], a = q[i * 5 + 1], r = q[i * 5 + 2], s = q[i * 5 + 3], j = i * 3; place(x, a, r, s, A); pos[j] = A[0]; pos[j + 1] = A[1]; pos[j + 2] = A[2];
        if (!smooth) continue; const e = .006, a2 = s < 0 ? a - e : a + e, k = (q[i * 5 + 4] > .5 ? -1 : 1) * (s < 0 ? -1 : 1); place(x + e, a, r, s, B); place(x, a2, r, s, C);
        const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2]; let nx = vy * uz - vz * uy, ny = vz * ux - vx * uz, nz = vx * uy - vy * ux; const l = -k / Math.hypot(nx, ny, nz); nor[j] = nx * l; nor[j + 1] = ny * l; nor[j + 2] = nz * l; }
      G.attributes.position.needsUpdate = G.attributes.normal.needsUpdate = true; if (!smooth) G.computeVertexNormals(); };
    fit(); G.boundingSphere = new THREE.Sphere(V3(-2, AY, 0), 8); return { G, fit };
  };
  const DS = [0, .012, .026, .045, .07, .1, .135, .175, .22, .27, .32, .37, .42, .47]; for (let i = 1; i <= 20; i++) DS.push(.47 + (Math.PI - .47) * i / 20);
  const tube = xs => { const q = [], idx = []; for (const inner of [0, 1]) for (const s of [1, -1]) { const o = q.length / 5, m = DS.length; for (const x of xs) for (const d of DS) q.push(x, AC + s * d, inner ? RI : RO, s, inner);
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = o + i * m + j, b = a + 1, c = a + m, d = c + 1; (s > 0) !== !!inner ? idx.push(a, c, d, a, d, b) : idx.push(a, d, c, a, b, d); } } return geoOf(q, idx, true); };
  const span = (a, b, n) => [...Array(n + 1)].map((_, i) => a + (b - a) * i / n);

  // ---------- copper
  const R = rng(41), copperT = kit.tex(2048, 512, (c, w, h) => { c.fillStyle = '#e9e4e0'; c.fillRect(0, 0, w, h); const X = x => (x + 7.5) / 10.8 * w;
    for (let i = 0; i < 46; i++) { const x = R() * w, y = R() * h, r = 40 + R() * 150, q = c.createRadialGradient(x, y, 0, x, y, r), k = R() < .5; q.addColorStop(0, k ? 'rgba(120,70,60,.13)' : 'rgba(255,236,214,.22)'); q.addColorStop(1, k ? 'rgba(120,70,60,0)' : 'rgba(255,236,214,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < 900; i++) { const y = R() * h, x = R() * w, l = 60 + R() * 420; c.fillStyle = R() < .5 ? `rgba(255,255,255,${.03 + R() * .06})` : `rgba(90,45,30,${.03 + R() * .06})`; c.fillRect(x, y, l, .7 + R() * 1.2); }
    for (const [x, k] of [[-4.1, 1], [2.75, .9], [-1.05, .45]]) for (const [d, s, col] of [[0, .62, '70,28,40'], [.1, .34, '45,24,50'], [-.1, .4, '120,50,24']]) { const g0 = c.createLinearGradient(X(x + d - s), 0, X(x + d + s), 0); g0.addColorStop(0, `rgba(${col},0)`); g0.addColorStop(.5, `rgba(${col},${.42 * k})`); g0.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g0; c.fillRect(X(x - 1), 0, X(1) - X(-1), h); }
    for (let i = 0; i < 14; i++) { const x = R() * w, y = h * (.35 + R() * .4); c.strokeStyle = 'rgba(70,30,20,.28)'; c.lineWidth = 1 + R(); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 20 + R() * 60, y + (R() - .5) * 26); c.stroke(); } });
  const copper = fin(mat.brushed('#E0935A', { map: copperT, roughness: .37, metalness: .86, envMapIntensity: 1.35 }), 'copper', VP, { head: WIN + 'uniform float uB,uHeal,uHealK;uniform vec3 uS;',
    map_fragment: `${CUTOFF} float lipN=0.,pl=0.;vec2 sp=vec2(vP.x-1.4,vP.y-${AC.toFixed(4)});float el=sp.x*sp.x/.85+sp.y*sp.y/.5;
      float us=clamp(1.-pow(abs(sp.x)/max(uS.x,1e-3),1.7),0.,1.)*step(1e-3,uS.x);if(vP.z>.5){diffuseColor.rgb*=vec3(.72,.43,.30);diffuseColor.rgb*=1.-.93*exp(-sp.y*sp.y*5.)*smoothstep(0.,.1,us)*uS.y;}else{float pale=exp(-el*2.6)*uB;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.80,.62),pale*.75);
      for(int i=0;i<3;i++){float k=float(i)-1.,ln=sp.y-k*.115-.018*sin(vP.x*19.+k*2.)-.01*sin(vP.x*47.+k),L=.72-.2*abs(k);float hl=(1.-smoothstep(.009,.02,abs(ln)))*smoothstep(0.,.25,L*uB-abs(sp.x+k*.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.05,.03),hl*.9);}
      float ox=abs(sp.x)-uS.x,ck=(1.-smoothstep(.004,.016,abs(sp.y-.02*sin(vP.x*31.))+.05*max(ox,0.)))*step(-.06,ox)*(1.-smoothstep(.10,.24,ox))*uS.y;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.05,.015,.01),ck);float u=us;float nr=exp(-abs(sp.y)*11.)*smoothstep(0.,.25,u)*uS.y;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.74,.50),nr*.85);lipN=exp(-abs(sp.y)*16.)*smoothstep(0.,.25,u)*uS.y;pl=pale;}`, roughnessmap_fragment: 'roughnessFactor+=pl*.22;if(vP.z>.5)roughnessFactor=.75;',
    emissivemap_fragment: `float ed=(vP.x-uX)/.07;totalEmissiveRadiance+=vec3(.62,.34,.16)*lipN;totalEmissiveRadiance+=vec3(1.6,1.15,.75)*exp(-ed*ed)*step(wd,0.);float hr=(vP.x-uHeal)/.22;totalEmissiveRadiance+=vec3(.75,.85,1.)*exp(-hr*hr)*uHealK*.8;if(vP.z>.5)totalEmissiveRadiance+=diffuseColor.rgb*.10;` });
  const depthM = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); depthM.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = patch(s.vertexShader, VP); s.fragmentShader = patch(s.fragmentShader, { head: WIN, map_fragment: CUTOFF }); }; depthM.customProgramCacheKey = () => 'fp-pipe-depth';
  const still = [tube(span(-7.5, L0, 20)), tube(span(L1, 3.3, 3))], mid = tube(span(L0, L1, 92)); live.push(mid);
  for (const o of [...still, mid]) put(o.G, copper).customDepthMaterial = depthM;

  // ---------- bright cut edge, swept round the window; a second piece travels with the cut
  const bright = (key, f = {}) => fin(mat.metal('#F2B27C', { roughness: .38, metalness: .35, emissive: '#F2A468', emissiveIntensity: .34, side: THREE.DoubleSide }), key, VP, { head: WIN, ...f });
  const sweep = (() => { const PR = [[-.016, 1.005], [0, 1.005], [.02, .995], [.03, .972], [.03, .868], [.02, .845], [0, .836]], q = [], idx = [], n = OUT.length, m = PR.length;
    OUT.forEach((p, i) => { const a = OUT[(i + n - 1) % n], b = OUT[(i + 1) % n], tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty); for (const [o, r] of PR) q.push(p[0] - ty / l * o, p[1] + tx / l * o, r, p[1] > AC ? 1 : -1, 0); });
    for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = ((i + 1) % n) * m + j; idx.push(a, b, b + 1, a, b + 1, a + 1); } return geoOf(q, idx, false); })(); live.push(sweep);
  const edge = put(sweep.G, bright('edge', { map_fragment: 'if(vP.x>uX)discard;' }), { cast: false });
  const arc = (() => { const q = [], idx = []; for (let i = 0; i <= 48; i++) for (const r of [RI, RO]) q.push(0, lerp(-1.42, 1.42, i / 48), r, 1, 0); for (let i = 0; i < 48; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); return geoOf(q, idx, false).G; })();
  const runM = fin(mat.glow('#FFD9AE', 1.5, { side: THREE.DoubleSide }), 'run', { head: 'attribute vec3 aP;varying vec3 vP;uniform float uX;', begin_vertex: 'vP=vec3(uX,aP.y,0.);transformed.x=uX;' }, { head: WIN, color_fragment: 'if(winD()>0.)discard;' }), run = put(arc, runM, NO); run.frustumCulled = false;

  // ---------- split: torn bright edge through the wall, and the dark wet inside
  const lipStrip = (() => { const q = [], idx = [], xs = span(SX - SL - .01, SX + SL + .01, 92), PR = [[.03, 1.004], [.004, 1.012], [-.014, .99], [-.02, .95], [-.016, .88], [.004, .835]], m = PR.length;
    for (const s of [1, -1]) { const o = q.length / 5; for (const x of xs) for (const [d, r] of PR) q.push(x, AC + s * d, r, s, 0); for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < m - 1; j++) { const a = o + i * m + j, b = a + m; idx.push(a, b, b + 1, a, b + 1, a + 1); } }
    return geoOf(q, idx, false); })(); live.push(lipStrip);
  const SLIT = 'float u=1.-pow(abs(vP.x-1.4)/max(uS.x,1e-3),1.7);if(u<.0)discard;';
  const lips = put(lipStrip.G, fin(mat.metal('#FFD2A0', { roughness: .3, metalness: .25, emissive: '#FFB87A', emissiveIntensity: .62, side: THREE.DoubleSide }), 'lips', VP, { head: 'varying vec3 vP;uniform vec3 uS;', map_fragment: SLIT }), { cast: false });
  const darkG = (() => { const q = [], idx = [], xs = span(SX - SL, SX + SL, 40), n = 20; for (const x of xs) for (let j = 0; j <= n; j++) q.push(x, AC + lerp(-.40, .75, j / n), .77, 0, 0); for (let i = 0; i < 40; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j, b = a + n + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); } const G = geoOf(q, idx, false).G, p = G.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.max(p.getZ(i), .34)); return G; })();
  const dark = put(darkG, fin(mat.glow('#fff', 1, { side: THREE.DoubleSide }), 'dark', VP, { head: 'varying vec3 vP;uniform vec3 uS;', color_fragment: `${SLIT} float y=vP.y-${AC.toFixed(4)},w=.018*sin(vP.x*9.)+.012*sin(vP.x*21.);float gl=exp(-pow((y-.07+w)/.04,2.))*smoothstep(.1,.5,u)*(.55+.45*sin(vP.x*7.+1.)),g2=exp(-pow((y-.19-w)/.016,2.))*smoothstep(.35,.7,u)*step(0.,sin(vP.x*5.+.4));
      diffuseColor.rgb=mix(vec3(.004,.012,.028),vec3(.01,.06,.17),smoothstep(.15,-.28,y))+vec3(.10,.34,.80)*gl+vec3(.45,.72,1.)*g2*.35;` }), NO);

  // ---------- sleeves with solder beads, clips
  const turn = (pts, seg = 72) => { const o = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[1], p[0])), seg); o.rotateZ(-Math.PI / 2); o.translate(0, AY, 0); return o; };   // pts: [x, r]
  const sleeveM = fin(mat.brushed('#D18749', { roughness: .33, metalness: .88 }), 'sleeve'), solder = fin(mat.metal('#C6C1B8', { roughness: .3 }), 'solder');
  for (const x of [-4.1, 2.75]) { const p = [[-.175, .99], [-.175, 1.045]]; for (let i = 0; i <= 5; i++) p.push([-.14 - .035 * Math.cos(i * Math.PI / 10), 1.045 + .035 * Math.sin(i * Math.PI / 10)]); p.push([-.03, 1.08], [-.018, 1.068], [.018, 1.068], [.03, 1.08]); for (let i = 5; i >= 0; i--) p.push([.14 + .035 * Math.cos(i * Math.PI / 10), 1.045 + .035 * Math.sin(i * Math.PI / 10)]); p.push([.175, .99]);
    const s = turn(p); s.translate(x, 0, 0); put(s, sleeveM); for (const e of [-.172, .172]) { const t = new THREE.TorusGeometry(1.012, .034, 10, 72); const a = t.attributes.position; for (let i = 0; i < a.count; i++) { const th = Math.atan2(a.getY(i), a.getX(i)), k = 1 + .006 * Math.sin(th * 7 + x) + .004 * Math.sin(th * 17); a.setXY(i, a.getX(i) * k, a.getY(i) * k); } t.rotateY(Math.PI / 2); t.translate(x + e, AY, 0); put(t, solder, { cast: false }); } }
  const steel = fin(mat.brushed('#3d444c', { roughness: .46 }), 'steel');
  for (const [x, r] of [[-1.5, 1.0], [2.55, 1.082]]) { const s = new THREE.Shape(); s.absarc(0, 0, r + .065, -82 * D2R, -276 * D2R, true); s.absarc(0, 0, r, -276 * D2R, -82 * D2R, false); const b = new THREE.ExtrudeGeometry(s, { depth: .2, bevelEnabled: true, bevelThickness: .02, bevelSize: .014, bevelSegments: 2, curveSegments: 40 }); b.rotateY(-Math.PI / 2); b.translate(x + .1, AY, 0); put(b, steel);
    const f = kit.rbox(.34, .5, .42, .05, 2); f.translate(x, AY - .2, -1.22); put(f, steel); const sc = new THREE.CylinderGeometry(.07, .08, .07, 6); sc.translate(x, AY - r - .09, -.12); put(sc, steel, { cast: false }); }

  // ---------- rime: one rough shell, crystals on it, icicles below
  const frostG = (() => { const q = [], idx = [], nx = 104, na = 84; for (let i = 0; i <= nx; i++) for (let j = 0; j <= na; j++) q.push(lerp(-4.32, -1.2, i / nx), lerp(-Math.PI, Math.PI, j / na), 1, 1, 0); for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) { const a = i * (na + 1) + j, b = a + na + 1; idx.push(a, b, b + 1, a, b + 1, a + 1); } return geoOf(q, idx, true).G; })();
  const RAG = `float rag(vec2 p){return (sin(p.x*7.1+p.y*3.)+.6*sin(p.x*13.7-p.y*5.+1.3)+.7*sin(p.x*3.1+p.y*9.+2.)+.5*sin(p.x*21.+p.y*14.))/2.8;}float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}float front(vec2 p){return uF*1.28+.2*rag(p)*min(1.,uF*3.)-abs(p.x+2.8)*(p.x<-2.8?.84:1.);}`;
  const frostM = fin(mat.matte('#EEF7FF', { roughness: .8, emissive: '#BFDDF5', emissiveIntensity: .16, side: THREE.DoubleSide }), 'frost', { head: `attribute vec3 aP;varying vec3 vP;uniform float uF;${RAG}`,
    begin_vertex: 'vP=aP;{float f=front(aP.xy),k=smoothstep(0.,.55,f);vec2 c=floor(aP.xy*vec2(33.,27.));transformed+=normal*(-.012+k*uF*(.055+.05*h2(c)+.035*rag(aP.yx*1.7))+.018*smoothstep(0.,.1,f));}' },
    { head: `uniform float uF;${WIN}${RAG}`, map_fragment: `${CUTOFF} float fr=front(vP.xy);float gr=h2(floor(vP.xy*vec2(70.,58.)));if(fr<.16*gr)discard;diffuseColor.rgb*=mix(.86,1.04,h2(floor(vP.xy*vec2(38.,31.))+3.));diffuseColor.rgb=mix(vec3(.66,.80,.93),diffuseColor.rgb,smoothstep(0.,.42,fr));`,
      normal_fragment_begin: '{vec3 fn=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));if(dot(fn,normal)<0.)fn=-fn;normal=normalize(mix(normal,fn,.62));}', emissivemap_fragment: 'totalEmissiveRadiance+=vec3(.5,.6,.7)*step(.986,h2(floor(vP.xy*vec2(70.,58.))+9.));' });
  const frost = put(frostG, frostM); frost.customDepthMaterial = depthM; frost.castShadow = false;
  const NC = 620, cry = new THREE.InstancedMesh(new THREE.ConeGeometry(.5, 1, 4, 1, true), fin(mat.soft('#F6FBFF', { emissive: '#CFE8FB', emissiveIntensity: .22, flatShading: true }), 'cry'), NC), rc = rng(7), seeds = [], M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = V3(0, 1, 0);
  for (let i = 0; i < NC; i++) { const x = -2.8 + (rc() + rc() - 1) * 1.45, top = i % 5 < 2, a = top ? Math.PI / 2 + (rc() - .5) * 1.1 : i % 5 === 2 ? -Math.PI / 2 + (rc() - .5) * 1.1 : (rc() - .5) * 2.7, n = V3((rc() - .5) * 1.3, Math.sin(a) + (rc() - .5) * .7, Math.cos(a) + (rc() - .5) * .7).normalize(); seeds.push({ x, a, in: sdWin(x, a) < .03, q: new THREE.Quaternion().setFromUnitVectors(Y, n), n, l: .07 + rc() ** 2 * .15, w: .03 + rc() * .035 }); }
  cry.castShadow = false; cry.frustumCulled = false; g.add(cry);
  const iceM = fin(mat.plastic('#D5ECFB', { roughness: .12, transparent: true, opacity: .86, emissive: '#9CCBEA', emissiveIntensity: .25 }), 'icicle', {}, { '<opaque_fragment': '{float e=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),1.6);outgoingLight+=vec3(.55,.68,.8)*e*.7;diffuseColor.a=mix(.72,1.,e);}' });
  const ici = [[-3.72, .38, .09], [-3.3, .62, .12], [-2.93, .44, .09], [-2.52, .7, .13], [-2.12, .5, .1], [-1.78, .25, .07]].map(([x, l, r], i) => { const p = []; for (let j = 0; j <= 16; j++) { const k = j / 16; p.push(new THREE.Vector2(j === 16 ? 0 : Math.max(.004, r * (1 - k) ** .8 * (1 + .12 * Math.sin(k * 15 + i * 2)) + .05 * Math.exp(-k * 14)), -k * l)); } const e = put(new THREE.LatheGeometry(p.reverse(), 14), iceM, { cast: false }); e.position.set(x, AY - .97, .1 * Math.sin(i * 2.4)); e.userData.x = x; return e; });

  // ---------- main valve
  const bronze = fin(mat.brushed('#B98544', { roughness: .4, metalness: .8 }), 'bronze'), vb = []; for (const [x, r] of [[-.36, .99], [-.36, 1.12], [-.33, 1.15], [-.2, 1.15], [-.17, 1.12], [-.15, 1.07], [-.08, 1.13], [0, 1.15], [.08, 1.13], [.12, 1.07], [.13, 1.1], [.16, 1.12], [.24, 1.12], [.27, 1.09], [.27, .99]]) vb.push([x, r]);
  const body = turn(vb, 8); { const o = body.toNonIndexed(); o.computeVertexNormals(); o.translate(0, -AY, 0); o.rotateX(Math.PI / 8); o.translate(-4.55, AY, 0); put(o, bronze); }
  const head = new THREE.Group(); head.position.set(-4.55, -.3, .4); head.rotation.x = 50 * D2R; g.add(head);   // local y = axis of the stem
  const lat = (p, m, seg = 32) => put(new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), seg), m, {}, head);
  lat([[.44, -1.15], [.44, -.72], [.4, -.68], [.27, -.62], [.27, -.44], [.24, -.4], [0, -.4]], bronze); { const n = new THREE.CylinderGeometry(.3, .3, .15, 6); n.translate(0, -.5, 0); put(n, bronze, {}, head); } lat([[.075, -.45], [.075, .07], [.05, .1], [0, .1]], fin(mat.metal('#D9C7A2'), 'stem'), 20);
  const wheel = new THREE.Group(); head.add(wheel); const red = fin(mat.soft('#8E3526', { roughness: .42, clearcoat: .45 }), 'red');
  { const t = new THREE.TorusGeometry(.43, .07, 14, 60); t.rotateX(Math.PI / 2); put(t, red, {}, wheel); const h = new THREE.CylinderGeometry(.12, .14, .13, 24); put(h, red, {}, wheel); for (let i = 0; i < 5; i++) { const s = new THREE.CapsuleGeometry(.045, .26, 4, 10); s.rotateZ(Math.PI / 2); s.translate(.25, 0, 0); s.rotateY(i * Math.PI * .4 + .3); put(s, red, {}, wheel); }
    const d = new THREE.SphereGeometry(.05, 14, 10); d.scale(1, .5, 1); d.translate(.43, .06, 0); d.rotateY(Math.PI / 2 - .25); put(d, mat.soft('#FFFFFF', { emissive: '#ffffff', emissiveIntensity: .3 }), { cast: false }, wheel); const nut = new THREE.CylinderGeometry(.06, .06, .08, 6); nut.translate(0, .09, 0); put(nut, steel, {}, wheel); }
  const grip = new THREE.Object3D(); grip.position.set(.46, .05, 0); head.add(grip);

  // ---------- pale ring of the rewind
  const ringM = mat.glow('#EAF3FF', 1.25, { transparent: true, depthWrite: false }), ring = put(new THREE.TorusGeometry(1.15, .035, 10, 80), ringM, { ...NO, order: 6 }); ring.rotation.y = Math.PI / 2;
  const haloM = new THREE.ShaderMaterial({ uniforms: { k: U.uHealK }, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying float vy;void main(){vy=uv.y*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform float k;varying float vy;void main(){float a=exp(-vy*vy*6.)*(1.-vy*vy);gl_FragColor=vec4(.82,.90,1.,a*.42*k);}' });
  const halo = put(new THREE.CylinderGeometry(1.06, 1.06, .8, 64, 1, true), haloM, { ...NO, order: 5 }); halo.rotation.z = Math.PI / 2;

  g.splitAt = [1.4, -1.28, .79]; g.wheel = grip;
  let kDef = '', kFro = '';
  /** merges: an omitted control keeps its value */
  g.set = (o = {}) => {
    for (const k in o) if (o[k] !== undefined) S[k] = o[k];
    const cut = cl(S.cut), fr = cl(S.frost), sp = cl(S.split), bu = cl(S.bulge), he = cl(S.heal);
    U.uX.value = cut <= 0 ? -99 : cut >= 1 ? 99 : lerp(W0 - .02, W1 + .02, cut); edge.visible = cut > 0; run.visible = cut > 0 && cut < 1;
    const d = `${bu}|${sp}`; if (d !== kDef) { kDef = d; S.bulge = bu; slit = { h: SL * sm(0, .65, sp), w: .3 * sm(.05, .8, sp), lip: .21 * sm(.45, 1, sp) }; for (const l of live) l.fit(); }
    U.uB.value = bu; U.uS.value.set(sp > 0 ? slit.h : 0, sm(.1, .8, sp), 0); lips.visible = dark.visible = sp > 0;
    U.uF.value = fr; frost.visible = cry.visible = fr > .002;
    const f = `${fr}|${U.uX.value}`; if (f !== kFro) { kFro = f; seeds.forEach((s, i) => { const m = fr * 1.28 + .2 * rag(s.x, s.a) * Math.min(1, fr * 3) - Math.abs(s.x + 2.8) * (s.x < -2.8 ? .84 : 1), k = s.in && s.x < U.uX.value ? 0 : sm(.02, .4, m) * (.35 + .65 * fr), r = 1 + .05 * k; M4.compose(V3(s.x, AY + r * Math.sin(s.a), r * Math.cos(s.a)).addScaledVector(s.n, s.l * k * .45), s.q, V3(s.w * k, s.l * k, s.w * k)); cry.setMatrixAt(i, M4); }); cry.instanceMatrix.needsUpdate = true;
      for (const e of ici) { const k = sm(.12, 1, fr * 1.25 - .22 * Math.abs(e.userData.x + 2.8)); e.visible = k > .01; e.scale.set(.5 + .5 * k, Math.max(k, .01), .5 + .5 * k); } }
    const turns = ((S.wheel % 1) + 1) % 1; wheel.rotation.y = -turns * 2 * Math.PI;
    const on = he > 0 && he < 1, hx = lerp(3.3, -4.2, he), hk = on ? sm(0, .06, he) * sm(1, .94, he) : 0; U.uHeal.value = on ? hx : -99; U.uHealK.value = hk; ring.visible = halo.visible = on; ring.position.set(hx, AY, 0); halo.position.set(hx, AY, 0); ringM.opacity = hk;
    const k = .03 * cl(S.shake), t = S.t; U.uShake.value.set(0, k * (.7 * Math.sin(t * 83) + .3 * Math.sin(t * 131 + 1)), k * .5 * Math.sin(t * 97 + 2));
  };
  g.set(); return g;
}

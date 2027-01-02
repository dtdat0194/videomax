/** Inside of the ceramic as a stage: tightly packed grains, cut flat on top, picket fences on the borders, electrons. A picture of an electrical barrier, not of matter.
 *  ORIGIN = centre of the top face. Bed 11.2 x 8.4 (x, z), 1.2 thick. Current runs along +x.
 *  g.thermo is a SEPARATE group (origin = its foot, 4.4 tall) and NOT a child of g: the scene adds it: macro.add(g, g.thermo).
 *  set({...})  pure; a control that is left out keeps its value. null switches wave, stopRun and goRun off. */
const DEF = { fence: .06, wave: null, run: 0, block: 0, stopRun: null, goRun: null, goShare: 0, heat: .05, edge: 0, pop: 0, cool: 0, coolRun: 0, level: .12, markPulse: 0, thermoOn: 1, focus: 0, hold: 0, tail: .5, shadow: 1 };
export const SEED = 1018, BX = 5.6, BZ = 4.2, LANES = 8, GAP = .44, LOOP = 12, FH = 1.0, KERB = .06;
const laneZ = i => -3.68 + i * 1.05, NP = [0, 1, 2, 3, 4, 5, 6, 7, 3];   // lanes of the nine passers

/** grains (convex cells of a jittered honeycomb), the borders between them with one gap each, and the passers' ways through the gaps. Plain numbers, no three.js */
export function layout(rng, seed = SEED) {
  const rnd = rng(seed), S = [], COL = 6, ROW = 4;
  for (let i = 0; i < COL; i++) for (let j = 0; j < ROW + (i % 2); j++) S.push([(i + .5) / COL * 2 * BX - BX + (rnd() - .5) * .56, (j + (i % 2 ? 0 : .5)) / ROW * 2 * BZ - BZ + (rnd() - .5) * .56]);
  const cells = [], edges = [];
  S.forEach((s, a) => { let p = [[-BX, -BZ, -1], [BX, -BZ, -1], [BX, BZ, -1], [-BX, BZ, -1]];   // third number: who lives beyond the side that STARTS here
    S.forEach((o, b) => { if (a === b) return; const nx = o[0] - s[0], nz = o[1] - s[1], d = (o[0] ** 2 + o[1] ** 2 - s[0] ** 2 - s[1] ** 2) / 2, f = q => q[0] * nx + q[1] * nz - d, out = [];
      for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length], fa = f(A), fb = f(B); if (fa <= 0) out.push(A); if (fa <= 0 !== fb <= 0) { const k = fa / (fa - fb); out.push([A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, fa <= 0 ? b : A[2]]); } } p = out; });
    cells.push({ s, p }); });
  cells.forEach((c, a) => c.p.forEach((A, i) => { const b = A[2], B = c.p[(i + 1) % c.p.length]; if (b > a) { const L = Math.hypot(B[0] - A[0], B[1] - A[1]); edges.push({ a, b, A, B, L, ux: (B[0] - A[0]) / L, uz: (B[1] - A[1]) / L }); } }));
  // the gap of a border sits as far as possible from the lanes that cross it: whoever goes straight on meets pickets
  for (const e of edges) { e.cross = []; for (let l = 0; l < LANES; l++) { const k = (laneZ(l) - e.A[1]) / (e.B[1] - e.A[1]); if (k >= 0 && k <= 1) e.cross.push({ l, t: k * e.L, x: e.A[0] + (e.B[0] - e.A[0]) * k }); }
    let best = -1; const m = Math.min(.24 + GAP / 2, e.L / 2); for (let i = 0; i <= 20; i++) { const t = m + (e.L - 2 * m) * i / 20, q = Math.min(.8, ...e.cross.map(c => Math.abs(c.t - t))) - Math.abs(t - e.L / 2) * .05; if (q > best) { best = q; e.g = t; } } e.gx = e.A[0] + e.ux * e.g; e.gz = e.A[1] + e.uz * e.g; }
  const lanes = [...Array(LANES)].map((_, l) => edges.flatMap(e => e.cross.filter(c => c.l === l).map(c => ({ x: c.x, t: c.t, e, stand: Math.min(.42, .2 / Math.max(.3, Math.abs(e.uz))) }))).sort((a, b) => a.x - b.x));
  const inCell = (x, z) => S.reduce((m, s, i) => (Math.hypot(s[0] - x, s[1] - z) < Math.hypot(S[m][0] - x, S[m][1] - z) ? i : m), 0);
  const ways = NP.map((l, n) => { const z0 = laneZ(l) + (n === 8 ? .45 : 0); let c = inCell(-BX + .05, z0); const pts = [[-LOOP / 2, z0], [-BX + .1, z0]];
    for (let guard = 0; guard < 14; guard++) { const opt = edges.filter(e => (e.a === c || e.b === c) && Math.abs(e.uz) > .35).map(e => ({ e, n: e.a === c ? e.b : e.a })).filter(o => S[o.n][0] > S[c][0] + .5); if (!opt.length) break;
      opt.sort((p, q) => Math.abs(p.e.gz - z0) - Math.abs(q.e.gz - z0)); const { e, n: nx } = opt[0], N = [e.uz, -e.ux], d = N[0] * (S[nx][0] - S[c][0]) + N[1] * (S[nx][1] - S[c][1]) > 0 ? 1 : -1;
      for (const k of [-.3, 0, .3]) pts.push([e.gx + N[0] * d * k, e.gz + N[1] * d * k]); c = nx; }
    pts.push([BX, pts[pts.length - 1][1] * .5 + S[c][1] * .5], [LOOP / 2, S[c][1]]); return pts; });
  return { S, cells, edges, lanes, ways };
}

export default function ({ THREE, kit, clamp, lerp, rng }) {
  const g = new THREE.Group(), { mat, mesh, rbox, tex } = kit, f = v => ({ value: v }), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, rnd = rng(21), Ly = layout(rng), { cells, edges, lanes, ways } = Ly;
  const U = { uHeat: f(0), uEdge: f(0), uPop: f(0), uCool: f(0), uRun: f(0) }, nx = x => (x + BX) / (2 * BX), liftAt = (pop, x) => { const k = clamp((pop * 1.45 - nx(x)) / .45); return .15 * Math.sin(Math.PI * k); };

  // ---------- grains: one mesh. aG = (centre x, tone, lifts 0|1), aE = 1 at the border
  const P = [], G = [], E = [], tri = (a, b, c, ga, ea) => { P.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) G.push(...ga); E.push(...ea); };
  const clean = p => p.filter((q, i) => { const o = p[(i + 1) % p.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > .1; });
  const inset = (p, d) => p.map((q, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], n1 = [q[1] - a[1], a[0] - q[0]], n2 = [b[1] - q[1], q[0] - b[0]], l1 = Math.hypot(...n1), l2 = Math.hypot(...n2); n1[0] /= l1; n1[1] /= l1; n2[0] /= l2; n2[1] /= l2; const k = 1 + n1[0] * n2[0] + n1[1] * n2[1]; return [q[0] - d * (n1[0] + n2[0]) / k, q[1] - d * (n1[1] + n2[1]) / k]; });
  /** put(u, v, h) -> xyz: h = height out of the cut face. ccw = winding of the outline seen from outside */
  const grain = (poly, put, lift, depth) => { const p = clean(poly), m = p.reduce((s, q) => [s[0] + q[0] / p.length, s[1] + q[1] / p.length], [0, 0]), tone = .86 + rnd() * .28, tx = (rnd() - .5) * .045, tz = (rnd() - .5) * .045, h = q => (q[0] - m[0]) * tx + (q[1] - m[1]) * tz, a = inset(p, .028), b = inset(p, .085), c = b.map(q => [m[0] + (q[0] - m[0]) * .78, m[1] + (q[1] - m[1]) * .78]), GA = [put(...m, 0)[0], tone, lift];
    const R = [a.map(q => put(...q, -depth)), a.map(q => put(...q, h(q) - .05)), b.map(q => put(...q, h(q))), c.map(q => put(...q, h(q)))], W = [1, 1, .75, 0];
    for (let r = 0; r < 3; r++) for (let i = 0; i < p.length; i++) { const j = (i + 1) % p.length; tri(R[r][i], R[r + 1][j], R[r][j], GA, [W[r], W[r + 1], W[r]]); tri(R[r][i], R[r + 1][i], R[r + 1][j], GA, [W[r], W[r + 1], W[r + 1]]); }
    for (let i = 0; i < p.length; i++) tri(R[3][i], put(...m, 0), R[3][(i + 1) % p.length], GA, [0, 0, 0]); };
  cells.forEach(c => grain(c.p, (x, z, h) => [x, h, z], 1, .4));
  // the cut front: upper row = the same grains, lower row = their neighbours underneath
  const xs = [-BX, ...cells.flatMap(c => c.p.filter((q, i) => Math.abs(q[1] - BZ) < 1e-6 && q[0] < BX - 1e-6 && q[0] > -BX + 1e-6).map(q => q[0])), BX].sort((a, b) => a - b).filter((x, i, a) => !i || x - a[i - 1] > 1e-4);
  const dn = xs.map(() => .46 + rnd() * .14), mid = xs.slice(1).map((x, i) => [(x + xs[i]) / 2 + (rnd() - .5) * .2, .68 + rnd() * .12]), frontAt = (x, y, h) => [x, y, BZ + h], rev = a => a.slice().reverse();
  for (let i = 0; i < mid.length; i++) grain(rev([[xs[i], 0], [xs[i], -dn[i]], [mid[i][0], -mid[i][1]], [xs[i + 1], -dn[i + 1]], [xs[i + 1], 0]]), frontAt, 1, .2);
  for (let i = 0; i <= mid.length; i++) { const a = i ? mid[i - 1] : [-BX, dn[0]], b = i < mid.length ? mid[i] : [BX, dn[i]], top = i && i < mid.length ? [[xs[i], -dn[i]]] : []; grain(rev([[a[0], -a[1]], [a[0], -1.2], [b[0], -1.2], [b[0], -b[1]], ...top]), frontAt, 0, .2); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('aG', new THREE.Float32BufferAttribute(G, 3)); geo.setAttribute('aE', new THREE.Float32BufferAttribute(E, 1)); geo.computeVertexNormals();
  const HEATC = 'float hl=clamp(uHeat*(1.+.9*(1.-uHeat)*(.35-vG.x/5.6)),0.,1.);', EDGE = 'float ef=smoothstep(.10,-.02,(vQ.x+5.6)/11.2-uEdge*1.15)*smoothstep(0.,.08,uEdge);';
  const skin = (m, key, color, emi, attr = true) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, U); s.vertexShader = `uniform float uPop;${attr ? 'attribute vec3 aG;attribute float aE;' : ''}varying vec3 vG,vQ;varying float vE;\n` + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;' + (attr ? 'vG=aG;vE=aE;float pk=clamp((uPop*1.45-(aG.x+5.6)/11.2)/.45,0.,1.);transformed.y+=.15*sin(3.14159265*pk)*aG.z;' : 'vG=vec3(position.x,1.,0.);vE=1.;'));
      s.fragmentShader = 'uniform float uHeat,uEdge;varying vec3 vG,vQ;varying float vE;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' + HEATC + color).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + EDGE + emi); }; m.customProgramCacheKey = () => 'grains-' + key; return m; };
  const COLD = 'vec3(.093,.147,.216)', HOT = 'vec3(.584,.210,.048)';
  const gm = skin(mat.matte('#ffffff', { roughness: .8, envMapIntensity: .6 }), 'g', `vec3 cell=floor(vQ*26.);float sp=fract(sin(dot(cell,vec3(12.99,78.23,37.7)))*43758.5);diffuseColor.rgb=mix(${COLD},${HOT},hl)*vG.y*(.95+.1*sp)*(1.+.9*vE*vE);`, 'totalEmissiveRadiance+=diffuseColor.rgb*hl*.06+vec3(.75,.93,1.)*ef*vE*vE*.9;');
  const bed = mesh(geo, gm); g.add(bed);
  const core = mesh(new THREE.BoxGeometry(2 * BX - .06, 1.12, 2 * BZ - .1), skin(mat.matte('#ffffff'), 'c', 'diffuseColor.rgb=mix(vec3(.36,.46,.56),vec3(.95,.62,.33),hl);', 'totalEmissiveRadiance+=vec3(.75,.93,1.)*ef*1.2;', false), { cast: false }); core.position.y = -.63; g.add(core);

  // ---------- fences: pickets and two rails on every border, one gap each. Pickets on steep borders turn a little to us, so their flat face is seen
  const picks = [], rails = [], posts = [];
  for (const e of edges) { const ang = Math.atan2(-e.uz, e.ux), a0 = ((ang + Math.PI / 2) % Math.PI + Math.PI) % Math.PI - Math.PI / 2, yaw = clamp(a0, -.5, .5);
    for (const [s, t, gap] of [[.05, e.g - GAP / 2, 1], [e.g + GAP / 2, e.L - .05, 0]]) { const L = t - s; if (L < .1) continue; const at = d => [e.A[0] + e.ux * d, e.A[1] + e.uz * d], n = Math.max(1, Math.round(L / .24)), c = at((s + t) / 2); for (let i = 0; i < n; i++) { const d = gap ? t - .08 - i * (L - .16) / Math.max(1, n - 1) : s + .08 + i * (L - .16) / Math.max(1, n - 1); picks.push([...at(n === 1 ? (gap ? t - .08 : s + .08) : d), yaw]); } for (const y of [.3, .68]) rails.push([...c, a0, L, y]); } }
  const sh = new THREE.Shape(); sh.moveTo(-.08, 0); sh.lineTo(.08, 0); sh.lineTo(.08, .87); sh.lineTo(0, 1); sh.lineTo(-.08, .87); const pg = new THREE.ExtrudeGeometry(sh, { depth: .07, bevelEnabled: false }); pg.translate(0, 0, -.035);
  const paint = (q, side) => { const n = q.attributes.normal, c = []; for (let i = 0; i < n.count; i++) c.push(...(Math.abs(n.getZ(i)) > .7 ? [1, 1, 1] : side)); q.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return q; };
  const fm = mat.matte('#F6F2EA', { vertexColors: true, emissive: '#F6F2EA', emissiveIntensity: .14 }); /* darker toward the foot: one row stands clear of the row behind it */ fm.onBeforeCompile = s => { s.vertexShader = 'varying float vH;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvH=position.y;'); s.fragmentShader = 'varying float vH;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=mix(vec3(.34,.38,.46),vec3(1.06),smoothstep(-.05,.62,vH));\n#include <opaque_fragment>'); }; fm.customProgramCacheKey = () => 'grains-f'; const pk = new THREE.InstancedMesh(paint(pg, [.17, .21, .28]), fm, picks.length), rl = new THREE.InstancedMesh(paint(new THREE.BoxGeometry(1, .09, .05).translate(0, .5, 0), [.45, .5, .58]), fm, rails.length); for (const q of [pk, rl]) { q.castShadow = q.receiveShadow = true; q.frustumCulled = false; g.add(q); }

  // ---------- electrons
  const el = []; { const used = {}; NP.forEach((l, n) => { const k = (l * 5 + (n === 8 ? 3 : 0)) % 6; used[l + '/' + k] = 1; el.push({ way: n, off: k * 2 + (l % 3) * .62 + .2, l }); }); for (let l = 0; l < LANES; l++) for (let k = 0; k < 6; k++) if (!used[l + '/' + k]) el.push({ way: -1, l, off: k * 2 + (l % 3) * .62 + (rnd() - .5) * .5, rank: 0 }); }
  const wait = el.filter(e => e.way < 0); wait.forEach((e, i) => { e.rank = (i * 16 % 39 + .5) / 39; });
  const paths = ways.map(w => { const c = new THREE.CatmullRomCurve3(w.map(q => V(q[0], 0, q[1])), false, 'centripetal'); c.arcLengthDivisions = 600; const p = c.getSpacedPoints(400); return p; });
  const NE = el.length, mod = x => ((x % LOOP) + LOOP) % LOOP, cyan = new THREE.Color('#7FE3FF'), r = .15, sph = new THREE.SphereGeometry(r, 18, 12);
  const inst = (q, m, o) => { const x = new THREE.InstancedMesh(q, m, NE); x.frustumCulled = false; x.renderOrder = o; g.add(x); return x; };
  const aB = new THREE.InstancedBufferAttribute(new Float32Array(NE).fill(1), 1), faded = m => { m.onBeforeCompile = s => { s.vertexShader = 'attribute float aB;varying float vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=aB;'); s.fragmentShader = 'varying float vB;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'diffuseColor.a*=vB;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'grains-ball'; return m; }; sph.setAttribute('aB', aB);   // opacity per ball: `focus` fades the parked ones to 35%
  const ball = inst(sph, faded(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true })), 0); ball.castShadow = true; for (let i = 0; i < NE; i++) ball.setColorAt(i, cyan);
  // the part of a ball that a fence hides still shines through a little. Drawn in the opaque pass right after bed and fences: Pip and labels cover it as usual
  const ghost = inst(sph, faded(new THREE.MeshBasicMaterial({ color: '#ffffff', depthFunc: THREE.GreaterDepth, depthWrite: false, opacity: .72, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor })), -8); ghost.instanceColor = ball.instanceColor; ghost.instanceMatrix = ball.instanceMatrix;
  bed.renderOrder = core.renderOrder = pk.renderOrder = rl.renderOrder = -10;
  // halo and tail: one flat strip per electron, always broad side to the camera. aH = head, aT = tail end
  const sg = new THREE.InstancedBufferGeometry(), sp = [], si = []; for (let i = 0; i <= 8; i++) for (const s of [-1, 1]) sp.push(i / 8, s, 0); for (let i = 0; i < 8; i++) si.push(i * 2, i * 2 + 1, i * 2 + 3, i * 2, i * 2 + 3, i * 2 + 2); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setIndex(si); const aH = new THREE.InstancedBufferAttribute(new Float32Array(NE * 3), 3), aT = new THREE.InstancedBufferAttribute(new Float32Array(NE * 3), 3), aA = new THREE.InstancedBufferAttribute(new Float32Array(NE), 1); sg.setAttribute('aH', aH); sg.setAttribute('aT', aT); sg.setAttribute('aA', aA); sg.instanceCount = NE;
  const tailM = new THREE.Mesh(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute vec3 aH,aT;attribute float aA;varying vec3 q;void main(){vec4 a=modelViewMatrix*vec4(aH,1.),b=modelViewMatrix*vec4(aT,1.);float S=length(modelMatrix[0].xyz);vec3 d=b.xyz-a.xyz;float L=length(d);d=L>1e-4?d/L:vec3(-1.,0.,0.);vec3 s=normalize(cross(d,a.xyz));float R=.30*S,k=position.x;vec3 p=a.xyz-d*R+d*k*(L+2.*R);p+=s*position.y*R;q=vec3(k*(L+2.*R)/R-1.,position.y,L/R);vec4 w=vec4(p,1.);gl_Position=projectionMatrix*w;vA=aA;}'.replace('varying vec3 q;', 'varying vec3 q;varying float vA;'),
    fragmentShader: 'varying vec3 q;varying float vA;void main(){float h=exp(-dot(q.xy,q.xy)*3.2)*.55,w=mix(.52,.10,clamp(q.x/max(q.z,.01),0.,1.)),t=q.x>0.&&q.z>.02?(1.-smoothstep(w*.55,w,abs(q.y)))*(1.-clamp(q.x/q.z,0.,1.))*.8:0.;float a=max(h*(1.-smoothstep(.8,1.,length(vec2(min(q.x,0.),q.y)))),t)*vA;gl_FragColor=vec4(.212,.768,1.,a);}' })); tailM.frustumCulled = false; tailM.renderOrder = 4; g.add(tailM);

  // ---------- cool air: pale wisps that sweep from left to right over the fences
  const cp = [], ca = [], ci = []; for (let b = 0; b < 6; b++) { const o = cp.length / 3; for (let i = 0; i <= 30; i++) for (const s of [-1, 1]) { cp.push(i / 30, s, 0); ca.push(b); } for (let i = 0; i < 30; i++) { const a = o + i * 2; ci.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cg.setAttribute('aB', new THREE.Float32BufferAttribute(ca, 1)); cg.setIndex(ci);
  const wisp = new THREE.Mesh(cg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'attribute float aB;uniform float uRun;varying vec2 q;varying float vF;vec3 W(float k){float h=fract(uRun+aB*.39),x=-9.2+h*15.+k*3.4;return vec3(x,1.15+.28*mod(aB,3.)+.20*sin(x*1.3+aB*2.1),-3.5+aB*1.4);}void main(){q=position.xy;float h=fract(uRun+aB*.39);vF=smoothstep(0.,.18,h)*(1.-smoothstep(.78,1.,h));vec4 a=modelViewMatrix*vec4(W(q.x),1.),b=modelViewMatrix*vec4(W(q.x+.02),1.);vec3 s=normalize(cross(b.xyz-a.xyz,a.xyz));a.xyz+=s*q.y*.24*sin(3.1416*q.x)*length(modelMatrix[0].xyz);gl_Position=projectionMatrix*a;}', fragmentShader: 'uniform float uCool;varying vec2 q;varying float vF;void main(){gl_FragColor=vec4(.72,.88,1.,uCool*vF*.7*(1.-q.y*q.y)*sin(3.1416*q.x));}' })); wisp.frustumCulled = false; wisp.renderOrder = 6; g.add(wisp);

  // ---------- thermometer
  const th = new THREE.Group(), T = new THREE.Group(), Y0 = .62, YL = 3.5, basic = (c, o) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c), ...o }); th.add(T); g.thermo = th;
  const at = (m, x, y, z) => (m.position.set(x, y, z), T.add(m), m), flat = (q, c, o) => mesh(q, basic(c, o), { cast: false, receive: false });
  at(mesh(rbox(.56, 4.4, .24, .27), mat.soft('#F4F3EF')), 0, 2.2, 0); at(flat(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.absarc(0, 4.16, .135, 0, Math.PI); s.lineTo(-.135, .4); s.lineTo(.135, .4); return s; })(), 12), '#1D2935'), 0, 0, .125); at(flat(new THREE.CircleGeometry(.205, 32), '#1D2935'), 0, .36, .126);
  at(flat(new THREE.CircleGeometry(.165, 32), '#F0943A'), 0, .36, .13); const col = at(flat(new THREE.PlaneGeometry(.19, 1).translate(0, .5, 0), '#F0943A'), 0, .4, .132), sheen = at(flat(new THREE.PlaneGeometry(.04, 1).translate(0, .5, 0), '#FFD3A0'), -.045, .4, .134);
  const mark = new THREE.Group(); mark.position.set(0, Y0 + .75 * YL, .15); T.add(mark); const tri2 = (k, x) => { const s = new THREE.Shape(); s.moveTo(.30 - k * 1.8 + x, 0); s.lineTo(.72 + k, .24 + k * 1.5); s.lineTo(.72 + k, -.24 - k * 1.5); return new THREE.ShapeGeometry(s); };
  const mW = basic('#F4F3EF'), mD = basic('#16171A'); const mk = (q, m, z) => { const o = new THREE.Mesh(q, m); o.position.z = z; mark.add(o); }; mk(tri2(.055, 0), mW, 0); mk(tri2(0, 0), mD, .01); mk(new THREE.PlaneGeometry(.6, .13), mD, .012);
  const hl = [at(flat(new THREE.PlaneGeometry(.62, .035), '#ffffff', { transparent: true }), 0, 0, .18), at(flat(new THREE.PlaneGeometry(.30, .05), '#ffffff', { transparent: true }), 0, 0, .18)]; hl[0].position.y = mark.position.y - .085;

  // ---------- state
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), p = V(), sc = V(), c1 = new THREE.Color(), dk = new THREE.Color('#16171A'), wh = new THREE.Color('#ffffff'), st = { ...DEF };
  const rise = k => { const u = clamp(k) - 1; return 1 + 2.9 * u ** 3 + 1.9 * u * u; };   // overshoot 1.12
  const spot = (e, run, o) => { const k = mod(run + e.off) / LOOP * 400, i = Math.min(399, Math.floor(k)); return o.lerpVectors(paths[e.way][i], paths[e.way][i + 1], k - i); };
  g.set = (o = {}) => {
    for (const k in DEF) if (o[k] !== undefined) st[k] = o[k]; const s = st, S0 = s.stopRun, held = s.block > 0 && S0 !== null, run = s.run;
    const hAt = x => (s.wave === null ? s.fence : lerp(KERB, s.fence, rise((s.wave * 1.28 - nx(x)) / .28)));
    for (const q of [bed, pk, rl, ball]) q.castShadow = s.shadow > .5;   // off while the bed is small inside the lens: no stray shadow on the room
    U.uHeat.value = clamp(s.heat); U.uEdge.value = clamp(s.edge); U.uPop.value = clamp(s.pop); U.uCool.value = clamp(s.cool); U.uRun.value = s.coolRun; wisp.visible = s.cool > .003;
    picks.forEach((q, i) => { const h = Math.max(.004, hAt(q[0])) * FH; pk.setMatrixAt(i, M.compose(p.set(q[0], liftAt(s.pop, q[0]) - .02, q[1]), Q.setFromEuler(Eu.set(0, q[2], 0)), sc.set(1, h, 1))); }); pk.instanceMatrix.needsUpdate = true;
    rails.forEach((q, i) => { const h = Math.max(.004, hAt(q[0])); rl.setMatrixAt(i, M.compose(p.set(q[0], liftAt(s.pop, q[0]) - .02 + q[4] * h * FH - .5 * Math.min(1, h * 1.2), q[1]), Q.setFromEuler(Eu.set(0, q[2], 0)), sc.set(q[3], Math.min(1, h * 1.2), 1))); }); rl.instanceMatrix.needsUpdate = true;
    // where every waiter stands: the next border of its lane, one behind the other if two meet there
    if (held) for (let l = 0; l < LANES; l++) { const q = wait.filter(e => e.l === l).map(e => ({ e, x0: mod(S0 + e.off) - LOOP / 2 })).sort((a, b) => b.x0 - a.x0), n = new Map(); for (const { e, x0 } of q) { let c = lanes[l].find(c => c.x - c.stand > x0), add = 0; if (!c) { c = lanes[l][0]; add = LOOP; } const k = n.get(c) || 0; n.set(c, k + 1); e.x0 = x0; e.stop = Math.max(x0, c.x + add - c.stand - k * .34); const off = c.t - c.e.g, need = GAP / 2 + .16; e.dz = Math.abs(off) < need ? (off < 0 ? -1 : 1) * (need - Math.abs(off)) * c.e.uz : 0; } }
    el.forEach((e, i) => { const z0 = laneZ(e.l); let x, y = .17, z, tx, ty = .17, tz, a = 1, tl = s.tail;
      if (e.way >= 0) { spot(e, run, p); x = p.x; z = p.z; spot(e, run - tl, p); tx = p.x; tz = p.z; if (tx > x) { tx = -6; tz = z; } }
      else { let u = run + e.off - LOOP / 2, slide = 0, up = 1, cap = 9; z = z0;
        if (held) { const free = e.x0 + run - S0, d = free - e.stop; let b = free; up = 1 - clamp((run - S0) / .4); cap = KERB * FH; if (d > 0) { const k = clamp(d / .5), rel = s.goRun !== null && e.rank < s.goShare ? Math.max(0, run - s.goRun) : 0; slide = k * (rel ? clamp(1 - rel) : 1); if (rel) { up = clamp(rel / .35); cap = 9; } b = e.stop - .12 * Math.sin(Math.PI * .5 * k) - .05 * Math.sin(Math.PI * k) + rel + (rel ? 0 : .02 * Math.sin(run * 9 + i * 2.4) * k); tl *= rel ? clamp(rel) : 1 - clamp(d / .7); } u = lerp(free, b, clamp(s.block)); z += (e.dz || 0) * slide * clamp(s.block); }
        x = mod(u + LOOP / 2) - LOOP / 2; tx = Math.max(-LOOP / 2, x - tl); tz = z;
        const hop = X => { let m = 0; for (const c of lanes[e.l]) { const H = Math.min(cap, hAt(c.x) * FH), w = .2 + .3 * H, D = (X - c.x) / w; if (D * D < 9) m = Math.max(m, (H + .02) * Math.exp(-D * D)); } return m; };
        y += up * hop(x); ty += up * hop(tx); }
      const L = liftAt(s.pop, x), fade = clamp((6 - Math.abs(x)) / .35), F = clamp(s.focus); a = fade * (e.way < 0 ? 1 - .55 * F : 1 + .35 * F); y += L;
      ball.setMatrixAt(i, M.compose(p.set(x, y, z), Q.identity(), sc.setScalar(Math.max(1e-4, fade * (e.way < 0 ? 1 - .1 * F : 1 + .18 * F))))); ball.setColorAt(i, c1.copy(cyan).multiplyScalar(e.way < 0 ? 1.1 : 1.1 + .5 * F)); aH.setXYZ(i, x, y, z); aT.setXYZ(i, tx, ty + L, tz); aA.setX(i, a); aB.setX(i, e.way < 0 ? 1 - .65 * F : 1); });
    ball.instanceMatrix.needsUpdate = ball.instanceColor.needsUpdate = aH.needsUpdate = aT.needsUpdate = aA.needsUpdate = aB.needsUpdate = true;
    const lv = Y0 - .4 + clamp(s.level) * YL; col.scale.y = lv; sheen.scale.y = Math.max(.01, lv - .08); T.visible = s.thermoOn > .002; T.scale.setScalar(Math.max(.001, s.thermoOn)); const mp = clamp(s.markPulse); mD.color.copy(dk).lerp(wh, mp); mW.color.copy(wh).multiplyScalar(.93).lerp(dk, mp); mark.scale.setScalar(1 + .22 * mp);
    hl[1].position.y = .4 + lv; hl.forEach(m => { m.material.opacity = clamp(s.hold); m.visible = s.hold > .002; });
  };
  g.set(); return g;
}

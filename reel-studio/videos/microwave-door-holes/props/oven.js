/** HERO microwave. 9.4 wide, 5.3 tall (0.2 feet), 6.4 deep. ORIGIN = centre of the footprint at the underside, +z out through the door.
 *  Call set() AFTER moving or turning the oven: the saw plane is taken from g.matrixWorld.
 *  g.cavity: add soup and wave here (oven-local units). g.holes: [x,y,z] of all 308 holes. g.plug: the plug (Object3D). */
const CX = -1.25, CY = 2.7, NX = 22, NY = 14, PITCH = .25, WIN = { x0: -4, x1: 1.5, y0: .95, y1: 4.45 }, Z = { inner: 2.75, screen: 2.92, outer: 3.12 }, SAW = -2.9;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
/** '<name' = before the chunk, 'name' = after it, 'head' = top of the shader */
const patch = (src, map) => { for (const k in map) { if (k === 'head') { src = map[k] + '\n' + src; continue; } const c = `#include <${k.replace('<', '')}>`; if (!src.includes(c)) throw new Error('oven: no chunk ' + k); src = src.replace(c, k[0] === '<' ? map[k] + '\n' + c : c + '\n' + map[k]); } return src; };
const BEND = `uniform float uBend;float bk(vec2 p){vec2 q=clamp((p-vec2(-.4,.9))/vec2(2.45,4.2),0.,1.);return uBend*q.x*q.x*q.y*q.y;}
  vec3 bendP(vec3 p){return p+vec3(-.20,-.30,.70)*bk(p.xy);}vec3 bendN(vec3 n,vec2 p){vec2 g=vec2(bk(p+vec2(.01,0.))-bk(p),bk(p+vec2(0.,.01))-bk(p))*70.;return normalize(n-vec3(g*n.z,0.));}`;
/** holes: cell id, distance to the hole centre, radius left after closing. Shared by the sheet and by the light in the holes */
const HOLES = `uniform float uSolid;const vec2 HO=vec2(-4.,.95),HC=vec2(${CX},${CY});
  vec2 cellC(vec2 p){return HO+(floor((p-HO)*4.)+.5)*.25;} float inGrid(vec2 p){vec2 s=step(HO,p)*step(p,HO+vec2(5.5,3.5));return s.x*s.y;}
  float holeR(vec2 c){float k=clamp(uSolid*1.6-.6*length(c-HC)/3.2,0.,1.);return .085*(1.-k*k*(3.-2.*k));}
  float inside(vec2 q,float r,vec2 dx,vec2 dy){float l=length(q);vec2 n=q/max(l,1e-4);float a=max(length(vec2(dot(n,dx),dot(n,dy))),1e-4);return r<.002?0.:1.-smoothstep(-.6*a,.6*a,l-r);}`;
const RINGF = `float ringI(vec2 p,vec3 h){float R=1.6*(1.-(1.-h.z)*(1.-h.z)),w=.10+.12*h.z,d=(length(p-h.xy)-R)/w;return (exp(-d*d)+.22*exp(d*.9)*step(d,0.))*smoothstep(0.,.05,h.z)*pow(1.-h.z,1.2);}`;

export default function ({ THREE, kit, P }) {
  const g = new THREE.Group(), { mat, mesh } = kit, V3 = (x, y, z) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c);
  const plane = new THREE.Plane(V3(1, 0, 0), 1e4), planes = [plane], localPlane = new THREE.Plane(V3(1, 0, 0), 0);
  const U = { uBend: { value: 0 }, uDim: { value: 1 }, uSolid: { value: 0 }, uSee: { value: 0 }, uEdge: { value: 0 }, uHit: { value: V3(CX, CY, 0) }, uGR: { value: V3(CX, CY, 0) }, uRip: { value: 0 }, uRays: { value: 0 }, uGlass: { value: 1 }, uLamp: { value: 1 }, uOpen: { value: 0 }, uPow: { value: 1 } };
  /** every surface: dims with the oven; clip = sawn off by the cut; door = follows the bent corner */
  const fin = (m, { clip = true, door = false, dim = true, v = {}, f = {}, key = '' } = {}) => {
    if (clip) { m.clippingPlanes = planes; m.clipShadows = true; }
    m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      if (door) s.vertexShader = patch(s.vertexShader, { begin_vertex: 'transformed=bendP(transformed);', ...(s.vertexShader.includes('<beginnormal_vertex>') && { beginnormal_vertex: 'objectNormal=bendN(objectNormal,position.xy);' }), head: BEND });
      s.vertexShader = patch(s.vertexShader, v); s.fragmentShader = patch(s.fragmentShader, f);
      if (dim) s.fragmentShader = patch(s.fragmentShader, { '<opaque_fragment': 'outgoingLight*=uDim;', head: 'uniform float uDim;' }); };
    m.customProgramCacheKey = () => `oven${+door}${+dim}${key}`; return m;
  };
  const body = new THREE.Group(), pivot = new THREE.Group(), door = new THREE.Group(), cavity = new THREE.Group(); pivot.position.set(-4.7, 0, 2.65); door.position.set(4.7, 0, -2.65); pivot.add(door); g.add(body, pivot, cavity);
  const box = (x0, x1, y0, y1, z0, z1, r = .05, seg = 2) => { const o = kit.rbox(x1 - x0, y1 - y0, z1 - z0, r, seg); o.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); return o; };
  const depthM = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); depthM.onBeforeCompile = s => { s.uniforms.uBend = U.uBend; s.vertexShader = patch(s.vertexShader, { begin_vertex: 'transformed=bendP(transformed);', head: BEND }); }; depthM.customProgramCacheKey = () => 'ovendepth';
  const put = (grp, geo, m, o = {}) => { const e = mesh(geo, m, o); if (o.order != null) e.renderOrder = o.order; if (o.bendShadow) e.customDepthMaterial = depthM; grp.add(e); return e; };
  const GHOST = { cast: false, receive: false };
  // ---------- body
  const MINT = '#A9CDBB', CREAM = '#F3EBDD', mint = fin(mat.soft(MINT)), dark = fin(mat.plastic('#24292d', { roughness: .36 })), rubber = fin(mat.matte('#17191b'));
  const rr = (S, x0, x1, y0, y1, r) => { const s = new S(); s.moveTo(x0 + r, y0); s.lineTo(x1 - r, y0); s.absarc(x1 - r, y0 + r, r, -Math.PI / 2, 0); s.lineTo(x1, y1 - r); s.absarc(x1 - r, y1 - r, r, 0, Math.PI / 2); s.lineTo(x0 + r, y1); s.absarc(x0 + r, y1 - r, r, Math.PI / 2, Math.PI); s.lineTo(x0, y0 + r); s.absarc(x0 + r, y0 + r, r, Math.PI, Math.PI * 1.5); return s; };
  const shellS = rr(THREE.Shape, -4.7, 4.7, .2, 5.3, .35); shellS.holes.push(rr(THREE.Path, -4.35, 1.85, .75, 4.9, .18));
  const shell = new THREE.ExtrudeGeometry(shellS, { depth: 5.56, bevelEnabled: true, bevelThickness: .12, bevelSize: .12, bevelOffset: -.12, bevelSegments: 4, curveSegments: 10 }); shell.translate(0, 0, -3.08); put(body, shell, mint);
  put(body, box(-4.45, 4.45, .45, 5.05, -3.19, -2.95), mint);
  for (const x of [-3.9, 3.9]) for (const z of [-2.5, 2.3]) { const f = new THREE.CylinderGeometry(.26, .21, .22, 20); f.translate(x, .11, z); put(body, f, rubber); }
  for (let i = 0; i < 9; i++) put(body, box(-4.715, -4.69, 3.1, 4.4, -2.5 + i * .24, -2.4 + i * .24, .01, 1), rubber, { cast: false }); // vents, left side
  // ---------- cavity: enamel box seen from inside, soft corners, warm lamp glow on the walls
  const liner = fin(mat.soft('#d9dcda', { side: THREE.BackSide, clearcoat: 0, roughness: .5 }), { dim: false, key: 'liner', v: { head: 'varying vec3 vL;', begin_vertex: 'vL=position;' },
    f: { head: 'varying vec3 vL;uniform float uLamp,uOpen,uSee;', '<opaque_fragment': `{vec3 a=min(vL-vec3(-4.35,.75,-2.9),vec3(1.85,4.9,2.9)-vL);vec3 e=1.-exp(-max(a,0.)*3.2);float ao=mix(.48,1.,e.x*e.y*e.z+(1.-e.x)*e.y*e.z*.45+(1.-e.y)*e.x*e.z*.45+(1.-e.z)*e.x*e.y*.45);
      float d=length(vL-vec3(-1.25,4.75,-1.));float k=uLamp*(1.+.5*uSee);vec3 warm=vec3(1.,.73,.40)*k*mix(4.2,1.8,uOpen)*(.22+1.7/(1.5+d*d));float fl=1.-smoothstep(.0,.25,vL.y-.76),bw=length(vL.xz-vec2(-1.25,-.7));ao*=1.-.45*fl*(1.-smoothstep(.5,1.9,bw));outgoingLight=((reflectedLight.indirectDiffuse+reflectedLight.indirectSpecular)*mix(.30,.55,uOpen)+diffuseColor.rgb*warm)*ao;}` } });
  put(body, box(-4.34, 1.84, .76, 4.89, -2.89, 2.9, .18, 4), liner, GHOST);
  put(body, box(-1.95, -.55, 4.84, 4.9, -1.5, -.5, .02, 1), fin(mat.glow('#fff'), { f: { head: 'uniform float uLamp;', color_fragment: 'diffuseColor.rgb*=mix(vec3(.10),vec3(1.6,1.25,.8),min(uLamp,1.6));' }, key: 'bulb' }), GHOST);
  const mica = fin(mat.matte('#c9c4b6'), { key: 'mica', dim: false, f: { head: 'uniform float uLamp;', '<opaque_fragment': 'outgoingLight=outgoingLight*.35+diffuseColor.rgb*vec3(1.,.8,.52)*uLamp*.28;' } }); put(body, box(1.80, 1.84, 3.15, 4.35, -2.2, -.6, .01, 1), mica, GHOST);
  const light = new THREE.PointLight('#ffd6a0', 13, 4.7, 2); light.position.set(-2, 3.3, 1.7); g.add(light);
  // ---------- control panel
  put(body, box(2.11, 4.69, .3, 5.1, 2.6, 3.2, .16, 3), mint);
  put(body, box(2.42, 4.38, 4.12, 4.72, 3.17, 3.22, .09, 2), fin(mat.plastic('#07090a', { roughness: .12 })), { cast: false });
  const amberT = kit.tex(256, 64, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.36, 'rgba(255,255,255,.22)'); q.addColorStop(.42, '#fff'); q.addColorStop(.58, '#fff'); q.addColorStop(.64, 'rgba(255,255,255,.22)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(20, 0, w - 40, h); });
  const amber = mat.glow('#ffab2e', 1.5, { map: amberT, transparent: true, depthWrite: false }), bar = new THREE.PlaneGeometry(1.75, .44); bar.translate(3.4, 4.42, 3.225); put(body, bar, fin(amber), { ...GHOST, order: 2 });
  const btn = fin(mat.soft('#f1f1ea')), btnA = fin(mat.soft('#ff8f5e'));
  for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) put(body, box(2.5 + i * .95, 3.35 + i * .95, 3.38 - j * .5, 3.72 - j * .5, 3.16, 3.27, .13, 2), j === 2 && i ? btnA : btn);
  const dial = new THREE.CylinderGeometry(.5, .55, .26, 40); dial.rotateX(Math.PI / 2); dial.translate(3.4, 1.55, 3.32); put(body, dial, fin(mat.brushed('#c9cfd2')));
  const dialC = new THREE.CylinderGeometry(.43, .45, .05, 40); dialC.rotateX(Math.PI / 2); dialC.translate(3.4, 1.55, 3.465); put(body, dialC, fin(mat.soft('#dfe7e2')));
  const tick = new THREE.BoxGeometry(.06, .26, .03); tick.translate(0, .25, 0); tick.rotateZ(-.7); tick.translate(3.4, 1.55, 3.49); put(body, tick, fin(mat.matte('#24292d')), { cast: false });
  const brand = kit.label('MUMBLO', { size: 30, weight: 850, color: '#24343a' }); brand.position.set(3.4, .68, 3.206); brand.renderOrder = 2; fin(brand.material); body.add(brand);
  // ---------- door frame: one ring, finely divided so that the corner can bow
  const loop = ({ x0, x1, y0, y1, r }) => { const p = [], A = (cx, cy, a) => { for (let i = 0; i <= 6; i++) { const t = a + i / 6 * Math.PI / 2; p.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); } }, L = (a, b) => { for (let i = 1; i < 20; i++) p.push([lerp(a[0], b[0], i / 20), lerp(a[1], b[1], i / 20)]); };
    const c = [[x1 - r, y0 + r, -Math.PI / 2], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, Math.PI / 2], [x0 + r, y0 + r, Math.PI]], at = (i, e) => [c[i][0] + Math.cos(c[i][2] + e) * r, c[i][1] + Math.sin(c[i][2] + e) * r]; for (let i = 0; i < 4; i++) { A(...c[i]); L(at(i, Math.PI / 2), at((i + 1) % 4, 0)); } return p; };
  const ringGeo = (o, i, prof) => { const a = loop(o), b = loop(i), n = a.length, m = prof.length, pos = [], idx = []; for (const [s, z] of prof) for (let j = 0; j < n; j++) pos.push(lerp(a[j][0], b[j][0], s), lerp(a[j][1], b[j][1], s), z);
    for (let k = 0; k < m; k++) for (let j = 0; j < n; j++) { const q = (j + 1) % n, k2 = (k + 1) % m, A = k * n + j, B = k * n + q, Cc = k2 * n + j, D = k2 * n + q; idx.push(A, B, D, A, D, Cc); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); G.setIndex(idx); G.computeVertexNormals(); return G; };
  const DO = { x0: -4.7, x1: 2.05, y0: .3, y1: 5.1, r: .24 }, DI = { ...WIN, r: .12 }, frameM = fin(mat.plastic('#1f2428', { roughness: .34 }), { door: true });
  put(door, ringGeo(DO, DI, [[0, 2.66], [0, 3.08], [.01, 3.14], [.04, 3.18], [.09, 3.2], [.5, 3.2], [.9, 3.2], [.97, 3.185], [1, 3.15], [1, 2.66]]), frameM, { bendShadow: true });
  const trim = { x0: -4.07, x1: 1.57, y0: .88, y1: 4.52, r: .17 }; put(door, ringGeo(trim, { ...trim, x0: -4.03, x1: 1.53, y0: .92, y1: 4.48, r: .14 }, [[0, 3.195], [0, 3.212], [1, 3.212], [1, 3.195]]), fin(mat.metal('#aeb7bb'), { door: true }), { cast: false });
  const steelD = fin(mat.brushed('#d3d8da', { roughness: .3 }), { door: true }), bar2 = new THREE.CapsuleGeometry(.1, 3.1, 8, 18, 24); bar2.translate(1.78, 2.7, 3.45); put(door, bar2, steelD, { bendShadow: true });
  for (const y of [1.35, 4.05]) { const c = new THREE.CylinderGeometry(.075, .095, .3, 16); c.rotateX(Math.PI / 2); c.translate(1.78, y, 3.32); put(door, c, steelD, { bendShadow: true }); }
  // ---------- metal screen: holes cut in the shader, with real wall thickness, so they stay round and calm at any size
  const sheetGeo = z => { const o = new THREE.PlaneGeometry(5.6, 3.6, 28, 18); o.translate(CX, CY, z); return o; }, VS = { head: 'varying vec2 vS;varying vec3 vRay;', begin_vertex: 'vS=position.xy;vRay=position-(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;' };
  const sheetM = fin(new THREE.MeshStandardMaterial({ color: '#4b535c', roughness: .5, metalness: .75, side: THREE.DoubleSide, transparent: true }), { door: true, key: 'sheet', v: VS, f: { head: `varying vec2 vS;varying vec3 vRay;uniform float uSee,uEdge,uRip;uniform vec3 uHit;${HOLES}${RINGF}`,
    color_fragment: `vec2 cc=cellC(vS),q=vS-cc,dx=dFdx(vS),dy=dFdy(vS);float gr=inGrid(vS),r=holeR(cc),h1=inside(q,r,dx,dy)*gr,h2=inside(q+vRay.xy/max(abs(vRay.z),.05)*.03,r,dx,dy);
      float far=smoothstep(.34,.55,max(length(dx),length(dy))*4.),hole=mix(h1*h2,.363*gr*r*r/.007225,far),wall=h1*(1.-h2)*(1.-far);float l=length(q),band=(1.-smoothstep(.0,.030,abs(l-r-.012)))*(1.-h1)*step(.004,r)*(1.-far);
      diffuseColor.rgb*=1.+.9*band*dot(q/max(l,1e-3),vec2(.7,-.7));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.68,.74),wall*.8);
      float gh=(1.-smoothstep(.004,.012,abs(l-.083)))*gr*uSolid*(1.-far);diffuseColor.rgb*=mix(1.,1.45,uSolid);diffuseColor.rgb*=1.-.3*gh;diffuseColor.rgb*=mix(1.,.35,uSee);diffuseColor.a=(1.-hole)*mix(1.,.35,uSee);if(diffuseColor.a<.03)discard;`,
    emissivemap_fragment: `{float d=length(vS-HC),e=min(min(vS.x+4.05,1.55-vS.x),min(vS.y-.9,4.5-vS.y));float up=1.-smoothstep(-.1,.1,vS.y-mix(.8,4.7,uEdge));
      totalEmissiveRadiance+=vec3(.42,.72,1.5)*ringI(vS,uHit)*2.2+vec3(.55,.8,1.15)*up*smoothstep(0.,.3,uEdge)*(.10+.9*exp(-max(e-.05,0.)*14.));float rp=(d-mix(-.7,4.1,uRip))/.42;totalEmissiveRadiance+=vec3(1.,.6,.15)*exp(-rp*rp)*.22*(1.-hole)*step(.0005,uRip)*step(uRip,.9995);}` } });
  const sheet = put(door, sheetGeo(Z.screen), sheetM, { ...GHOST, receive: true, order: 10 });
  const add = (o = {}) => ({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...o });
  const fxM = fin(new THREE.MeshBasicMaterial({ color: '#fff', side: THREE.DoubleSide, ...add() }), { door: true, key: 'fx', v: VS, f: { head: `varying vec2 vS;uniform float uRip,uRays;uniform vec3 uHit;${HOLES}${RINGF}`,
    color_fragment: `vec2 cc=cellC(vS),q=vS-cc,dx=dFdx(vS),dy=dFdy(vS);float r=holeR(cc),in1=inside(q,r,dx,dy)*inGrid(vS),d=length(cc-HC),rp=(d-mix(-.7,4.1,uRip))/.42;float w=exp(-rp*rp)*step(.0005,uRip)*step(uRip,.9995);
      diffuseColor.rgb=vec3(1.5,.92,.26)*in1*(w*1.5+1.5*smoothstep(0.,.3,uRays)+.9*smoothstep(0.,.05,uRays))+vec3(.3,.55,1.2)*ringI(vS,uHit)*.55;diffuseColor.a=1.;if(dot(diffuseColor.rgb,vec3(1.))<.004)discard;` } });
  fxM.blending = THREE.CustomBlending; fxM.blendSrc = THREE.OneFactor; fxM.blendDst = THREE.OneFactor; fxM.blendSrcAlpha = THREE.ZeroFactor; fxM.blendDstAlpha = THREE.OneFactor;
  const fx = put(door, sheetGeo(Z.screen + .02), fxM, { ...GHOST, order: 11 });
  // ---------- glass: thin sheen, two diagonal streaks, bright outline
  const paneGeo = (w, h) => { const o = new THREE.PlaneGeometry(w, h, 24, 14); o.translate(CX, CY, 0); return o; };
  const glassM = inner => fin(new THREE.MeshBasicMaterial({ color: '#cfe6f2', transparent: true, depthWrite: false, side: THREE.DoubleSide }), { door: !inner, key: 'glass' + +inner, v: VS, f: { head: `varying vec2 vS;varying vec3 vRay;uniform float uGlass;uniform vec3 uGR;${RINGF}`,
    color_fragment: `vec2 e2=min(vS-vec2(-4.,.95),vec2(1.5,4.45)-vS);float e=min(e2.x,e2.y),s=vS.x+vS.y*.62,fr=pow(max(1.-abs(normalize(vRay).z),0.),2.5);float st=smoothstep(-.5,.1,s)*(1.-smoothstep(.1,1.05,s))*.8+smoothstep(1.35,1.5,s)*(1.-smoothstep(1.5,1.8,s))*.6;
      float a=(${inner ? '.05' : '.015'}+${inner ? '.10' : '.085'}*st*smoothstep(-.2,1.,(vS.y-.95)/3.5)+${inner ? '.24' : '.10'}*fr)*uGlass+${inner ? '.75' : '.35'}*(1.-smoothstep(.015,.05,e));${inner ? 'float rg=ringI(vS,uGR);diffuseColor.rgb+=vec3(.3,.5,.7)*rg;a+=rg*.9;' : ''}diffuseColor.a=min(a,1.);` } });
  const innerG = new THREE.Group(), pane = put(innerG, paneGeo(5.5, 3.5), glassM(true), { ...GHOST, order: 4 }); g.add(innerG);
  const outG = paneGeo(5.5, 3.5); outG.translate(0, 0, Z.outer); put(door, outG, glassM(false), { ...GHOST, order: 12 });
  // ---------- sawn faces, in the plane x = saw. Shapes are drawn in (z, y)
  const caps = new THREE.Group(); caps.rotation.y = -Math.PI / 2; g.add(caps); const flat = (c, k = .12) => fin(mat.matte(c, { emissive: c, emissiveIntensity: k }), { clip: false });
  const cShape = (i) => { const s = new THREE.Shape(), z0 = -3.2 + i, y0 = .2 + i, y1 = 5.3 - i, zf = 2.6 - i, r = .28 - i, a0 = .75 - i, a1 = 4.9 + i, b = -2.9 - i, q = .16; s.moveTo(z0 + r, y0); s.lineTo(zf, y0); s.lineTo(zf, a0); s.lineTo(b + q, a0); s.quadraticCurveTo(b, a0, b, a0 + q); s.lineTo(b, a1 - q); s.quadraticCurveTo(b, a1, b + q, a1); s.lineTo(zf, a1); s.lineTo(zf, y1); s.lineTo(z0 + r, y1); s.quadraticCurveTo(z0, y1, z0, y1 - r); s.lineTo(z0, y0 + r); s.quadraticCurveTo(z0, y0, z0 + r, y0); return s; };
  const face = (s, m, d, order = 0) => { const o = put(caps, new THREE.ShapeGeometry(s, 8), m, GHOST); o.position.z = d; o.renderOrder = order; return o; };
  const mintF = flat(MINT), cream = flat(CREAM, .2), darkF = flat('#1f2428'), creamD = flat('#d8d2c8', .15);
  face(cShape(0), mintF, 0); face(cShape(.045), cream, .006);
  for (const [a, b] of [[.3, .95], [4.45, 5.1]]) { face(rr(THREE.Shape, 2.66, 3.2, a, b, .07), darkF, 0); face(rr(THREE.Shape, 2.705, 3.155, a + .045, b - .045, .04), creamD, .006); }
  const strip = (z, w, y0, y1, m, d, par = caps) => { const o = put(par, new THREE.PlaneGeometry(w, y1 - y0), m, GHOST); o.position.set(z, (y0 + y1) / 2, d); return o; };
  const blue = fin(mat.glow('#a9d8ef', .95, { transparent: true }), { clip: false, key: 'cutglass', v: { head: 'varying float vY;', begin_vertex: 'vY=position.y+2.7;' }, f: { head: 'varying float vY;uniform vec3 uGR;', color_fragment: 'float gR=1.6*(1.-(1.-uGR.z)*(1.-uGR.z)),gd=(abs(vY-uGR.y)-gR)/.16;diffuseColor.rgb*=1.+1.6*exp(-gd*gd)*step(.001,uGR.z)*(1.-uGR.z);' } });
  const lines = new THREE.Group(); caps.add(lines); strip(Z.outer, .07, .87, 4.53, blue, .012, lines); const cutPane = strip(Z.inner, .08, .87, 4.53, blue, .012, lines);
  // screen edge: bright metal between the holes, the back wall of each hole a little darker, so the line never breaks
  const edgeF = { head: `varying vec2 vE;uniform float uEdge;uniform vec3 uHit;${HOLES}`, v: { head: 'varying vec2 vE;', begin_vertex: 'vE=vec2(position.x,position.y+2.7);' } };
  const GLOW = `float up=1.-smoothstep(-.06,.06,vE.y-mix(.8,4.65,uEdge)),hR=1.6*(1.-(1.-uHit.z)*(1.-uHit.z)),hd=(abs(vE.y-uHit.y)-hR)/.2,tip=exp(-pow((vE.y-mix(.8,4.65,uEdge))/.22,2.))*(1.-smoothstep(.9,1.,uEdge));float gl=up*smoothstep(0.,.2,uEdge)+tip*step(.001,uEdge)+1.3*exp(-hd*hd)*smoothstep(0.,.05,uHit.z)*(1.-uHit.z);`;
  strip(Z.screen, .055, .87, 4.53, fin(mat.glow('#fff', 1, { transparent: true }), { clip: false, key: 'cutsteel', v: edgeF.v, f: { head: edgeF.head, color_fragment: `float yy=abs(vE.y-cellC(vec2(-2.9,vE.y)).y),r=holeR(vec2(-2.875,vE.y)),m=smoothstep(r-.012,r+.012,yy);${GLOW}diffuseColor.rgb=mix(vec3(.46,.51,.57),vec3(.95,.99,1.04),m)+vec3(.55,.85,1.3)*gl*1.1;` } }), .014, lines);
  const halo = strip(Z.screen, .7, .6, 4.8, fin(new THREE.MeshBasicMaterial(add()), { clip: false, key: 'halo', v: edgeF.v, f: { head: edgeF.head, color_fragment: `${GLOW}float x=vE.x/.35;diffuseColor.rgb=vec3(.35,.62,1.2)*gl;diffuseColor.a=.75*exp(-x*x*5.)*(1.-x*x)*smoothstep(.6,.95,vE.y)*(1.-smoothstep(4.45,4.8,vE.y));` } }), .03, lines); halo.renderOrder = 13;
  const guideM = fin(mat.glow('#cfe6f2', .9, { transparent: true, opacity: .55, depthWrite: false }), { clip: false }), guides = [1.02, 4.38].map(y => { const o = put(caps, new THREE.PlaneGeometry(1, .022), guideM, GHOST); o.position.y = y; o.position.z = .01; return o; });
  // dark veils across the openings: they dim whatever stands in the cavity, soup and wave too
  const veilM = () => fin(new THREE.MeshBasicMaterial({ color: '#05070a', transparent: true, opacity: 0, depthWrite: false }), { clip: false, dim: false, key: 'veil' });
  const veilS = put(caps, new THREE.PlaneGeometry(5.58, 4.15), veilM(), { ...GHOST, order: 9 }); veilS.position.set(-.11, 2.825, .002);
  const vf = new THREE.PlaneGeometry(6.2, 4.15); vf.translate(-1.25, 2.825, 2.61); const veilF = put(body, vf, Object.assign(veilM(), { clippingPlanes: planes }), { ...GHOST, order: 9 });
  // ---------- light: one cone per hole, direction from a point behind the window
  const holes = []; for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) holes.push([CX + (i - (NX - 1) / 2) * PITCH, CY + (j - (NY - 1) / 2) * PITCH, Z.screen]);
  const cone = new THREE.CylinderGeometry(1, .55, 1, 8, 6, true); cone.translate(0, .5, 0);
  const rayM = new THREE.ShaderMaterial({ uniforms: { uRays: U.uRays, uDim: U.uDim, col: { value: C(P.accent) } }, side: THREE.DoubleSide, ...add({ blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }),
    vertexShader: `uniform float uRays;attribute float aS;varying float vT,vF;void main(){vT=position.y;float L=3.5*uRays*(.72+.28*aS),w=.085;mat4 m=modelViewMatrix*instanceMatrix;vec4 p=m*vec4(position.x*w,position.y*L,position.z*w,1.);vec3 n=normalize(mat3(m)*vec3(normal.x,0.,normal.z));vF=abs(dot(n,normalize(-p.xyz)));gl_Position=projectionMatrix*p;}`,
    fragmentShader: `uniform float uRays,uDim;uniform vec3 col;varying float vT,vF;void main(){float a=pow(max(1.-vT,0.),1.7)*smoothstep(0.,.9,vF)*(.25+.55*uRays)*smoothstep(0.,.03,uRays);gl_FragColor=vec4(mix(col,vec3(1.,.93,.75),.35*(1.-vT))*a*uDim,1.);}` });
  const rays = new THREE.InstancedMesh(cone, rayM, holes.length), M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V3(0, 1, 0), ONE = V3(1, 1, 1), aS = new Float32Array(holes.length);
  holes.forEach((h, i) => { aS[i] = (i * .618034 * 7) % 1; rays.setMatrixAt(i, M4.compose(V3(...h), Q.setFromUnitVectors(UP, V3(h[0] - CX, h[1] - CY, h[2] + 6).normalize()), ONE)); }); cone.setAttribute('aS', new THREE.InstancedBufferAttribute(aS, 1)); rays.frustumCulled = false; rays.renderOrder = 14; g.add(rays);
  const soft = kit.tex(128, 128, (c, w, h) => { const q = c.createRadialGradient(64, 64, 0, 64, 64, 64); for (let i = 0; i <= 12; i++) { const r = i / 12; q.addColorStop(r, `rgba(255,255,255,${(Math.exp(-r * r * 4) * (1 - r * r)).toFixed(4)})`); } c.fillStyle = q; c.fillRect(0, 0, w, h); });
  const hazeM = fin(new THREE.MeshBasicMaterial({ color: '#7fb0f5', map: soft, transparent: true, depthWrite: false }), { clip: false }), haze = put(g, new THREE.PlaneGeometry(1.8, 1.8), hazeM, { ...GHOST, order: 15 }); haze.position.set(CX, CY, 3.25);
  // ---------- cord and plug, only in the front pose
  const cord = new THREE.Group(), SEG = 56, SIDE = 8, cordG = new THREE.BufferGeometry(), cp = new Float32Array((SEG + 1) * SIDE * 3), cn = new Float32Array(cp.length), ci = []; for (let i = 0; i < SEG; i++) for (let j = 0; j < SIDE; j++) { const a = i * SIDE + j, b = i * SIDE + (j + 1) % SIDE; ci.push(a, b, b + SIDE, a, b + SIDE, a + SIDE); }
  cordG.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cordG.setAttribute('normal', new THREE.BufferAttribute(cn, 3)); cordG.setIndex(ci); const cm = put(cord, cordG, fin(mat.soft('#33393d'), { clip: false })); cm.frustumCulled = false; g.add(cord);
  const plug = new THREE.Group(), pm = fin(mat.soft('#e9ece8'), { clip: false }), prong = fin(mat.metal('#d8c08a'), { clip: false }); cord.add(plug); put(plug, box(-.19, .19, .02, .36, -.17, .17, .08, 3), pm); put(plug, box(-.11, .11, .34, .5, -.1, .1, .05, 2), pm); for (const x of [-.09, .09]) { const c = new THREE.CylinderGeometry(.028, .028, .22, 10); c.translate(x, -.09, 0); put(plug, c, prong); }
  let lastPlug = -1; const drawCord = k => { if (k === lastPlug) return; lastPlug = k; const out = 1 - k, lift = sm(0, .45, out), away = sm(.3, 1, out); plug.position.set(4.55 - .05 * away, .3 + .42 * lift + .1 * away, 4.8 + .6 * away); plug.rotation.set(-.3 * away, 0, -.85 * away); plug.updateMatrix();
    const top = V3(0, .48, 0).applyMatrix4(plug.matrix), dir = V3(0, 1, 0).applyEuler(plug.rotation), c = new THREE.CatmullRomCurve3([V3(4.3, .8, -3.15), V3(4.75, .45, -3.5), V3(5.02, .07, -2.6), V3(5.06, .07, -.4), V3(4.98, .07, 1.8), V3(5.02, .1 + .1 * k, 3.6), top.clone().addScaledVector(dir, .22).add(V3(.12, 0, -.12 - .3 * away)), top], false, 'centripetal'), F = c.computeFrenetFrames(SEG, false), p = V3(0, 0, 0);
    for (let i = 0; i <= SEG; i++) { c.getPointAt(i / SEG, p); for (let j = 0; j < SIDE; j++) { const a = j / SIDE * 6.28319, o = (i * SIDE + j) * 3, s = Math.sin(a), q = Math.cos(a), N = F.normals[i], B = F.binormals[i]; for (let d = 0; d < 3; d++) { const e = 'xyz'[d], n = N[e] * q + B[e] * s; cn[o + d] = n; cp[o + d] = p[e] + n * .06; } } } cordG.attributes.position.needsUpdate = cordG.attributes.normal.needsUpdate = true; };

  g.cavity = cavity; g.holes = holes; g.plug = plug;
  g.set = ({ cut = 0, explode = 0, glass = 1, glassRing = null, edge = 0, hit = null, solid = 0, ripple = 0, rays: ry = 0, see = 0, haze: hz = 0, lamp = 1, power = 1, bend = 0, swing = 0, plug: pl = 1, dim = 0 } = {}) => {
    const D = 1 - .8 * cl(dim), x = lerp(-4.75, SAW, cl(cut)), on = cut > .002;
    U.uBend.value = bend; U.uDim.value = D; U.uSolid.value = cl(solid); U.uSee.value = cl(see); U.uEdge.value = cl(edge); U.uRip.value = cl(ripple); U.uRays.value = Math.max(0, ry); U.uGlass.value = glass; U.uLamp.value = lamp; U.uOpen.value = sm(0, 1, cut);
    const ringTo = (u, h) => (h && h.k > 0 && h.k < 1 ? u.value.set(h.x ?? CX, h.y ?? CY, h.k) : u.value.set(CX, CY, 0)); ringTo(U.uHit, hit); ringTo(U.uGR, glassRing);
    g.updateWorldMatrix(true, false); localPlane.constant = on ? -x : 1e4; plane.copy(localPlane).applyMatrix4(g.matrixWorld);
    caps.visible = on; caps.position.x = x - .004; lines.visible = x > -4; blue.opacity = sm(-4, -3.6, x);
    pivot.rotation.y = -swing * Math.PI / 180; const zi = Z.inner - 1.5 * explode, seated = explode <= 0; if (seated && innerG.parent !== door) door.add(innerG); else if (!seated && innerG.parent !== g) g.add(innerG);
    innerG.position.z = zi; cutPane.position.x = zi; guides.forEach(o => { o.visible = explode > .01; o.scale.x = Math.max(1.5 * explode, 1e-3); o.position.x = (zi + Z.inner) / 2; });
    sheetM.depthWrite = see < .01; fx.visible = ry > 0 || (ripple > 0 && ripple < 1) || U.uHit.value.z > 0; rays.visible = ry > .001; halo.visible = edge > 0 || U.uHit.value.z > 0;
    hazeM.opacity = .30 * cl(hz); haze.visible = hz > .001; amber.opacity = cl(power);
    light.intensity = 13 * lamp * (1 + .8 * cl(see)) * D; veilS.material.opacity = 1 - D; veilF.material.opacity = 1 - D * (1 - .62 * (1 - cl(lamp)) * (1 - cl(cut))); veilS.visible = on && dim > .001; veilF.visible = veilF.material.opacity > .001;
    cord.visible = Math.abs(g.rotation.y) < 1e-4 && Math.abs(g.position.x) < 1e-4; if (cord.visible) drawCord(cl(pl));
  };
  g.set(); return g;
}

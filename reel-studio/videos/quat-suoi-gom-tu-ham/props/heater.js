/** HERO ceramic fan heater, no brand. 4.4 wide, 4.9 high, 3.4 deep. 1 unit = 6.1 cm. ORIGIN = centre of the base on the floor, warm air leaves along local +z, controls sit on -x.
 *  set({glass, on, heat, spin, air, airRun, feed, feedRun, ring, ringRot, press, outline, pulse, dim, squash, fanLit})  pure; a control that is left out keeps its value.
 *  g.btn, g.slab, g.fan: Object3D anchors. */
const DEF = { glass: 0, on: 1, heat: 0, spin: 0, air: 0, airRun: 0, feed: 0, feedRun: 0, ring: 0, ringRot: 0, press: 0, outline: 0, pulse: 0, dim: 0, squash: 0, fanLit: 0 };
const CY = 2.9, TAU = Math.PI * 2, SEAM = .9;

export default function ({ THREE, kit, clamp, rng }) {
  const g = new THREE.Group(), body = new THREE.Group(), { mat, mesh, rbox, tex } = kit, rnd = rng(11), V = (x, y, z) => new THREE.Vector3(x, y, z), f = v => ({ value: v }); g.add(body);
  const U = { uDim: f(1), uHeat: f(0), uCut: f(9), uFan: f(0) };
  /** every lit surface goes through here: night (uDim) plus optional extra code. Keys: vertex/fragment chunk -> code after it */
  const skin = (m, key = '', frag = {}) => { m.onBeforeCompile = s => { Object.assign(s.uniforms, U);
      s.vertexShader = 'varying vec3 vP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
      let F = 'uniform float uDim,uHeat,uCut,uFan;varying vec3 vP;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=uDim;\n#include <opaque_fragment>');
      for (const k in frag) F = F.replace(`#include <${k}>`, c => c + '\n' + frag[k]); s.fragmentShader = F; }; m.customProgramCacheKey = () => 'heater-' + key; return m; };
  const AMB = 'vec3(.78,.32,.075)';

  // ---------- case: rounded rectangle lofted along z, soft back edge, tighter front edge, opening for the grille
  const HW = 2.2, Y0 = .14, Y1 = 4.9, HH = (Y1 - Y0) / 2, YC = (Y0 + Y1) / 2, R = .9, prof = [];
  for (let i = 0; i <= 10; i++) { const a = (1 - i / 10) * Math.PI / 2; prof.push([-1.7 + .7 * (1 - Math.sin(a)), .7 * (1 - Math.cos(a)), -Math.sin(a), Math.cos(a)]); }
  for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI / 2; prof.push([1.7 - .3 * (1 - Math.sin(a)), .3 * (1 - Math.cos(a)), Math.sin(a), Math.cos(a)]); }
  const rr = (hw, hh, r, yc) => { const s = new THREE.Shape(), x = hw - r, y = hh - r; s.absarc(x, yc + y, r, 0, Math.PI / 2); s.absarc(-x, yc + y, r, Math.PI / 2, Math.PI); s.absarc(-x, yc - y, r, Math.PI, 1.5 * Math.PI); s.absarc(x, yc - y, r, 1.5 * Math.PI, TAU); s.closePath(); return s; };
  const N = 4 * 13, pos = [], nor = [], idx = [];
  prof.forEach(([z, ins, nz, nr]) => { for (let c = 0; c < 4; c++) for (let i = 0; i <= 12; i++) { const a = (c + i / 12) * Math.PI / 2, sx = c === 0 || c === 3 ? 1 : -1, sy = c < 2 ? 1 : -1, r = R - ins; pos.push(sx * (HW - R) + Math.cos(a) * r, YC + sy * (HH - R) + Math.sin(a) * r, z); nor.push(Math.cos(a) * nr, Math.sin(a) * nr, nz); } });
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + (i + 1) % N; idx.push(a, b, b + N, a, b + N, a + N); }
  const loft = new THREE.BufferGeometry(); loft.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); loft.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); loft.setIndex(idx);
  const fs = rr(HW - .3, HH - .3, R - .3, YC); fs.holes.push(rr(1.75, 1.65, .55, CY)); const front = new THREE.ShapeGeometry(fs, 14); front.translate(0, 0, 1.7);
  const back = new THREE.ShapeGeometry(rr(HW - .7, HH - .7, R - .7, YC), 14); back.rotateY(Math.PI); back.translate(0, 0, -1.7);
  const ductS = rr(1.75, 1.65, .55, CY).getPoints(14), dp = [], di = []; ductS.forEach(p => dp.push(p.x, p.y, 1.7, p.x, p.y, -.1)); for (let i = 0; i < ductS.length - 1; i++) { const a = i * 2; di.push(a, a + 1, a + 3, a, a + 3, a + 2); } const duct = new THREE.BufferGeometry(); duct.setAttribute('position', new THREE.Float32BufferAttribute(dp, 3)); duct.setIndex(di); duct.computeVertexNormals();
  const CUT = 'if(vP.z>uCut)discard;', LINE = 'totalEmissiveRadiance+=vec3(.75,.93,1.)*smoothstep(.16,.0,uCut-vP.z)*1.1;';
  const shell = skin(mat.soft('#E9EEF2', { side: THREE.DoubleSide, roughness: .5, envMapIntensity: .8 }), 'case', { clipping_planes_fragment: CUT,
    color_fragment: `float sd=vP.y-${SEAM};diffuseColor.rgb=mix(vec3(.045,.102,.188),diffuseColor.rgb,smoothstep(-.012,.012,sd));diffuseColor.rgb*=mix(.16,1.,smoothstep(.018,.034,abs(sd)));
      vec2 q=vec2(vP.x-1.52,vP.y-1.12);float sc=0.;for(int i=0;i<4;i++){float k=float(i);vec2 p=q-vec2(k*.055-.06,k*.05-.08);p=mat2(.82,-.57,.57,.82)*p;sc=max(sc,(1.-smoothstep(.006,.014,abs(p.y+.02*sin(p.x*9.+k))))*(1.-smoothstep(.07+.03*sin(k*2.3),.15,abs(p.x))));}diffuseColor.rgb*=1.-.55*sc*step(1.3,vP.z);
      if(!gl_FrontFacing)diffuseColor.rgb=vec3(.012,.018,.026);`, emissivemap_fragment: LINE });
  const inner = skin(mat.matte('#141a21', { side: THREE.DoubleSide }), 'duct', { clipping_planes_fragment: CUT, emissivemap_fragment: `totalEmissiveRadiance+=${AMB}*uHeat*.75*smoothstep(1.75,.5,vP.z);` + LINE });
  const solid = new THREE.Group(); body.add(solid); for (const q of [loft, front, back]) solid.add(mesh(q, shell)); solid.add(mesh(duct, inner, { cast: false }));
  // clear shell: bright along the rounded edges, almost nothing on the flats
  const glassM = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec3 vP,vN,vW,vE;void main(){vP=position;vN=normal;vec4 w=modelViewMatrix*vec4(position,1.);vW=normalize(normalMatrix*normal);vE=-w.xyz;gl_Position=projectionMatrix*w;}',
    fragmentShader: `uniform float uDim,uCut;varying vec3 vP,vN,vW,vE;void main(){if(vP.z<uCut)discard;vec3 n=normalize(vW),e=normalize(vE),l=abs(normalize(vN));float nv=abs(dot(n,e)),fr=pow(1.-nv,2.6),ed=smoothstep(.02,.26,1.-max(l.x,max(l.y,l.z))),b=gl_FrontFacing?1.:.45;
      if(!gl_FrontFacing)n=-n;float hl=smoothstep(.90,.985,dot(reflect(-e,n),normalize(vec3(-.55,.62,.56))))*b;float base=1.-smoothstep(${SEAM - .02},${SEAM + .02},vP.y),seam=1.-smoothstep(.014,.032,abs(vP.y-${SEAM}));
      float a=(.045+.60*fr+.26*ed)*b+.5*hl+.28*base*b+.45*seam*b;vec3 c=mix(vec3(.60,.82,.95),vec3(.12,.24,.40),base*(1.-fr)*(1.-seam));c=mix(c,vec3(.9,.97,1.),clamp(hl+fr*.4,0.,1.));
      gl_FragColor=vec4(c*uDim,clamp(a,0.,.85));}` });
  const clear = new THREE.Group(); body.add(clear); for (const q of [loft, front, back]) { const m = new THREE.Mesh(q, glassM); m.renderOrder = 5; clear.add(m); }
  // feet, bezel, slats
  const dark = skin(mat.matte('#1b2026'), 'd'); for (const x of [-1.35, 1.35]) for (const z of [-1, 1.05]) { const q = mesh(new THREE.CylinderGeometry(.2, .17, .18, 20), dark); q.position.set(x, .09, z); body.add(q); }
  const bz = rr(1.79, 1.69, .58, CY); bz.holes.push(rr(1.64, 1.54, .46, CY)); const bzg = new THREE.ExtrudeGeometry(bz, { depth: .2, bevelEnabled: true, bevelThickness: .035, bevelSize: .03, bevelOffset: -.03, bevelSegments: 3, curveSegments: 12 }); bzg.translate(0, 0, 1.56);
  body.add(mesh(bzg, skin(mat.soft('#3C5A78'), 'bz')));
  const warm = k => ({ emissivemap_fragment: `totalEmissiveRadiance+=${AMB}*uHeat*${k};` }), slatM = skin(mat.soft('#2A3138', { roughness: .55 }), 'slat', { emissivemap_fragment: `totalEmissiveRadiance+=${AMB}*uHeat*.55*smoothstep(.02,-.11,vP.z);` });
  const slats = new THREE.InstancedMesh(rbox(3.32, .15, .22, .07, 2), slatM, 9), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), one = V(1, 1, 1);
  for (let i = 0; i < 9; i++) slats.setMatrixAt(i, M.compose(V(0, CY + (i - 4) * .342, 1.56), Q.setFromEuler(E.set(.16, 0, 0)), one.clone().setX(i % 8 ? 1 : .88))); slats.castShadow = slats.receiveShadow = true; body.add(slats);
  for (const x of [-.82, .82]) { const q = mesh(new THREE.BoxGeometry(.06, 3.1, .07), dark); q.position.set(x, CY, 1.44); body.add(q); }

  // ---------- controls on the side, solid in both looks
  const ctl = new THREE.Group(); body.add(ctl); const turn = m => (m.rotation.z = Math.PI / 2, m), white = skin(mat.soft('#DCE4EA'), 'w'), slate = skin(mat.soft('#3C5A78'), 's');
  const ink = (w, h, draw) => skin(mat.matte('#ffffff', { map: tex(w, h, draw), transparent: true, depthWrite: false }), 'ink'), face = (geo, m, x) => { const q = new THREE.Mesh(geo, m); q.rotation.y = -Math.PI / 2; q.position.x = x; q.renderOrder = 7; return q; };
  const btn = new THREE.Group(); btn.position.set(-2.2, 1.7, .3); body.add(btn); const well = turn(mesh(new THREE.CylinderGeometry(.43, .43, .1, 48), slate)), cap = new THREE.Group(), cg = new THREE.LatheGeometry([[0, .2], [.27, .2], [.315, .185], [.34, .15], [.34, -.12]].map(p => new THREE.Vector2(...p)).reverse(), 48); btn.add(well, cap);
  const capM = turn(mesh(cg, white)); cap.add(capM); cap.add(face(new THREE.PlaneGeometry(.5, .5), ink(256, 256, c => { c.strokeStyle = '#22384d'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); c.arc(128, 138, 68, -Math.PI / 2 + .62, Math.PI * 1.5 - .62); c.stroke(); c.beginPath(); c.moveTo(128, 44); c.lineTo(128, 124); c.stroke(); }), -.203));
  const lampC = new THREE.MeshBasicMaterial({ color: '#fff' }), lamp = new THREE.Mesh(new THREE.SphereGeometry(.075, 20, 12), lampC); lamp.scale.x = .6; lamp.position.set(-.04, .02, .62); btn.add(lamp);
  const haloT = tex(128, 128, c => { const r = c.createRadialGradient(64, 64, 4, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.35, 'rgba(255,255,255,.28)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); });
  const halo = face(new THREE.PlaneGeometry(.5, .5), new THREE.MeshBasicMaterial({ map: haloT, color: '#4be08f', transparent: true, depthWrite: false }), -.1); halo.position.y = .02; halo.position.z = .62; btn.add(halo);
  const dial = new THREE.Group(); dial.position.set(-2.2, 3.1, .3); ctl.add(dial); dial.add(turn(mesh(new THREE.CylinderGeometry(.5, .5, .08, 48), slate)));
  const knob = turn(mesh(new THREE.LatheGeometry([[0, .2], [.27, .2], [.31, .18], [.335, .13], [.35, -.02]].map(p => new THREE.Vector2(...p)).reverse(), 40), white)); dial.add(knob);
  dial.add(face(new THREE.PlaneGeometry(.64, .64), ink(128, 128, c => { c.strokeStyle = '#22384d'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(72, 52); c.lineTo(92, 24); c.stroke(); }), -.203));
  dial.add(face(new THREE.PlaneGeometry(1, 1), ink(256, 256, c => { c.strokeStyle = '#E9EEF2'; c.lineWidth = 7; for (let i = 0; i < 11; i++) { const a = (-130 + i * 26) * Math.PI / 180, s = Math.sin(a), k = -Math.cos(a); c.beginPath(); c.moveTo(128 + s * 98, 128 + k * 98); c.lineTo(128 + s * 117, 128 + k * 117); c.stroke(); } }), -.043));

  // ---------- fan: five pitched blades, hub, motor, guard ring
  const fan = new THREE.Group(); fan.position.set(0, CY, -.9); body.add(fan); const bp = [], bi = [], BU = 10, BV = 8;
  for (let b = 0; b < 5; b++) { const o = bp.length / 3; for (let i = 0; i <= BU; i++) for (let j = 0; j <= BV; j++) { const k = i / BU, r = .24 + k * 1.11, w = .34 + .38 * Math.sin(Math.PI * Math.min(1, .25 + k * .62)), q = j / BV - .5, a = b / 5 * TAU + .35 * k + q * w / (.35 + r * .62) * (1 - .25 * k ** 6), z = q * (.52 - .22 * k) + .07 * Math.cos(q * Math.PI); bp.push(Math.cos(a) * r, Math.sin(a) * r, z); }
    for (let i = 0; i < BU; i++) for (let j = 0; j < BV; j++) { const a = o + i * (BV + 1) + j, c = a + BV + 1; bi.push(a, c, c + 1, a, c + 1, a + 1); } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(bp, 3)); bg.setIndex(bi); bg.computeVertexNormals();
  const LIT = { emissivemap_fragment: 'totalEmissiveRadiance+=diffuseColor.rgb*(.45+uFan*1.1);' }; fan.add(mesh(bg, skin(mat.soft('#7FA3C6', { side: THREE.DoubleSide }), 'fan', LIT))); const hub = mesh(new THREE.CylinderGeometry(.27, .31, .42, 32), skin(mat.soft('#4b6784'), 'fan', LIT)); hub.rotation.x = Math.PI / 2; fan.add(hub);
  const motor = mesh(new THREE.CylinderGeometry(.42, .36, .42, 32), dark); motor.rotation.x = Math.PI / 2; motor.position.set(0, CY, -1.36); body.add(motor); const gr = mesh(new THREE.TorusGeometry(1.46, .045, 10, 72), skin(mat.soft('#8fa6ba'), 'w')); gr.position.copy(fan.position); body.add(gr);
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + Math.PI / 2, q = mesh(new THREE.BoxGeometry(1.1, .07, .06), dark); q.position.set(Math.cos(a) * .92, CY + Math.sin(a) * .92, -1.3); q.rotation.z = a; body.add(q); }

  // ---------- ceramic slab: bars, folded fins, rails
  const slab = new THREE.Group(); slab.position.set(0, CY, .35); body.add(slab); const BH = .32, GAP = (2.8 - 5 * BH) / 4, barY = i => -1.4 + BH / 2 + i * (BH + GAP);
  const cer = skin(mat.matte('#8E9AA6', { roughness: .62 }), 'cer', { color_fragment: 'float sp=fract(sin(dot(floor(vP.xy*34.),vec2(12.99,78.23)))*43758.5);diffuseColor.rgb*=.93+.1*sp;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.325,.072),uHeat*.92);', ...warm('.50') });
  const bars = new THREE.InstancedMesh(rbox(2.72, BH, .55, .05, 2), cer, 5); for (let i = 0; i < 5; i++) bars.setMatrixAt(i, M.makeTranslation(0, barY(i), 0)); bars.castShadow = bars.receiveShadow = true; slab.add(bars);
  const fp = [], fi = [], K = 34; for (let r = 0; r < 4; r++) { const y0 = barY(r) + BH / 2, o = fp.length / 3; for (let i = 0; i <= K; i++) { const x = -1.33 + i / K * 2.66, y = y0 + (i % 2 ? GAP - .01 : .01); fp.push(x, y, .22, x, y, -.22); } for (let i = 0; i < K; i++) { const a = o + i * 2; fi.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
  let fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setIndex(fi); fg = fg.toNonIndexed(); fg.computeVertexNormals();
  slab.add(mesh(fg, skin(mat.metal('#aeb9c2', { side: THREE.DoubleSide, roughness: .45, metalness: .6 }), 'fin', warm('.34')), { cast: false }));
  // edge of each folded sheet, so that the zigzag reads from the front
  const zz = []; for (let i = 0; i < fp.length / 6; i++) zz.push([fp[i * 6], fp[i * 6 + 1]]); const zg = new THREE.PlaneGeometry(1, .028), zi = new THREE.InstancedMesh(zg, skin(mat.matte('#d3dbe1'), 'finedge', warm('.55')), 4 * K); let zn = 0;
  for (let r = 0; r < 4; r++) for (let i = 0; i < K; i++) { const [a, b] = [zz[r * (K + 1) + i], zz[r * (K + 1) + i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); zi.setMatrixAt(zn++, M.compose(V((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, .223), Q.setFromEuler(E.set(0, 0, Math.atan2(b[1] - a[1], b[0] - a[0]))), V(L, 1, 1))); } slab.add(zi);
  const rail = skin(mat.metal('#a9a59c', { roughness: .5, metalness: .4 }), 'rail', warm('.30')); for (const x of [-1.43, 1.43]) { const q = mesh(rbox(.14, 2.86, .46, .04, 2), rail); q.position.x = x; slab.add(q); }
  const hullM = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.BackSide, transparent: true }), hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 3.06, .75), hullM); hull.renderOrder = 2; slab.add(hull);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 3.2), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FF9A45'), transparent: true, depthWrite: false, map: tex(256, 256, c => { const r = c.createRadialGradient(128, 128, 20, 128, 128, 150); r.addColorStop(0, 'rgba(255,255,255,.85)'); r.addColorStop(.6, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); }) })); glow.position.set(0, CY, .95); glow.renderOrder = 3; body.add(glow);

  // ---------- inner wires, and dots that travel in on the left, across the bars, out on the right
  const wire = s => new THREE.CatmullRomCurve3([V(s * .12, .5, -1.62), V(s * .8, .42, -1.0), V(s * 1.5, .62, -.2), V(s * 1.62, 1.1, .4), V(s * 1.43, 1.62, .5)]), wl = wire(-1), wr = wire(1), wm = skin(mat.soft('#6d8399'), 'w');
  for (const c of [wl, wr]) body.add(mesh(new THREE.TubeGeometry(c, 40, .05, 8), wm)); const plug = mesh(rbox(.5, .3, .2, .08, 2), dark); plug.position.set(0, .5, -1.62); body.add(plug);
  const lanes = [0, 1, 2, 3, 4].map(i => { const y = CY + barY(i), z = .70, p = [...wl.getPoints(30), V(-1.43, y, z), V(1.43, y, z), ...wr.getPoints(30).reverse()], d = [0]; for (let k = 1; k < p.length; k++) d.push(d[k - 1] + p[k].distanceTo(p[k - 1])); return { p, d, L: d[d.length - 1] }; });
  const along = (l, k, out) => { const s = k * l.L; let i = 1; while (i < l.d.length - 1 && l.d[i] < s) i++; return out.lerpVectors(l.p[i - 1], l.p[i], clamp((s - l.d[i - 1]) / (l.d[i] - l.d[i - 1]))); };
  const ND = 70, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.085, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color('#7FE3FF').multiplyScalar(1.15) }), ND), order = [...Array(ND).keys()].map(i => (i * 29 % ND + .5) / ND); dots.frustumCulled = false; dots.renderOrder = 4; body.add(dots);

  // ---------- warm air: five bands that always show their width to the camera
  const RB = 5, RS = 28, rp = [], ra = [], ri = []; for (let b = 0; b < RB; b++) { const o = rp.length / 3; for (let i = 0; i <= RS; i++) for (const s of [-1, 1]) { rp.push(i / RS, s, 0); ra.push(b); } for (let i = 0; i < RS; i++) { const a = o + i * 2; ri.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); rg.setAttribute('aB', new THREE.Float32BufferAttribute(ra, 1)); rg.setIndex(ri);
  const UA = { ...U, uAir: f(0), uRun: f(0) }, ribs = new THREE.Mesh(rg, new THREE.ShaderMaterial({ uniforms: UA, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `attribute float aB;uniform float uRun,uAir;varying vec2 q;varying float vB;
    vec3 P(float k){float b=aB;return vec3((mod(b*2.,5.)-2.)*.56+.10*sin(6.2832*(k*.9-uRun+b*.37))*k,${CY}+(2.-b)*.58-.62*k*k+.13*sin(6.2832*(k*1.1-uRun+b*.21))*(.25+k),1.78+2.6*k*(.8+.2*uAir));}
    void main(){float k=position.x;q=position.xy;vB=aB;vec4 a=modelViewMatrix*vec4(P(k),1.),b=modelViewMatrix*vec4(P(k+.02),1.);vec3 t=b.xyz-a.xyz,s=normalize(cross(t,a.xyz));a.xyz+=s*position.y*(.15+.15*k);gl_Position=projectionMatrix*a;}`,
    fragmentShader: `uniform float uRun,uAir,uDim;varying vec2 q;varying float vB;void main(){float k=q.x,e=1.-q.y*q.y,w=.72+.28*sin(6.2832*(k*1.5-uRun*2.+vB*.31));float a=uAir*.35*e*w*smoothstep(0.,.14,k)*(1.-smoothstep(.5,1.,k));gl_FragColor=vec4(vec3(1.,.50,.17)*uDim,a);}` })); ribs.frustumCulled = false; ribs.renderOrder = 8; body.add(ribs);

  // ---------- dashed ring round the button: faces the camera, pulled toward the eye so the case never cuts it
  const UR = { uK: f(0), uRot: f(0), uRad: f(1) }, ring = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: UR, transparent: true, depthWrite: false, vertexShader: 'varying vec2 q;void main(){q=position.xy;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);float s=length(modelMatrix[1].xyz),k=1.-1.5*s/length(c.xyz);c.xy+=position.xy*s;c.xyz*=k;gl_Position=projectionMatrix*c;}',
    fragmentShader: 'uniform float uK,uRot,uRad;varying vec2 q;void main(){float r=length(q),a=atan(q.x,q.y);if(a<0.)a+=6.2831853;if(a>uK*6.2831853+.001)discard;float d=abs(fract((a+uRot)/6.2831853*10.)-.5)*.62832*r,w=abs(r-.55*uRad);float o=(1.-smoothstep(.038,.050,w))*(1.-smoothstep(.100,.112,d)),sh=(1.-smoothstep(.065,.095,w))*(1.-smoothstep(.125,.155,d))*.8;gl_FragColor=vec4(mix(vec3(.02,.05,.09),vec3(1.),o),max(o,sh)*min(1.,uK*3.));}' })); ring.position.x = -.1; ring.renderOrder = 12; ring.frustumCulled = false; btn.add(ring);

  const c1 = new THREE.Color(), lOn = new THREE.Color('#4be08f').multiplyScalar(1.25), lOff = new THREE.Color('#33443d'), p = V(0, 0, 0), q0 = new THREE.Quaternion(), st = { ...DEF };
  g.btn = btn; g.slab = slab; g.fan = fan;
  g.set = (o = {}) => {
    for (const k in DEF) if (o[k] !== undefined) st[k] = o[k]; const s = st, G = clamp(s.glass), H = clamp(s.heat);
    body.scale.set(1 + s.squash * .5, 1 - s.squash, 1 + s.squash * .5); U.uDim.value = 1 - .65 * clamp(s.dim); U.uHeat.value = H; U.uFan.value = clamp(s.fanLit); U.uCut.value = G <= 0 ? 9 : 1.95 - G * 3.75;
    solid.visible = G < 1; clear.visible = G > 0; fan.rotation.z = -s.spin;
    lampC.color.copy(lOff).lerp(lOn, clamp(s.on)); halo.material.opacity = clamp(s.on) * .7; cap.position.x = .08 * clamp(s.press);
    slab.scale.setScalar(1 + .08 * s.pulse); hullM.opacity = clamp(s.outline); hull.visible = s.outline > .002; glow.material.opacity = H * (1 - G) * .62 * U.uDim.value; glow.visible = H * (1 - G) > .004;
    UA.uAir.value = clamp(s.air); UA.uRun.value = s.airRun; ribs.visible = s.air > .003; UR.uK.value = clamp(s.ring); UR.uRad.value = Math.max(1, s.ring); UR.uRot.value = s.ringRot; ring.visible = s.ring > .002;
    dots.visible = s.feed > .002; for (let i = 0; i < ND; i++) { const u = ((i / ND + s.feedRun) % 1 + 1) % 1, v = clamp((s.feed * 1.08 - order[i]) / .08) * clamp(Math.min(u, 1 - u) * 60); along(lanes[i * 3 % 5], u, p); dots.setMatrixAt(i, M.compose(p, q0, one.setScalar(Math.max(1e-4, v)))); } dots.instanceMatrix.needsUpdate = true;
  };
  g.set(); return g;
}

/** Round magnifier, a wheel without handle. ORIGIN = centre of the wheel, face toward +z. Outer radius 2.6, glass radius 2.35, all within z -.3 .. +.3.
 *  set({roll, zoom, view, ruler, rimGlow, ripple: {head, len, n, k, ph}})  pure.
 *  ROUND CLIP: every surface inside tests its own position in LENS space (x2 + y2 < 2.35^2). The lens matrix is read in onBeforeRender, so it is right for any
 *  position, camera and motion-blur sub-frame, in whatever order the scene calls set() and moves the group. No stencil, no clipping planes.
 *  THE SHEET is one object for both views, built in sheet space (u across, y up, w thick) and turned in the vertex shader; its depth is pressed flat so it stays in the wheel. */
import { inject } from './wave.js';
const R = 2.35, TAU = Math.PI * 2, W = 2.6;

export default function ({ THREE, kit, P, clamp, lerp, ease, rng }) {
  const g = new THREE.Group(), wheel = new THREE.Group(), inside = new THREE.Group(), { mat, mesh, tex } = kit, rnd = rng(5), f = (v = 0) => ({ value: v }); g.add(wheel, inside);
  const U = { uInv: f(new THREE.Matrix4()), uTh: f(), uSq: f(1), uC: f(), uR: f(.1), uP: f(.25), uT: f(.1), uGl: f(), uV: f(), uRip: f(new THREE.Vector4()), uGap: f(1), uPh: f() };
  const UNI = 'uniform mat4 uInv;uniform float uTh,uSq,uC,uR,uP,uT,uGl,uV;varying vec3 vL,vQ;\n', CLIP = `if(dot(vL.xy,vL.xy)>${(R * R).toFixed(4)})discard;`;
  const sync = o => { o.onBeforeRender = () => { U.uInv.value.copy(g.matrixWorld).invert(); }; return o; };
  const LENS = 'vL=(uInv*modelMatrix*vec4(transformed,1.)).xyz;';
  /** ordinary material + round clip */
  const clip = (m, key) => inject(m, U, { head: UNI, begin_vertex: LENS }, { head: UNI, clipping_planes_fragment: CLIP }, 'lens-clip' + key);
  const put = (geo, m, o = {}) => { const x = sync(mesh(geo, m, { cast: false, receive: o.receive ?? true })); x.frustumCulled = false; x.renderOrder = o.order ?? 0; (o.to || inside).add(x); return x; };

  // ---------- wheel: brushed steel ring, rubber tyre with lugs, four bolts
  const lathe = (p, n = 128) => { const l = new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), n); l.rotateX(Math.PI / 2); return l; };
  const brush = tex(2048, 64, (c, w, h) => { c.fillStyle = '#d4d6d9'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const s = 130 + rnd() * 125 | 0; c.fillStyle = `rgba(${s},${s},${s + 4},.35)`; c.fillRect(rnd() * w, 0, 1 + rnd() * 3, h); } c.strokeStyle = '#70757b'; c.lineWidth = 2; c.beginPath(); c.moveTo(300, 8); c.lineTo(345, 40); c.stroke(); });
  wheel.add(mesh(lathe([[2.35, -.18], [2.35, .165], [2.362, .19], [2.385, .2], [2.475, .2], [2.50, .185], [2.515, .15], [2.515, -.18], [2.35, -.18]]), mat.brushed('#ffffff', { map: brush, roughness: .34 })));
  wheel.add(mesh(lathe([[2.50, .15], [2.52, .175], [2.555, .17], [2.58, .12], [2.588, .05], [2.588, -.05], [2.58, -.12], [2.555, -.17], [2.50, -.18]]), mat.matte('#1d1f22', { roughness: .85 })));
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const lug = new THREE.InstancedMesh(new THREE.BoxGeometry(.05, .075, .33), mat.matte('#2c2f33', { roughness: .8 }), 72); for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; lug.setMatrixAt(i, M.compose(v.set(Math.sin(a) * 2.5625, Math.cos(a) * 2.5625, 0), q.setFromEuler(e.set(0, 0, -a)), one)); } lug.castShadow = true; wheel.add(lug);
  for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * TAU, b = new THREE.Group(), hex = mesh(new THREE.CylinderGeometry(.064, .072, .07, 6), mat.soft('#23272d', { roughness: .4 })), wash = mesh(new THREE.CylinderGeometry(.082, .082, .02, 24), mat.soft('#f2f1ec')), slot = mesh(new THREE.BoxGeometry(.10, .008, .024), mat.matte('#e9ecef')); hex.rotation.x = wash.rotation.x = Math.PI / 2; hex.position.z = .245; wash.position.z = .208; slot.rotation.x = Math.PI / 2; slot.position.z = .281; b.add(hex, wash, slot); b.position.set(Math.sin(a) * 2.432, Math.cos(a) * 2.432, 0); b.rotation.z = i * 1.3; wheel.add(b); }

  // ---------- ground: plain blue-grey; in view B the lamp side (left) is a little warm. Wider than the glass: the rim covers its edge
  const ground = put(new THREE.CircleGeometry(2.48, 96), inject(new THREE.MeshBasicMaterial({ color: '#2A3038' }), U, { head: UNI, begin_vertex: LENS }, { head: UNI, '<opaque_fragment': '{float r=length(vL.xy)/2.35;outgoingLight*=mix(1.06,.72,smoothstep(.55,1.05,r));float w=1.-smoothstep(-2.4,.3,vL.x);outgoingLight+=vec3(.34,.17,.035)*w*w*uV*.45;}' }, 'lens-ground'), { receive: false }); ground.position.z = -.285; ground.castShadow = true; ground.material.shadowSide = THREE.DoubleSide;

  // ---------- sheet
  const ROT = 'vec3 rs(vec3 p){float c=cos(uTh),s=sin(uTh);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);}\n';
  const sheetV = (Q, N, head = '') => ({ head: UNI + head + ROT, beginnormal_vertex: `vec3 sq=${Q};objectNormal=rs(${N});`, begin_vertex: 'vQ=sq;transformed=rs(sq);transformed.z=transformed.z*uSq-.03;' + LENS });
  const NOI = 'float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n2(vec2 p){vec2 i=floor(p),k=fract(p);k=k*k*(3.-2.*k);return mix(mix(h2(i),h2(i+vec2(1,0)),k.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),k.x),k.y);}\n';
  const GLOW = 'vec3(1.,.93,.80)';
  const steel = c => new THREE.MeshStandardMaterial({ color: c, metalness: .85, roughness: .46, envMapIntensity: 1.1 });
  const face = inject(steel('#aab2bb'), U, sheetV(`vec3(mix(uC,${W.toFixed(2)},position.x+.5),position.y*5.3,uT*.5)`, 'vec3(0.,0.,1.)'), { head: UNI + NOI,
    clipping_planes_fragment: CLIP + 'vec2 cl=floor(vQ.xy/uP+.5),lp=vQ.xy-cl*uP;float hd=length(lp)-uR;if(hd<0.)discard;',
    color_fragment: 'vec2 gp=vQ.xy/uR;float gr=n2(gp*vec2(1.6,26.))*.5+n2(gp*vec2(4.,70.))*.5;diffuseColor.rgb*=mix(.86,1.08,gr)*mix(.80,1.,smoothstep(0.,.9*uR,hd+.25*uR));',
    normal_fragment_maps: 'float bv=1.-smoothstep(.0,.13*uR,hd);normal=normalize(normal+vec3(-lp/max(length(lp),1e-4)*bv*.95,0.));normal=normalize(normal+vec3(0.,(gr-.5)*.10,0.));',
    emissivemap_fragment: `if(dot(cl,cl)<.5)totalEmissiveRadiance+=${GLOW}*uGl*(2.4*(1.-smoothstep(.05*uR,.10*uR,hd))+.55*exp(-hd/(.16*uR)));` }, 'lens-face');
  put(new THREE.PlaneGeometry(1, 1), face);
  // walls of the holes, one open tube per hole
  const SEG = 48, wp = [], wi = [], of = []; for (let i = 0; i <= SEG; i++) for (const z of [0, 1]) wp.push(Math.cos(i / SEG * TAU), Math.sin(i / SEG * TAU), z); for (let i = 0; i < SEG; i++) { const a = i * 2; wi.push(a, a + 2, a + 3, a, a + 3, a + 1); }
  for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) if (Math.hypot(i, j) * .25 < R + .12) of.push(i, j);
  const wg = new THREE.InstancedBufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('normal', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('aO', new THREE.InstancedBufferAttribute(new Float32Array(of), 2)); wg.setIndex(wi); wg.instanceCount = of.length / 2;
  // seen face-on the far lip is a touch narrower (fades out with the turn), so the thickness of the steel can be seen
  const wall = inject(steel('#7d8791'), U, sheetV('vec3(aO*uP+position.xy*uR*(1.-.11*cos(uTh)*position.z),uT*(.5-position.z))', 'normalize(vec3(-position.xy,.25*cos(uTh)))', 'attribute vec2 aO;varying vec2 vO;varying vec3 vA;'), { head: UNI + 'varying vec2 vO;varying vec3 vA;', clipping_planes_fragment: CLIP + 'if(vQ.x<uC-1e-4)discard;',
    color_fragment: 'diffuseColor.rgb*=mix(mix(.95,.45,vA.z),mix(.42,.80,abs(vA.y)),sin(uTh));', emissivemap_fragment: `if(dot(vO,vO)<.5)totalEmissiveRadiance+=${GLOW}*uGl*mix(.9*(1.-vA.z),1.5*smoothstep(.90,1.,abs(vA.y)),sin(uTh));` }, 'lens-wall');
  { const ob = wall.onBeforeCompile; wall.onBeforeCompile = s => { ob(s); s.vertexShader = s.vertexShader.replace('vQ=sq;', 'vQ=sq;vO=aO;vA=position;'); }; }
  put(wg, wall);
  // the sawn face, hatched like a technical section
  const cap = put(new THREE.PlaneGeometry(1, 1), inject(steel('#d3d8dd'), U, sheetV('vec3(uC,position.y*5.3,position.x*uT)', 'vec3(-1.,0.,0.)'), { head: UNI,
    clipping_planes_fragment: CLIP + 'float du=uC-floor(uC/uP+.5)*uP,ch=sqrt(max(0.,uR*uR-du*du)),ly=vQ.y-floor(vQ.y/uP+.5)*uP,cd=abs(ly)-ch;if(cd<0.)discard;',
    color_fragment: 'float ht=abs(fract((vQ.z+vQ.y)/.17)-.5)*.17;diffuseColor.rgb*=mix(.66,1.,smoothstep(.012,.024,ht))*mix(.55,1.,smoothstep(0.,.03,uT*.5-abs(vQ.z)));',
    emissivemap_fragment: `totalEmissiveRadiance+=diffuseColor.rgb*.16;if(abs(vQ.y)<uP*.5)totalEmissiveRadiance+=${GLOW}*uGl*(2.4*(1.-smoothstep(.045,.07,cd))+.7*exp(-cd/.16));` }, 'lens-cap'));

  // ---------- ruler: a small steel scale with two jaws that close on the hole
  const ruler = new THREE.Group(), jaws = [-1, 1].map(() => new THREE.Group()); inside.add(ruler); ruler.add(...jaws); ruler.position.z = .2;
  const rs = (c, k, o) => clip(mat.metal(c, { roughness: .3, metalness: .7, emissive: c, emissiveIntensity: .12, ...o }), k), BW = 2.5, BH = .23, BY = -.875;
  const ticks = tex(1250, 115, (c, w, h) => { c.fillStyle = '#F2F1EC'; c.fillRect(0, 0, w, h); c.fillStyle = '#16171A'; for (let i = -2; i <= 12; i++) { const x = w / 2 + (i / 10 - .5) * 1.6 * 500, L = i === 0 || i === 10 ? .74 : i === 5 ? .58 : .36; c.fillRect(x - (L > .7 ? 5 : 3), 0, L > .7 ? 10 : 6, h * L); } });
  put(kit.rbox(BW, BH, .07, .05), rs('#dfe3e6', 'r'), { to: ruler }).position.y = BY; { const t = put(new THREE.PlaneGeometry(BW - .08, BH - .05), clip(new THREE.MeshBasicMaterial({ map: ticks }), 't'), { to: ruler, receive: false }); t.position.set(0, BY, .0365); }
  const js = new THREE.Shape(); js.moveTo(0, .16); js.lineTo(0, -1.02); js.lineTo(.26, -1.02); js.lineTo(.26, -.35); js.lineTo(.1, .16); const jg = new THREE.ExtrudeGeometry(js, { depth: .05, bevelEnabled: true, bevelThickness: .012, bevelSize: .012, bevelOffset: -.012, bevelSegments: 2 });   // straight measuring edge at x = 0
  const edge = new THREE.PlaneGeometry(.035, 1.1); edge.translate(.0175, -.43, .066);
  jaws.forEach((j, i) => { put(jg, rs('#eef1f3', 'j'), { to: j }); put(edge, clip(new THREE.MeshBasicMaterial({ color: '#16171A' }), 'e'), { to: j, receive: false }); });
  jaws[0].children.forEach(o => { o.geometry = o.geometry.clone().applyMatrix4(new THREE.Matrix4().makeScale(-1, 1, 1)); const x = o.geometry.index, n = o.geometry; if (x) { for (let i = 0; i < x.count; i += 3) { const a = x.getX(i); x.setX(i, x.getX(i + 1)); x.setX(i + 1, a); } } else for (const k of ['position', 'normal', 'uv']) { const A = n.attributes[k], s = A.itemSize, r = A.array; for (let i = 0; i < A.count; i += 3) for (let c = 0; c < s; c++) { const a = r[i * s + c]; r[i * s + c] = r[(i + 1) * s + c]; r[(i + 1) * s + c] = a; } } });

  // ---------- ripples: hair-thin gold lines drawn in one plane, only between the lips of the hole
  const rip = put(new THREE.PlaneGeometry(4.8, 4.8), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: 'uniform mat4 uInv;varying vec3 vL;void main(){vec4 w=modelMatrix*vec4(position,1.);vL=(uInv*w).xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `uniform vec4 uRip;uniform float uGap,uPh;varying vec3 vL;void main(){${CLIP}float head=uRip.x,len=uRip.y,n=uRip.z,k=uRip.w,x=vL.x;float env=smoothstep(head-len,head-len+.12,x)*(1.-smoothstep(head-.05,head,x));if(env<=0.)discard;
      float am=.06*smoothstep(0.,.10,head-x),q=6.2831853*(x-head)/.16-uPh,fy=am*sin(q),sl=sqrt(1.+pow(am*39.27*cos(q),2.)),a=0.,b=0.;
      float sp=n>1.?min(.25,(uGap-.26)/max(1.,2.*ceil((n-1.)/2.-.001))):.25;for(int i=0;i<5;i++){float fi=float(i),on=clamp(n-fi,0.,1.),y0=sp*ceil(fi/2.)*(mod(fi,2.)>.5?1.:-1.),d=abs(vL.y-y0-fy)/sl;a=max(a,on*(1.-smoothstep(.008,.017,d)));b=max(b,on*exp(-abs(vL.y-y0)/.055)*.20);}
      float o=max(a,b)*env*k;gl_FragColor=vec4(mix(vec3(1.,.50,.045),vec3(1.9,1.10,.20),a),o);}` }), { order: 8, receive: false }); rip.position.z = .08;

  // ---------- glass: one window highlight and a breath of sheen along the edge
  const sheen = tex(1024, 1024, (c, w) => { const m = w / 2, r0 = c.createRadialGradient(m, m, m * .86, m, m, m); r0.addColorStop(0, 'rgba(205,228,240,0)'); r0.addColorStop(1, 'rgba(205,228,240,.13)'); c.fillStyle = r0; c.beginPath(); c.arc(m, m, m, 0, 7); c.fill(); c.lineCap = 'round'; c.filter = 'blur(5px)'; c.strokeStyle = 'rgba(255,255,255,.62)'; c.lineWidth = 26; c.beginPath(); c.arc(m, m, m * .885, Math.PI * 1.10, Math.PI * 1.34); c.stroke(); c.lineWidth = 20; c.beginPath(); c.arc(m, m, m * .885, Math.PI * 1.385, Math.PI * 1.41); c.stroke(); });
  put(new THREE.CircleGeometry(R, 96), new THREE.MeshBasicMaterial({ map: sheen, transparent: true, depthWrite: false }), { order: 10, receive: false }).position.z = .285;

  const geo = (a, b, k) => a * (b / a) ** k;   // even zoom: the same factor every moment
  g.set = ({ roll = 0, zoom = 0, view = 0, ruler: ru = 0, rimGlow = 0, ripple = {} } = {}) => {
    const { head = -2.3, len = 5, n = 1, k = 0, ph = 0 } = ripple || {}, V = clamp(view), th = V * Math.PI / 2, si = Math.sin(th), D = lerp(geo(.17, 1.6, zoom), geo(.9, 3.3, zoom), V);
    wheel.rotation.z = roll; U.uTh.value = th; U.uR.value = D / 2; U.uT.value = .3 * D; U.uC.value = -W * (1 - clamp(V * 1.25) ** 2); const half = .15 * D * Math.cos(th);
    U.uSq.value = Math.min(.5, .22 / (-U.uC.value * si + half + 1e-3), .24 / (W * si + half));
    /* uSq presses the sheet flat: never in front of the glass or behind the ground */ U.uV.value = V; U.uGl.value = Math.max(0, rimGlow); U.uGap.value = D;
    U.uP.value = lerp(geo(.25, 2.35, zoom), D + 1.95, V);   // view B shows one hole only: its neighbours stay outside the glass
    cap.visible = V > .001; const r = clamp(ru) * (V < .001 ? 1 : 0); ruler.visible = r > .001;
    const up = ease.out(clamp(r / .6)), sh = clamp((r - .45) / .55), x = .8 + .42 * (1 - ease.out(clamp(sh / .6))) - .045 * Math.sin(Math.PI * clamp((sh - .45) / .55)); ruler.position.y = -2.2 * (1 - up); jaws.forEach((j, i) => { j.position.x = (i ? 1 : -1) * x; });
    U.uRip.value.set(head, len, Math.min(5, n), clamp(k) * V); U.uPh.value = ph; rip.visible = k * V > .001;
  };
  g.set(); return g;
}

/** What is inside the pipe, and what leaves it. ORIGIN = world 0,0,0: built in place for pipe.js (axis y -1.9, bore .84). Put it in the same group as the pipe; it may be moved and scaled with it.
 *  Water and ice are one clean lengthwise section, sliced at z .3. Only spray, drip and gush leave the bore.
 *  Anything that moves by itself (specks, chips, chevrons, gush) reads `t`. */
const AY = -1.9, D2R = Math.PI / 180, OY = -1.16, OZ = .84;   // OY, OZ: middle of the slit, where water leaves
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); }, lerp = (a, b, k) => a + (b - a) * k;
const ICE = `uniform float uG,uTip,uMelt;
  /** x: depth inside the ice (negative = water), y: depth behind its right front */
  vec2 iceD(vec2 p){float a=abs(p.y),T=.785*pow(uG,1.25),w=4.*uG*(1.-uG),s=.785-T+w*(.045*sin(p.x*4.3+sign(p.y)*1.3)+.03*sin(p.x*9.7+sign(p.y)*2.)+.012*sin(p.x*23.));s=max(s,0.);
    float cm=.5*(1.-smoothstep(.7,1.,uG)),yb=clamp((a-s)/max(.785-s,.02),0.,1.),b=(yb-cm)/(1.-cm),nose=uTip-.36*min(1.,T/.45)*b*b-.018*sin(p.y*13.+1.)*abs(b),d1=mix(a-s,1.,smoothstep(.975,1.,uG)),d2=nose-p.x,d3=p.x+3.8-.1*b*b;
    return vec2(uG<.004?-1.:min(d1,min(d2,d3)),d2);}`;

export default function ({ THREE, kit, rng }) {
  const g = new THREE.Group(), { mat, mesh } = kit, V3 = (x, y, z) => new THREE.Vector3(x, y, z), C = c => new THREE.Color(c), NO = { cast: false, receive: false }, f = (v = 0) => ({ value: v });
  const U = { uG: f(1), uTip: f(-1.8), uMelt: f(), uW: f(1), uFlash: f(), uFlow: f(), uT: f(), uP: f(), uGush: f(), blue: { value: C('#3F8FE0') }, ice: { value: C('#DDF1FF') } };
  const put = (geo, m, order = 0, o = NO) => { const e = mesh(geo, m, o); e.renderOrder = order; e.frustumCulled = false; g.add(e); return e; };
  const sh = (vertexShader, fragmentShader, uniforms = {}, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...U, ...uniforms }, vertexShader, fragmentShader, transparent: true, depthWrite: false, side: THREE.DoubleSide, ...o });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), UP = V3(0, 1, 0), P0 = V3(0, 0, 0), SC = V3(1, 1, 1), DIR = V3(0, 1, 0);
  const inst = (geo, m, n, order = 0, o = NO) => { const e = new THREE.InstancedMesh(geo, m, n); e.castShadow = o.cast; e.receiveShadow = o.receive; e.renderOrder = order; e.frustumCulled = false; g.add(e); return e; };
  const at = (I, i, x, y, z, sx, sy, sz, q = Q.identity()) => I.setMatrixAt(i, M4.compose(P0.set(x, y, z), q, SC.set(sx, sy, sz)));

  // ---------- ice texture: cloud, bubble trails, cracks
  const R = rng(19), iceT = kit.tex(1160, 672, (c, w, h) => { c.fillStyle = '#c3dcf0'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) { const x = R() * w, y = R() * h, r = 30 + R() * 120, q = c.createRadialGradient(x, y, 0, x, y, r), k = R() < .62; q.addColorStop(0, k ? 'rgba(255,255,255,.34)' : 'rgba(120,172,218,.26)'); q.addColorStop(1, k ? 'rgba(255,255,255,0)' : 'rgba(120,172,218,0)'); c.fillStyle = q; c.fillRect(0, 0, w, h); }
    for (let i = 0; i < 90; i++) { const s = R() < .5 ? -1 : 1, x = R() * w, y = h / 2 + s * (30 + R() * (h / 2 - 60)), l = 12 + R() * 46; c.strokeStyle = `rgba(255,255,255,${.25 + R() * .4})`; c.lineWidth = 2 + R() * 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + R() * 8, y - s * l); c.stroke(); }
    for (let i = 0; i < 44; i++) { const x = R() * w, y = R() * h, r = 3 + R() * 9; c.fillStyle = 'rgba(110,165,212,.5)'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r, 2.4, 5.4); c.stroke(); }
    for (let i = 0; i < 9; i++) { let x = 60 + R() * (w - 200), y = R() * h, a = R() * 6.3; for (let j = 0; j < 7; j++) { const nx = x + Math.cos(a) * (18 + R() * 42), ny = y + Math.sin(a) * (18 + R() * 42); c.strokeStyle = 'rgba(90,145,195,.55)'; c.lineWidth = 3.4 - j * .35; c.beginPath(); c.moveTo(x + 2, y + 2); c.lineTo(nx + 2, ny + 2); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 2.4 - j * .25; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); x = nx; y = ny; a += (R() - .5) * 1.5; } } });

  // ---------- back half of the coat: seen through the open channel
  const SV = 'varying vec2 p;void main(){p=vec2(position.x,position.y+1.9);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const sec = (ring, x0, x1) => { const pos = [], idx = []; ring.forEach(([y, z]) => pos.push(x0, AY + y, z, x1, AY + y, z)); for (let i = 0; i < ring.length - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); G.setIndex(idx); return G; };
  const arcPts = (a, b, n, r) => [...Array(n + 1)].map((_, i) => { const t = lerp(a, b, i / n) * D2R; return [r * Math.sin(t), r * Math.cos(t)]; });
  const back = put(sec(arcPts(80, 280, 40, .82), -3.9, -.9), sh(SV, `varying vec2 p;uniform vec3 ice;uniform sampler2D tx;${ICE}void main(){float e=min(p.x+3.8,uTip-.18*min(1.,uG*3.)-p.x)-.03*sin(p.y*14.);float a=smoothstep(0.,.07,e)*smoothstep(0.,.25,uG)*(1.-.8*uMelt);if(a<.01)discard;vec3 c=texture2D(tx,vec2((p.x+3.9)/2.9,p.y/1.68+.5)).rgb;gl_FragColor=vec4(c*mix(.42,.72,smoothstep(-.8,.8,p.y)),a);}`, { tx: { value: iceT } }), 1);

  // ---------- the section: water and ice in one surface, so they can never overlap
  const cut = put(sec([...arcPts(80, 69.1, 4, .838), ...arcPts(69.1, 110.9, 1, .838).slice(1).map(() => [-.783, .3]), ...arcPts(-69.1, -80, 4, .838)], -7.5, 3.3), sh(SV, `varying vec2 p;uniform vec3 blue,ice;uniform float uW,uFlash;uniform sampler2D tx;${ICE}
    void main(){float y=p.y/.785,a=abs(y);vec2 d=iceD(p);float fw=fwidth(d.x)+1e-4,k=smoothstep(-fw,fw,d.x);
      float gl=exp(-pow((fract((p.x+p.y*.55)/2.3)-.5)/.09,2.))*.5+exp(-pow((fract((p.x+p.y*.55)/2.3)-.66)/.025,2.))*.35;
      vec3 w=blue*mix(.50,1.12,smoothstep(-1.,.9,y))+vec3(.05,.12,.17)*gl+vec3(.16,.33,.5)*exp(-pow((a-.965)/.028,2.))+blue*.35*exp(-max(d.x*-1.,0.)*9.);w*=1.-.28*smoothstep(.72,1.02,y);
      vec3 c=texture2D(tx,vec2((p.x+3.9)/2.9,p.y/1.68+.5)).rgb,i=mix(c,ice*c*1.12,.5)*mix(.80,1.05,smoothstep(-1.05,.7,y));float clr=exp(-max(d.y,0.)*5.5);
      i=mix(i,mix(blue,ice,.66),clr*.42);i*=1.-.30*exp(-pow((d.x-.10)/.055,2.));i+=vec3(.34,.36,.38)*exp(-pow((d.x-.024)/.022,2.));i=mix(i,mix(blue,ice,.7),uMelt*.5);
      i*=1.-.10*exp(-pow(p.y/.02,2.))*smoothstep(.97,1.,uG);float fl=uFlash*(.9*exp(-pow(p.y/.13,2.))*(1.-uMelt)+1.1*exp(-pow(d.y/.13,2.)));i+=vec3(1.1,1.15,1.2)*fl;w+=vec3(.5,.7,.9)*uFlash*exp(-max(-d.x,0.)*7.)*.7;
      float aw=uW*(.89+.08*smoothstep(.8,1.,a)),ai=mix(1.,.34,uMelt)*(1.-.06*clr);
      float A=mix(aw,ai+(1.-ai)*aw,k);vec3 col=mix(w,mix(w,i,ai),k);if(A<.004)discard;gl_FragColor=vec4(col,A);}`, { tx: { value: iceT } }), 2);

  // ---------- specks, chips, chevrons
  const NS = 30, rs = rng(5), sp = [...Array(NS)].map((_, i) => ({ u: (i + rs()) / NS, y: (rs() - .5) * 1.25, r: .016 + rs() * .016, f: rs() * 6.3 })), specks = inst(new THREE.SphereGeometry(1, 8, 6), mat.glow('#CFE6FF', .95), NS);
  const chipG = new THREE.BufferGeometry(); { const v = [[-1, -.25, 0], [-.35, .62, .1], [.55, .42, -.1], [1, -.12, 0], [.1, -.62, .05], [-.05, .08, .6], [0, 0, -.6]], q = []; for (let i = 0; i < 5; i++) { const a = v[(i + 1) % 5], b = v[i]; q.push(...b, ...v[5], ...a, ...a, ...v[6], ...b); } chipG.setAttribute('position', new THREE.Float32BufferAttribute(q, 3)); chipG.computeVertexNormals(); }   // angular shard
  const chips = inst(chipG, mat.soft('#F4FAFF', { emissive: '#DDF1FF', emissiveIntensity: .32, flatShading: true, side: THREE.DoubleSide }), 3), chipE = inst(chipG, mat.glow('#1F4F96', .8, { side: THREE.DoubleSide }), 3), CH = [[.98, -2.18, .5], [1.52, -1.86, 1.9], [2.14, -2.3, 3.3]];
  const flowM = sh(SV, `varying vec2 p;uniform float uFlow,uT,uTip;void main(){float c=mix(0.,-.27,smoothstep(-.2,.7,p.x)),y=abs(p.y-c)/.25;if(y>1.)discard;float q=fract((p.x+.24*y)/.6-uT*2.),w=fwidth(p.x/.6)*1.5;float a=smoothstep(.30-w,.30,q)*(1.-smoothstep(.56,.56+w,q))*(1.-smoothstep(.86,1.,y));
    a*=smoothstep(.02,.35,p.x-uTip)*(1.-smoothstep(2.9,3.2,p.x))*uFlow;if(a<.004)discard;gl_FragColor=vec4(.72,.88,1.,a*.82);}`), fg = new THREE.PlaneGeometry(5.1, 1.1); fg.translate(.7, AY - .14, .335); const flow = put(fg, flowM, 3);

  // ---------- pressure arrows, all of one length. Tips stay at the wall, tails grow back into the water
  const coral = mat.soft('#FF5A4F', { emissive: '#FF4038', emissiveIntensity: .35 }), NA = 14, shG = new THREE.CylinderGeometry(1, 1, 1, 14), hdG = new THREE.ConeGeometry(1, 1, 20); shG.translate(0, -.5, 0); hdG.translate(0, -.5, 0);
  const shafts = inst(shG, coral, NA), heads = inst(hdG, coral, NA);

  // ---------- water that leaves
  const drop = mat.plastic('#9CCDF8', { roughness: .06, emissive: '#3F8FE0', emissiveIntensity: .25, envMapIntensity: 1.9 }), ND = 34, NF = 20, rd = rng(23);
  const G0 = 36, shot = (fleck) => ({ x: 1.4 + (rd() - .5) * 1.45, d: fleck ? rd() * .03 : rd() ** 1.5 * .17, v: Math.sqrt(2 * G0 * (fleck ? .5 + rd() * 1.05 : .25 + rd() ** .7 * 1.3)), vx: (rd() - .5) * 2.2, vz: .7 + rd() * 1.5, r: fleck ? .035 + rd() * .03 : .035 + rd() ** 2 * .06, a: rd() * 6.3, b: 5 + rd() * 12 });
  const ds = [...Array(ND)].map(() => shot(false)), fs = [...Array(NF)].map(() => shot(true)), drops = inst(new THREE.SphereGeometry(1, 14, 10), drop, ND, 0, { cast: false, receive: false }), flecks = inst(new THREE.BoxGeometry(1.3, .22, .8), mat.metal('#F0A468', { roughness: .3, emissive: '#D98A4E', emissiveIntensity: .35 }), NF);
  const bead = put(new THREE.SphereGeometry(1, 20, 14), drop, 0, { cast: true, receive: false });
  const fan = (q, n = 48, m = 30) => { const G = new THREE.PlaneGeometry(1, 1, n, m); G.translate(.5, .5, 0); return put(G, q, 5); };   // position.x = along the slit, position.y = along the flight
  const NOISE = 'float n2(vec2 q){return .5+.5*(sin(q.x*3.1+sin(q.y*2.3))*.5+sin(q.x*7.3-q.y*3.7+1.)*.3+sin(q.x*13.+q.y*6.1)*.2);}';
  const sheets = [[1.38, 2.6, 1.1, 0], [.8, 1.5, 2.3, 4]].map(([h, fx, vz, s]) => fan(sh(`uniform float uP;varying vec2 q;void main(){q=position.xy;float u=position.x-.5,e=1.-4.*u*u,vy=sqrt(72.*${h.toFixed(2)}*(.35+.65*e)*(.94+.06*sin(position.x*23.+${s}.))),a=max(0.,uP-.22),t=mix(a,uP,position.y);vec3 P=vec3(1.4+u*1.6,${OY},${OZ})+vec3(u*${fx.toFixed(2)},vy,${vz.toFixed(2)})*t;P.y-=18.*t*t;P.z+=.05*sin(position.x*17.+position.y*9.);gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}`,
    `uniform float uP;uniform vec3 blue;varying vec2 q;${NOISE}void main(){float n=n2(vec2(q.x*5.+${s}.,q.y*3.-uP*6.)),edge=smoothstep(0.,.12,q.x)*smoothstep(1.,.88,q.x),env=smoothstep(0.,.03,uP)*(1.-smoothstep(.26,.50,uP)),hole=smoothstep(uP*1.5*q.y,uP*1.5*q.y+.16,n+.12);float a=edge*env*hole*(.35+.5*n)*(1.-.5*q.y);if(a<.004)discard;float l=smoothstep(.62,.86,n);gl_FragColor=vec4(mix(blue*1.15,vec3(.78,.91,1.),.25+.75*l),a);}`)));
  const gush = fan(sh(`uniform float uGush,uT;varying vec2 q;varying float vS;void main(){q=position.xy;float u=position.x-.5,T=1.15*min(1.,uGush*1.25),t=position.y*T,wd=mix(.25,1.,uGush);vec3 P=vec3(1.4+u*1.6*wd,${OY},${OZ}-.05)+vec3(u*1.1,3.3*mix(.5,1.,uGush)*(1.-.5*u*u*4.),.95)*t;P.y-=5.*t*t;P.x+=u*1.1*smoothstep(.84,1.,position.y)*uGush;vS=sin(position.x*15.+position.y*5.-uT*9.)+.6*sin(position.x*31.-position.y*8.+uT*13.);P.z+=.045*vS*smoothstep(0.,.2,position.y);P.y=max(P.y,-4.);gl_Position=projectionMatrix*modelViewMatrix*vec4(P,1.);}`,
    `uniform float uGush,uT;uniform vec3 blue;varying vec2 q;varying float vS;${NOISE}void main(){float n=n2(vec2(q.x*6.,q.y*4.-uT*3.5)),e=min(q.x,1.-q.x)+.03*sin(q.y*14.-uT*11.);float a=smoothstep(0.,.05,e)*smoothstep(0.,.12,uGush)*(1.-.35*smoothstep(.85,1.,q.y));if(a<.004)discard;float l=smoothstep(.60,.76,n)*.7+.9*exp(-pow((e-.05)/.035,2.))+1.1*smoothstep(.80,.97,q.y)*(.45+n)+.7*exp(-pow((q.y-.07)/.05,2.));l=min(l,1.);gl_FragColor=vec4(mix(blue*mix(.75,1.15,.5+.3*vS),vec3(.92,.98,1.06),l),a*.96);}`), 48, 48);

  const NG = 22, gs = [...Array(NG)].map((_, i) => ({ o: rd(), s: i % 2 ? 1 : -1, v: .5 + rd() * .9, h: 2.2 + rd() * 2.2, r: .05 + rd() * .05, z: rd() * .6 })), gd = inst(new THREE.SphereGeometry(1, 10, 8), mat.glow('#BFE0FF', 1), NG);   // drops thrown off the flood, one turn = 0.7 s

  const S = { grow: 0, tip: -1.8, water: 1, push: 0, spray: 0, drip: 0, gush: 0, chips: 0, flow: 0, melt: 0, flash: 0, t: 0 };
  /** merges: an omitted control keeps its value */
  g.set = (o = {}) => {
    for (const k in o) if (o[k] !== undefined) S[k] = o[k];
    const t = S.t, melt = cl(S.melt), G = cl(S.grow) * (1 - .70 * sm(0, 1, melt)), tip = S.tip, push = cl(S.push), p = cl(S.spray), dr = cl(S.drip), fl = cl(S.flow);
    U.uG.value = G; U.uTip.value = tip; U.uMelt.value = melt; U.uW.value = cl(S.water); U.uFlash.value = cl(S.flash); U.uFlow.value = fl; U.uT.value = t; U.uP.value = p; U.uGush.value = cl(S.gush);
    back.visible = G > .004 && G < .999; cut.visible = S.water > .002 || G > .004; flow.visible = fl > .002; gush.visible = S.gush > .002; for (const s of sheets) s.visible = p > 0 && p < .5;
    const sk = cl(S.water) * (1 - fl); specks.visible = sk > .01; if (specks.visible) { const a = lerp(-3.6, tip + .15, sm(.2, .9, G)); sp.forEach((s, i) => { const r = s.r * sk; at(specks, i, lerp(a, 3.1, s.u) + .035 * Math.sin(t * 1.1 + s.f), AY + s.y * lerp(.45, 1, sm(.2, .9, G)) + .03 * Math.sin(t * .8 + s.f * 2), .31, r, r, r); }); specks.instanceMatrix.needsUpdate = true; }
    const ck = cl(S.chips); chips.visible = chipE.visible = ck > .002; if (chips.visible) { CH.forEach(([x, y, a], i) => { Q.setFromEuler(E.set(.25 * Math.sin(a), .3 * Math.cos(a), a * 1.3 + .15 * Math.sin(t * .7 + a))); const X = x + .04 * Math.sin(t * .9 + a), Y = y + .03 * Math.sin(t * 1.3 + a * 2); at(chips, i, X, Y, .46, .125 * ck, .125 * ck, .06 * ck, Q); at(chipE, i, X, Y, .39, .16 * ck, .165 * ck, .02 * ck, Q); }); chips.instanceMatrix.needsUpdate = chipE.instanceMatrix.needsUpdate = true; }
    shafts.visible = heads.visible = push > .002; if (shafts.visible) { const L = lerp(.1, .42, push), k = sm(0, .12, push), hl = Math.min(.23, L * .62), hw = hl * .70 * k, sw = .060 * lerp(.6, 1, push) * k; coral.emissiveIntensity = .45 + .6 * push;
      for (let i = 0; i < NA; i++) { let x, y; if (i < 12) { const c = i >> 1, up = i % 2; x = lerp(tip + .62, 1.95, c / 5); y = up ? (x > .12 ? .225 : .74) : -.74; DIR.set(0, up ? 1 : -1, 0); } else { const lft = i === 12; x = lft ? tip + .06 : 2.52; y = x > .12 ? -.27 : 0; DIR.set(lft ? -1 : 1, 0, 0); }
        Q.setFromUnitVectors(UP, DIR); at(heads, i, x, AY + y, .38, hw, hl, hw, Q); at(shafts, i, x - DIR.x * hl * .9, AY + y - DIR.y * hl * .9, .38, sw, Math.max(L - hl * .9, .001), sw, Q); } shafts.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true; }
    const on = p > 0 && p < 1; drops.visible = flecks.visible = on; if (on) { const end = 1 - sm(.94, 1, p);
      const fly = (I, s, i, flk) => { const q = p - s.d, x = s.x + ((s.x - 1.4) * 1.5 + s.vx) * q, vy = s.v - G0 * q, y = OY + s.v * q - G0 / 2 * q * q, z = OZ + s.vz * q, k = q <= 0 || y < -4.95 ? 0 : end * sm(0, .03, q);
        if (flk) { at(I, i, x, y, z, s.r * k, s.r * k, s.r * k, Q.setFromEuler(E.set(s.a + q * s.b * 2, s.a * 2 + q * s.b, s.a))); return; } const st = 1 + Math.min(1.1, Math.abs(vy) * .075); DIR.set((s.x - 1.4) * 1.5 + s.vx, vy, s.vz).normalize(); at(I, i, x, y, z, s.r * k / Math.sqrt(st), s.r * k * st, s.r * k / Math.sqrt(st), Q.setFromUnitVectors(UP, DIR)); };
      ds.forEach((s, i) => fly(drops, s, i, false)); fs.forEach((s, i) => fly(flecks, s, i, true)); drops.instanceMatrix.needsUpdate = flecks.instanceMatrix.needsUpdate = true; }
    const gk = cl(S.gush); gd.visible = gk > .15; if (gd.visible) { gs.forEach((s, i) => { const q = ((t / .7 + s.o) % 1 + 1) % 1, low = i % 3 > 0, e = q * .62, y = low ? -3.95 + s.h * .8 * e - 5 * e * e : OY + s.h * e - 5 * e * e, r = s.r * sm(.15, .7, gk) * sm(0, .1, q) * (1 - sm(.85, 1, q)); at(gd, i, 1.4 + s.s * ((low ? 1.05 : .7) + s.v * e), Math.max(y, -3.95), 1 + s.z, r, r * 1.3, r); }); gd.instanceMatrix.needsUpdate = true; }
    // one drop: swells at the lower lip, rolls down the copper, lets go at -40 deg, falls into the puddle
    bead.visible = dr > 0 && dr < 1; if (bead.visible) { const roll = sm(.08, .5, dr), fall = cl((dr - .5) / .47), a = lerp(25, -40, roll) * D2R, r = lerp(1.17, 1.07, sm(0, .3, roll)), R2 = .1 * sm(0, .1, dr) * (1 - sm(.97, 1, dr)), y = AY + r * Math.sin(a), z = r * Math.cos(a), st = fall > 0 ? 1.25 : 1 + .35 * Math.sin(Math.PI * roll);
      bead.position.set(1.45, lerp(y, -4.93, fall * fall), z + .14 * fall); bead.scale.set(R2 / Math.sqrt(st), R2 * st, R2 / Math.sqrt(st)); }
  };
  g.set(); return g;
}

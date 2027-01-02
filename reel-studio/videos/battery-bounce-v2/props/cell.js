/** AA alkaline cell, hero prop. 5.0 tall, radius .718 at scale 1. ORIGIN = centre of the flat end, button up (+y), label faces +z.
 *  set({see, split, ox, stiff, slip, wave, waveI, squash})  all pure. g.setSplit(s) changes split only (core.dive uses it). */
const R = .718, LH = 4.75, CUT = 2.35, GAP = .1, TAU = Math.PI * 2;
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };

export const NOISE = `
float h3(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.23));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec4 n4(vec3 x){x=mat3(.0,.8,.6,-.8,.36,-.48,-.6,-.48,.64)*x;vec3 i=floor(x),f=fract(x),u=f*f*f*(f*(f*6.-15.)+10.),d=30.*f*f*(f*(f-2.)+1.);float a=h3(i),b=h3(i+vec3(1,0,0)),c=h3(i+vec3(0,1,0)),e=h3(i+vec3(1,1,0)),p=h3(i+vec3(0,0,1)),q=h3(i+vec3(1,0,1)),r=h3(i+vec3(0,1,1)),s=h3(i+vec3(1,1,1));
 float k1=b-a,k2=c-a,k3=p-a,k4=a-b-c+e,k5=a-c-p+r,k6=a-b-p+q,k7=-a+b+c-e+p-q-r+s;vec3 g=d*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y);
 return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,g*mat3(.0,.8,.6,-.8,.36,-.48,-.6,-.48,.64));}
vec3 tiltN(vec3 n,vec3 g){return normalize(n-(g-n*dot(g,n)));}`;

/** shader injection: {chunk: code}; '<' prefix = before the chunk, otherwise after it */
export function inject(mat, uniforms, vert, frag, key) {
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, uniforms);
    const ap = (src, map) => { for (const k in map) { if (k === 'head') { src = map[k] + '\n' + src; continue; } const c = `#include <${k.replace('<', '')}>`; if (!src.includes(c)) throw new Error('no chunk ' + k); src = src.replace(c, k[0] === '<' ? map[k] + '\n' + c : c + '\n' + map[k]); } return src; };
    s.vertexShader = ap(s.vertexShader, vert); s.fragmentShader = ap(s.fragmentShader, frag); };
  mat.customProgramCacheKey = () => key; return mat;
}

/** Zinc nugget: a ball cut by random planes with soft edges, mean radius about .93 */
export function nugget(THREE, rnd, detail = 6, planes = 15) {
  const src = new THREE.IcosahedronGeometry(1, detail), p = src.attributes.position, n = [], ids = new Map(), pos = [], idx = [];
  for (let i = 0; i < planes; i++) { const z = 1 - 2 * (i + .5) / planes, a = i * 2.39996 + rnd() * 1.1, r = Math.sqrt(1 - z * z); n.push([r * Math.cos(a), r * Math.sin(a), z, .74 + rnd() * .24]); }
  const ax = .86 + rnd() * .12, ay = 1.0 + rnd() * .1, ph = rnd() * 9;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`;
    if (!ids.has(k)) { let s = 0; for (const q of n) { const d = (x * q[0] + y * q[1] + z * q[2]) / q[3]; if (d > 0) s += d ** 22; } const r = Math.min(1.1, s ** (-1 / 22)) * (1 + .035 * Math.sin(5 * x + ph) * Math.sin(6 * y - ph) + .03 * Math.sin(9 * z + ph * 2)); ids.set(k, pos.length / 3); pos.push(x * r * ax, y * r * ay, z * r); }
    idx.push(ids.get(k)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** One material for bare and oxidised grains and for necks. Per instance: aFx = (oxide 0..1, light 0..1, seed). ao: glsl float from vec3 q (position in the prop) */
export function grainMat(THREE, { ao = '1.', env = 2.1, grow = .08 } = {}) {
  const U = { uFlash: { value: 0 }, uLit: { value: new THREE.Color('#8fe9ff') } };
  const m = new THREE.MeshStandardMaterial({ color: '#dbe2ea', roughness: .34, metalness: 1, envMapIntensity: env }); m.userData.U = U;
  return inject(m, U, { head: 'attribute vec3 aFx;varying vec3 vP,vFx,vQ;varying mat3 vM;', begin_vertex: `vP=position;vFx=aFx;transformed*=1.+${grow.toFixed(3)}*aFx.x;vQ=(instanceMatrix*vec4(transformed,1.)).xyz;vM=mat3(modelViewMatrix)*mat3(instanceMatrix);vM=mat3(normalize(vM[0]),normalize(vM[1]),normalize(vM[2]));` },
    { head: 'varying vec3 vP,vFx,vQ;varying mat3 vM;uniform float uFlash;uniform vec3 uLit;' + NOISE,
      color_fragment: `vec3 sp=vP*3.1+vFx.z*17.;float fw=length(fwidth(sp));float fB=1.-smoothstep(.12,.4,fw),fC=1.-smoothstep(.05,.16,fw);vec4 gA=n4(sp),gB=fB>0.?n4(sp*3.7):vec4(.5,0.,0.,0.),gC=fC>0.?n4(sp*10.):vec4(.5,0.,0.,0.);float nA=gA.x,nB=gB.x,nC=gC.x;float oxk=smoothstep(.0,.28,vFx.x*1.28-(nA*.6+nB*.4));
        diffuseColor.rgb*=mix(.62,1.1,nA)*mix(.9,1.05,nB);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.46,.49,.53),vec3(.86,.835,.77),smoothstep(.14,.36,nB*.62+nC*.38))*mix(.84,1.04,nA),oxk);`,
      roughnessmap_fragment: 'roughnessFactor=mix(.30+.34*nA*nA+.14*nB,.9,oxk);', metalnessmap_fragment: 'metalnessFactor=mix(metalnessFactor,0.,oxk);',
      normal_fragment_maps: `normal=tiltN(normal,vM*(gA.yzw*mix(.12,.16,oxk)+gB.yzw*fB*mix(.10,.30,oxk)+gC.yzw*fC*mix(.07,.26,oxk)));`,
      emissivemap_fragment: 'totalEmissiveRadiance+=uLit*vFx.y*mix(.55,.8,oxk)+vec3(1.,.96,.88)*uFlash*.5;',
      '<opaque_fragment': `{vec3 q=vQ;outgoingLight*=${ao};}` }, 'grain' + ao + grow);
}

/** wrap artwork, shared with core.js so the cut line continues the print */
const cache = new WeakMap();
export function labelTex(kit) {
  if (cache.has(kit)) return cache.get(kit);
  const W = 2048, k = W / (TAU * R), H = Math.round(LH * k), Y = y => (LH - y) * k, X = x => W / 2 + x * k, INK = '#FFF6E6', SP = (size, w = 900) => `${w} ${size * k}px Sans`;
  const word = (g, s, x, y0, y1, cap, w, col) => { // reads upward, letters spread to fill y0..y1, baseline at x
    g.save(); g.font = SP(cap / .715, w); g.fillStyle = col; g.textBaseline = 'alphabetic'; const ms = [...s].map(c => { const m = g.measureText(c); return [m.actualBoundingBoxLeft, m.actualBoundingBoxRight]; }), sum = ms.reduce((a, m) => a + m[0] + m[1], 0), gap = ((y1 - y0) * k - sum) / (s.length - 1);
    g.translate(X(x), Y(y0)); g.rotate(-Math.PI / 2); let c = 0; [...s].forEach((ch, i) => { g.fillText(ch, c + ms[i][0], 0); c += ms[i][0] + ms[i][1] + gap; }); g.restore(); };
  const art = (g, orm) => { const c = (a, b) => orm ? b : a;
    // orm canvas: G roughness, B metalness
    const gr = g.createLinearGradient(0, Y(3.5), 0, Y(0)); gr.addColorStop(0, '#35CFC6'); gr.addColorStop(.5, '#22B3AC'); gr.addColorStop(1, '#179490'); g.fillStyle = c(gr, 'rgb(0,70,105)'); g.fillRect(0, 0, W, H);
    g.save(); g.beginPath(); g.rect(0, Y(3.44), W, H); g.clip(); g.lineWidth = .03 * k; // tone-on-tone bouncing arcs
    for (let j = 0; j < 9; j++) for (let i = -1; i < 7; i++) { g.strokeStyle = c(`rgba(170,255,244,${.05 + .012 * j})`, 'rgb(0,60,170)'); g.beginPath(); g.arc(X(-2.25 + i * .9 + (j % 2) * .45), Y(.1 + j * .1), .44 * k + j * .0 * k, Math.PI, 0); g.stroke(); } g.restore();
    g.fillStyle = c('#FFF3DF', 'rgb(0,88,0)'); g.fillRect(0, 0, W, Y(3.5)); g.fillStyle = c('#FFC233', 'rgb(0,70,110)'); g.fillRect(0, Y(3.5), W, .055 * k); g.fillStyle = c('#0E5F60', 'rgb(0,74,120)'); g.fillRect(0, Y(3.445), W, .022 * k);
    const ink = c(INK, 'rgb(0,90,0)'), teal = c('#138480', 'rgb(0,80,40)');
    word(g, 'OOMF', .15, .55, 3.32, .62, 900, ink); word(g, 'ALKALINE', .455, .57, 3.3, .215, 850, ink);
    const bar = (x, y, w, h, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(X(x - w / 2), Y(y + h / 2), w * k, h * k, .018 * k); g.fill(); };
    bar(0, 4.27, .34, .085, teal); bar(0, 4.27, .085, .34, teal); bar(0, .32, .3, .07, ink);
    g.font = SP(.34, 800); g.fillStyle = teal; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AA', X(0), Y(3.8));
    for (const s of [-1, 1]) { g.fillStyle = teal; g.globalAlpha = .8; g.fillRect(X(s * 1.1 - .28), Y(3.72), .56 * k, .018 * k); g.globalAlpha = 1; } };
  const map = kit.tex(W, H, g => { art(g, false);
    const sx = X(.62); g.fillStyle = 'rgba(0,25,28,.5)'; g.fillRect(sx, 0, 3.5, H); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(sx + 4, 0, 3, H); // wrap seam
    g.lineCap = 'round'; for (const [x, y, dx, dy, a, w] of [[-.5, 1.02, .15, .07, .6, 4], [-.47, .98, .13, .07, .5, 2.5], [-.40, .99, .06, .03, .55, 6], [-.52, 1.07, .05, .03, .4, 2], [.36, 3.95, .1, -.05, .14, 2]]) { g.strokeStyle = `rgba(205,232,228,${a})`; g.lineWidth = w; g.beginPath(); g.moveTo(X(x), Y(y)); g.quadraticCurveTo(X(x + dx * .5), Y(y + dy * .2), X(x + dx), Y(y + dy)); g.stroke(); } });
  const orm = kit.tex(1024, Math.round(H / 2), g => { g.scale(.5, .5); art(g, true); g.strokeStyle = 'rgba(0,150,60,.8)'; g.lineWidth = 14; g.beginPath(); g.moveTo(X(-.5), Y(1.02)); g.lineTo(X(-.35), Y(1.06)); g.stroke(); }, false);
  const r = { map, orm }; cache.set(kit, r); return r;
}

export default function ({ THREE, kit, P, rng }) {
  const g = new THREE.Group(), rnd = rng(7), V2 = (a, b) => new THREE.Vector2(a, b), { mat, mesh } = kit, L = labelTex(kit);
  const body = new THREE.Group(), lower = new THREE.Group(), upper = new THREE.Group(); g.add(body); body.add(lower, upper);
  const lathe = (pts, seg = 72) => { const o = new THREE.LatheGeometry(pts.map(p => V2(...p)), seg, -Math.PI, TAU), p = o.attributes.position, uv = o.attributes.uv; for (let i = 0; i < p.count; i++) uv.setY(i, p.getY(i) / LH); return o; };
  const BOT = [[.682, .098], [.700, .104], [.712, .120], [R, .150], [R, .17]], TOP = [[R, 4.54], [R, 4.565], [.715, 4.592], [.704, 4.614], [.688, 4.626], [.664, 4.630]];
  // ---------- outside
  const wrapM = new THREE.MeshPhysicalMaterial({ map: L.map, roughnessMap: L.orm, metalnessMap: L.orm, roughness: 1, metalness: 1, envMapIntensity: 1.6, clearcoat: .7, clearcoatRoughness: .12 });
  const U = { uSee: { value: 0 }, uWy: { value: 0 }, uWi: { value: 0 } };
  const shellM = inject(wrapM.clone(), U, {}, { head: 'uniform float uSee;', '<opaque_fragment': `
    {float f=1.-abs(dot(normalize(normal),normalize(vViewPosition)));float e=pow(f,3.2);vec3 c=texture2D(map,vMapUv).rgb;float pr=smoothstep(.35,.75,min(c.r,c.g));float sp=max(reflectedLight.directSpecular.g+reflectedLight.indirectSpecular.g-.35,0.);
     float a=clamp(.012+.95*e+.045*pr+.12*sp,0.,1.);outgoingLight=mix(outgoingLight,mix(outgoingLight*1.1,vec3(.80,.98,1.),.3+.7*smoothstep(0.,.4,e)),uSee);diffuseColor.a=mix(1.,a,uSee);}` }, 'cellshell');
  shellM.transparent = true; shellM.depthWrite = false;
  const steel = mat.metal('#eceef0', { roughness: .19, envMapIntensity: 2.7, emissive: '#8d949c', emissiveIntensity: .05 }), steelB = mat.brushed('#c4c8cd', { roughness: .36 }), dark = mat.matte('#15181a');
  const opaque = [], shells = [], addWrap = (grp, pts) => { const geo = lathe(pts), a = mesh(geo, wrapM), b = mesh(geo, shellM, { cast: false, receive: false }); b.renderOrder = 6; grp.add(a, b); opaque.push(a); shells.push(b); return [a, b]; };
  addWrap(lower, [...BOT, [R, CUT - GAP]]); const strip = addWrap(lower, [[R, CUT - GAP], [R, CUT]]); addWrap(upper, [[R, CUT], ...TOP]);
  lower.add(mesh(lathe([[0, .035], [.30, .035], [.325, .028], [.345, .008], [.37, 0], [.60, 0], [.635, .004], [.662, .016], [.682, .038], [.690, .065], [.690, .10], [.66, .13]]), steel));
  upper.add(mesh(lathe([[.66, 4.60], [.682, 4.632], [.690, 4.655], [.690, 4.70], [.683, 4.735], [.664, 4.765], [.636, 4.779], [.600, 4.780], [.578, 4.772], [.566, 4.750], [.562, 4.70]]), steel));
  upper.add(mesh(lathe([[.57, 4.705], [.49, 4.705]], 48), dark));
  upper.add(mesh(lathe([[.50, 4.70], [.495, 4.735], [.478, 4.752], [.45, 4.757], [.335, 4.762], [.305, 4.768], [.285, 4.782], [.274, 4.81], [.270, 4.84], [.270, 4.94], [.266, 4.965], [.252, 4.988], [.228, 4.999], [.20, 5.0], [0, 5.0]]), steel));
  // cut face under the lifted half (the lower half's face is the core prop)
  const capT = kit.tex(256, 256, c => { const disc = (r, f) => { c.fillStyle = f; c.beginPath(); c.arc(128, 128, r / R * 127, 0, 7); c.fill(); }; disc(.718, '#1FA6A0'); disc(.706, '#aeb4ba'); disc(.677, '#1b1c1f'); disc(.498, '#e9e2d2'); disc(.473, '#55646e'); const q = rng(3); for (let i = 0; i < 90; i++) { const a = q() * 7, r = Math.sqrt(q()) * .44 / R * 127; c.fillStyle = ['#8a98a5', '#aab6c0', '#67747f'][i % 3]; c.beginPath(); c.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 5 + q() * 3, 0, 7); c.fill(); } disc(.041, '#d6a24f'); });
  const cap = mesh(new THREE.CircleGeometry(R - .002, 48), mat.matte('#fff', { map: capT }), { cast: false }); cap.rotation.x = Math.PI / 2; cap.position.y = CUT + .002; upper.add(cap);
  // ---------- inside, drawn only when see > 0
  const inner = [], add = (grp, geo, m, ord = 0) => { const o = mesh(geo, m, { cast: false, receive: false }); o.renderOrder = ord; grp.add(o); inner.push(o); return o; };
  const fade = (c, a, o) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: .6, transparent: true, depthWrite: false, ...o }); m.userData.a = a; return m; };
  const backM = fade('#07090c', .85, { side: THREE.BackSide }), gelM = inject(fade('#4b5c68', .97, { side: THREE.BackSide, roughness: .35, emissive: '#3c4f5d', emissiveIntensity: .22 }), U, { head: 'varying float vY;', begin_vertex: 'vY=position.y;' }, { head: 'varying float vY;uniform float uWy,uWi;', emissivemap_fragment: 'float d=(vY-uWy)/.34;totalEmissiveRadiance+=vec3(.4,.95,1.1)*uWi*exp(-d*d);' }, 'cellgel'), ringM = inject(fade('#8e98a3', 1), U, {}, { head: 'uniform float uSee;', '<opaque_fragment': '{float f=1.-abs(dot(normalize(normal),normalize(vViewPosition)));diffuseColor.a=uSee*(.03+.5*pow(f,5.));}' }, 'cellring'), sleeveM = inject(fade('#f3ead8', 1), U, {}, { head: 'uniform float uSee;', '<opaque_fragment': '{float f=1.-abs(dot(normalize(normal),normalize(vViewPosition)));diffuseColor.a=uSee*(.04+.85*pow(f,3.5));}' }, 'cellsleeve'), brass = mat.metal('#E3B35C', { roughness: .22 });
  const tube = (r, a, b, s = 40) => lathe([[r, a], [r, b]], s);
  for (const [grp, a, b] of [[lower, .16, CUT], [upper, CUT, 4.52]]) { add(grp, tube(.676, a, b), backM, 1); add(grp, tube(.47, a + (grp === lower ? .06 : 0), b - (grp === upper ? .06 : 0)), gelM, 2); add(grp, tube(.498, a, b), sleeveM, 5); add(grp, tube(.677, a, b), ringM, 5); }
  add(lower, lathe([[.041, .03], [.041, CUT]], 14), brass); add(upper, lathe([[.041, CUT], [.041, 3.96], [.034, 3.985], [.018, 3.998], [0, 4.0]], 14), brass);
  // grains: two staggered layers on the camera side; the line in front of the pin stays open
  const G = []; for (let y = .29, row = 0; y < 4.44; y += .118, row++) for (const [rr, n, off] of [[.385, 10, 0], [.255, 6, .5]]) for (let i = 0; i < n; i++) { const a = ((i + .5 * (row % 2) + off * .5 + (rnd() - .5) * .35) / n - .5) * Math.PI * 1.12, r = rr + (rnd() - .5) * .05, x = Math.sin(a) * r, z = Math.cos(a) * r, yy = y + (rnd() - .5) * .05; if (Math.abs(x) < .08 && z > 0) continue; if (rr < .3 && rnd() < .45) continue; G.push({ x, y: yy, z, r: (.050 + rnd() * .022) * (rr < .3 ? .95 : 1), rad: r, ph: rnd() * TAU, ph2: rnd() * TAU, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)), tint: .78 + rnd() * .34, seed: rnd() }); }
  for (let y = .25; y < 4.44; y += .104) for (const x0 of [-.075, .06]) { const x = x0 + (rnd() - .5) * .05, z = -.13 - rnd() * .05; G.push({ x, y: y + (rnd() - .5) * .05, z, r: .056 + rnd() * .018, rad: .2 + rnd() * .1, ph: rnd() * TAU, ph2: rnd() * TAU, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)), tint: .78 + rnd() * .3, seed: rnd() }); } // behind the pin
  const N = []; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const a = G[i], b = G[j], d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); if (d < .15 && (a.y < CUT) === (b.y < CUT)) N.push([i, j]); }
  const gm = grainMat(THREE, { ao: 'mix(.34,1.,smoothstep(-.2,.34,q.z))', env: 2.3 });
  const inst = (geo, n, grp) => { const im = new THREE.InstancedMesh(geo, gm, n); im.geometry = geo.clone(); im.fx = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); im.geometry.setAttribute('aFx', im.fx); im.frustumCulled = false; im.setColorAt(0, new THREE.Color(1, 1, 1)); grp.add(im); inner.push(im); return im; };
  const gg = nugget(THREE, rnd, 2, 12), ng = lathe([[1.25, 0], [.85, .3], [.78, .5], [.85, .7], [1.25, 1]], 7), half = y => (y < CUT ? 0 : 1);
  const gi = [lower, upper].map((u, h) => inst(gg, G.filter(o => half(o.y) === h).length, u)), ni = [lower, upper].map((u, h) => inst(ng, N.filter(([i]) => half(G[i].y) === h).length || 1, u));
  const col = new THREE.Color(), c0 = [0, 0]; for (const o of G) { o.h = half(o.y); o.i = c0[o.h]++; gi[o.h].setColorAt(o.i, col.setScalar(o.tint)); } ni.forEach(m => { for (let i = 0; i < m.count; i++) m.setColorAt(i, col.setScalar(1)); });
  // ---------- light ring
  const ring = new THREE.Group(), ringA = mat.glow('#d9fbff', 2.6, { transparent: true, depthWrite: false }), haloT = kit.tex(8, 128, (c, w, h) => { const q = c.createLinearGradient(0, 0, 0, h); for (let i = 0; i <= 16; i++) { const d = (i / 16 - .5) * 2; q.addColorStop(i / 16, `rgba(255,255,255,${Math.exp(-d * d * 7) * (1 - d * d)})`); } c.fillStyle = q; c.fillRect(0, 0, w, h); }), halo = mat.glow('#7fe6ff', 1.3, { map: haloT, transparent: true, depthWrite: false });
  const tor = new THREE.Mesh(new THREE.TorusGeometry(R + .025, .02, 8, 72), ringA), hal = new THREE.Mesh(new THREE.CylinderGeometry(R + .012, R + .012, .95, 48, 1, true), halo); tor.rotation.x = Math.PI / 2; tor.renderOrder = 9; hal.renderOrder = 8; ring.add(tor, hal); body.add(ring);

  const M4 = new THREE.Matrix4(), v = new THREE.Vector3(), w = new THREE.Vector3(), sc = new THREE.Vector3(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);
  /** maxTop: highest the button may go, in cell units above the base (core.dive derives it from world height) */
  g.setSplit = (s, maxTop = 99) => { const up = sm(0, .5, s) * cl(maxTop - 5, 0, 1.6), k = 1 - sm(.5, 1, s), on = s > 0; upper.visible = k > .001; upper.scale.setScalar(Math.max(k, .001)); upper.position.y = up + CUT * (1 - k) + (1 - k) * .6; cap.visible = on; strip[0].visible = !on && U.uSee.value < .002; strip[1].visible = !on && U.uSee.value >= .002; };
  g.set = ({ see = 0, split = 0, ox = 0, stiff = 0, slip = 0, wave = 0, waveI = 0, squash = 0 } = {}) => {
    const S = see >= .002, wy = .1 + wave * 4.55; U.uSee.value = S ? 1 - (1 - see) ** 2.6 : 0; U.uWy.value = wy; U.uWi.value = waveI;
    body.scale.set(1 + .03 * squash, 1 - .06 * squash, 1 + .03 * squash);
    opaque.forEach(o => o.visible = !S); shells.forEach(o => o.visible = S); inner.forEach(o => o.visible = S); g.setSplit(split);
    for (const m of [backM, gelM]) m.opacity = m.userData.a * cl(see * 1.3);
    ring.visible = waveI > .002; ring.position.y = wy; ringA.opacity = cl(waveI); halo.opacity = .8 * waveI;
    if (!S) return;
    const sl = slip * (1 - stiff);
    for (const o of G) { const d = (o.y - wy) / .55, near = Math.exp(-d * d), a = sl * .09 * (.18 + .82 * near), ph = o.ph + wave * 21;
      o.px = o.x + a * Math.sin(ph); o.py = o.y + a * .45 * Math.cos(ph * .8 + o.ph2); o.pz = o.z + a * .3 * Math.cos(ph); const rr = Math.hypot(o.px, o.pz); if (rr > .425) { o.px *= .425 / rr; o.pz *= .425 / rr; }
      const ot = cl((o.rad + (o.seed - .5) * .07 - (.43 - .33 * ox)) / .07 + ox * ox * 1.2 - .1) * (ox > 0 ? 1 : 0), m = gi[o.h]; q.setFromAxisAngle(UP, sl * near * Math.sin(ph) * .9).multiply(o.q);
      m.setMatrixAt(o.i, M4.compose(v.set(o.px, o.py, o.pz), q, sc.setScalar(o.r))); const e = (o.y - wy) / .24; o.lit = waveI * Math.exp(-e * e); m.fx.setXYZ(o.i, ot, o.lit, o.seed); }
    const c = [0, 0]; if (stiff > 0) N.forEach(([i, j]) => { const a = G[i], b = G[j], k = cl(stiff * 1.6 - a.seed * .6), m = ni[a.h]; if (k <= 0) return; v.set(a.px, a.py, a.pz); w.set(b.px, b.py, b.pz).sub(v); const l = w.length(); q.setFromUnitVectors(UP, w.divideScalar(l)); const t = .027 * k; m.setMatrixAt(c[a.h], M4.compose(v, q, sc.set(t, l, t))); m.fx.setXYZ(c[a.h]++, 1, (a.lit + b.lit) / 2, a.seed); });
    ni.forEach((m, h) => { m.count = c[h]; m.visible = c[h] > 0; }); for (const m of [...gi, ...ni]) { m.instanceMatrix.needsUpdate = m.fx.needsUpdate = true; }
  };
  g.set(); return g;
}

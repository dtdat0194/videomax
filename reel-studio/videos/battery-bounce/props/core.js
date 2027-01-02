/** Round slice through the cell, face toward +z. Radius 4.4, .6 thick behind z=0. ORIGIN = centre of the face. Grain tops are at z = .2, pin top at z = .5.
 *  set({grains, from, outer, sweep, dent, glow, ox, hero, necks, jiggle, t, flex, lens, flash})  all pure. dive(cell, k, {x,y}, world): call it AFTER cell.set and core.set. */
import { NOISE, inject, nugget, grainMat, labelTex } from './cell.js';
const RG = 2.9, TAU = Math.PI * 2, Fx = -1.4, Fy = -.2, CY = -.5, TOPY = 4.55; // TOPY: the lifted half stays under the captions
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (a, b, x) => { const k = cl((x - a) / (b - a)); return k * k * (3 - 2 * k); };
const FIX = [[-1.92, -.52, .25], [-1.34, -.60, .24], [-.80, -.48, .22], [-1.64, 0, .23], [-1.08, -.06, .24]], dome = r2 => .06 * (1 - r2 / (RG * RG));

export default function ({ THREE, kit, rng, ease, lerp }) {
  const g = new THREE.Group(), rnd = rng(21), { mat, mesh } = kit;
  // ---------- packing: 5 fixed grains, the rest relaxed around them and the pin
  const G = FIX.map(([x, y, r]) => ({ x, y, r, fix: true })), top = 92;
  while (G.length < top) { const a = rnd() * TAU, r = Math.sqrt(rnd()) * 2.62; G.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, r: .16 + rnd() * .115 }); }
  for (let it = 0; it < 260; it++) for (let i = 0; i < G.length; i++) { const a = G[i];
    for (let j = i + 1; j < G.length; j++) { const b = G[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1e-3, o = a.r + b.r + .10 - d; if (o > 0) { const wa = a.fix ? 0 : b.fix ? 1 : .5, wb = b.fix ? 0 : a.fix ? 1 : .5, m = Math.max(wa, wb) ? .6 * o / d : 0; a.x -= dx * m * wa; a.y -= dy * m * wa; b.x += dx * m * wb; b.y += dy * m * wb; } }
    if (!a.fix) { const d = Math.hypot(a.x, a.y) || 1e-3, hi = RG - .05 - a.r, lo = .25 + a.r + .07, k = d > hi ? hi / d : d < lo ? lo / d : 1; a.x *= k; a.y *= k; } }
  for (let i = G.length - 1; i >= 5; i--) if (G.some((b, j) => j !== i && Math.hypot(b.x - G[i].x, b.y - G[i].y) < b.r + G[i].r + .01)) G.splice(i, 1); // jammed ones out, gaps stay open
  const big = G.length;
  for (const o of G) o.z = dome(o.x * o.x + o.y * o.y) * .6 - .02;
  for (let i = 0; i < 4000 && G.length < big + 46; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 2.78, x = Math.cos(a) * d, y = Math.sin(a) * d; let gap = .13; for (const o of G) gap = Math.min(gap, Math.hypot(o.x - x, o.y - y) - o.r - .035); gap = Math.min(gap, d - .32, 2.85 - d); if (gap > .06) G.push({ x, y, z: dome(d * d) - .02, r: gap, small: true }); } // crumbs between the big ones
  const top2 = G.length; for (let i = 0; i < 1400 && G.length < top2 + 82; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 2.66, x = Math.cos(a) * d, y = Math.sin(a) * d, r = .13 + rnd() * .08; if (d < .45 || G.some(o => Math.hypot(o.x - x, o.y - y) < (o.low ? .36 : o.r + .02))) continue; G.push({ x, y, z: -.33 - rnd() * .05, r, low: true }); } // second layer, seen through the gel
  G.forEach((o, i) => { o.i = i; o.d = Math.hypot(o.x - Fx, o.y - Fy); o.rad = Math.hypot(o.x, o.y); o.seed = rnd(); o.ph = rnd() * TAU; o.tint = (o.low ? .6 : .8) + rnd() * .32; o.q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rnd() * 6, rnd() * 6, rnd() * 6)); o.v = o.low || o.small ? 3 : i % 3; });
  const N = []; for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) { const a = G[i], b = G[j], d = Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z), gap = d - a.r - b.r, hero = { '0,1': 0, '1,4': 1, '3,4': 2 }[i + ',' + j];
    if (hero === undefined && (gap > .22 || (a.low && b.low) || ((a.low || b.low) && (Math.min(a.d, b.d) > 1.1 || gap > .12)) || (a.small && b.small) || ((a.small || b.small) && gap > .1) || (i > 4 && rnd() < .12))) continue;
    const flip = hero === 2; N.push({ a: flip ? b : a, b: flip ? a : b, hero, dA: Math.hypot((a.x + b.x) / 2 - FIX[0][0], (a.y + b.y) / 2 - FIX[0][1]), w: .36 + rnd() * .11 }); }

  // ---------- shared uniforms
  const U = { uFlex: { value: 0 }, uIris: { value: 99 }, uIC: { value: new THREE.Vector2(Fx, Fy) }, uDim: { value: 1 }, uSw: { value: new THREE.Vector2(99, 0) }, uDent: { value: new THREE.Vector3() }, uPop: { value: new THREE.Vector3() }, uGr: { value: 0 }, uGlow: { value: 0 }, uBig: { value: 1 }, uOx: { value: 9 }, uGA: { value: 1 }, uMen: { value: null }, uBub: { value: null } };
  const VH = 'varying vec3 vL;uniform float uFlex;', FH = 'varying vec3 vL;uniform float uBig,uIris,uDim,uGlow,uGr,uOx,uGA;uniform vec2 uSw,uIC;uniform vec3 uDent,uPop;uniform sampler2D uMen,uBub;uniform mat3 normalMatrix;' + NOISE, BOW = 'transformed.z+=uFlex*.13*(1.-2.*dot(vL.xy,vL.xy)/19.36);';
  const IRIS = `if(distance(vL.xy,uIC)>uIris)discard;`, SWEEP = 'float rl=length(vL.xy),sd=(rl-uSw.x)/.10;totalEmissiveRadiance+=vec3(1.,.93,.78)*uSw.y*(exp(-sd*sd)*1.5+exp(-sd*sd*.07)*.16);';
  const ringM = (m, key, { color = '', rough = '', bump = '', dim = true } = {}) => inject(m, U, { head: VH, begin_vertex: 'vL=position;' + BOW }, { head: FH, '<color_fragment': '', clipping_planes_fragment: IRIS, color_fragment: 'vec3 lp=vL;vec4 b1,b2,b3;vec3 bg=vec3(0.);float ra=length(lp.xy),fw=length(fwidth(lp));' + color, roughnessmap_fragment: rough, normal_fragment_maps: bump && bump + 'normal=tiltN(normal,normalMatrix*bg);', emissivemap_fragment: SWEEP, '<opaque_fragment': dim ? 'outgoingLight*=uDim;' : '' }, 'core' + key);
  const ringG = (pts, seg = 128) => { const o = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), seg, 0, TAU); o.rotateX(Math.PI / 2); return o; }; // profile (r, z) with +z as the axis
  const outer = new THREE.Group(); g.add(outer);
  const ring = (pts, m, seg) => { const o = mesh(ringG(pts.slice().reverse().map(([r, z]) => [r, z]), seg), m); m.side = THREE.DoubleSide; outer.add(o); return o; };
  // printed wrap: face line in teal, outside wall carries the same strip of print as the cell at the cut
  const teal = ringM(mat.plastic('#2cc0b8', { roughness: .3, clearcoat: 0 }), 'wrap');
  ring([[4.325, -.05], [4.325, -.012], [4.34, 0], [4.385, 0], [4.4, -.015]], teal);
  const L = labelTex(kit); L.map.wrapS = THREE.RepeatWrapping; const wall = new THREE.CylinderGeometry(4.4, 4.4, .6, 128, 1, true); wall.rotateX(Math.PI / 2); { const p = wall.attributes.position, n = wall.attributes.uv; for (let i = 0; i < p.count; i++) { n.setX(i, n.getX(i) + .5); n.setY(i, (2.35 + p.getZ(i) / 6 - .3 / 6 - .0) / 4.75); } wall.translate(0, 0, -.3); }
  const wallM = mat.plastic('#fff', { map: L.map, roughness: .3, clearcoat: 0 }); ringM(wallM, 'wall', { color: `diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.016,.40,.365)*.95,smoothstep(.2,.5,uBig));` }); outer.add(mesh(wall, wallM));
  ring([[4.145, -.2], [4.145, -.02], [4.165, .012], [4.19, .02], [4.285, .02], [4.31, .010], [4.325, -.02], [4.325, -.1]], ringM(mat.metal('#eef0f2', { roughness: .28, envMapIntensity: 2.6, emissive: '#9aa2ab', emissiveIntensity: .2 }), 'can', { rough: 'roughnessFactor+=.16*n3(vec3(ra*90.,ra*13.,1.));', bump: '' }));
  // pressed manganese dioxide + graphite: coal-like crumb with glints
  ring([[3.05, -.3], [3.05, -.03], [3.08, .0], [3.3, .014], [3.6, .018], [3.9, .014], [4.10, .0], [4.14, -.03], [4.145, -.1]], ringM(new THREE.MeshStandardMaterial({ color: '#34363c', roughness: .62, metalness: .35, envMapIntensity: 1.5 }), 'mno2', {
    color: 'float far=1.-smoothstep(.02,.07,fw);b1=n4(lp*6.);b2=n4(lp*15.+3.);b3=n4(lp*38.+7.);float c1=b1.x,c2=b2.x,c3=b3.x;diffuseColor.rgb*=mix(.35,1.35,c1*.35+c2*.4+c3*.25);float gl=smoothstep(.80,.90,c3)*far;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.54,.60),gl);',
    rough: 'roughnessFactor=mix(.72,.22,gl);', bump: 'bg=.28*b1.yzw+.42*b2.yzw+.30*far*b3.yzw;' }), 160);
  // paper sleeve
  ring([[2.90, -.5], [2.90, .035], [2.915, .065], [2.945, .078], [2.995, .078], [3.035, .062], [3.05, .03], [3.05, -.3]], ringM(new THREE.MeshStandardMaterial({ color: '#f0e6d2', roughness: .95 }), 'sleeve', { color: 'float fb=n3(vec3(atan(lp.y,lp.x)*26.,ra*26.,lp.z*9.)),f2=n3(vec3(atan(lp.y,lp.x)*9.,ra*60.,3.));diffuseColor.rgb*=mix(.72,1.08,fb*.6+f2*.4);', bump: 'bg=vec3(lp.xy/ra,0.)*(fb-.5)*.5;' }));

  // ---------- gel: floor, second grain layer, translucent domed skin with meniscus round every grain
  const S = 512, men = new Uint8Array(S * S * 4), bub = new Uint8Array(S * S * 4).fill(128); for (let i = 0; i < S * S; i++) bub[i * 4 + 2] = bub[i * 4 + 3] = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = (i + .5) / S * 5.9 - 2.95, y = (j + .5) / S * 5.9 - 2.95; let hx = 0, hy = 0, ao = 1, deep = 1; for (const o of G) { const dx = x - o.x, dy = y - o.y, d2 = dx * dx + dy * dy; if (d2 > .36) continue; const d = Math.sqrt(d2) || 1e-4; if (o.low) { deep *= 1 - .55 * Math.exp(-d2 / .035); continue; } const e = Math.max(0, d - o.r * .97), s = Math.exp(-e / .07); hx += dx / d * s; hy += dy / d * s; ao *= 1 - .62 * Math.exp(-e / .1); } const k = (j * S + i) * 4; men[k] = 128 + cl(hx, -1, 1) * 127; men[k + 1] = 128 + cl(hy, -1, 1) * 127; men[k + 2] = ao * 255; men[k + 3] = deep * 255; }
  for (let i = 0; i < 150; i++) { const a = rnd() * TAU, d = Math.sqrt(rnd()) * 2.8, x = Math.cos(a) * d, y = Math.sin(a) * d, r = .018 + rnd() ** 3 * .05; if (d < .32 || G.some(o => !o.low && Math.hypot(o.x - x, o.y - y) < o.r + r * .6)) continue; const px = (x + 2.95) / 5.9 * S, py = (y + 2.95) / 5.9 * S, R = r / 5.9 * S; for (let j = Math.floor(py - R - 1); j <= py + R + 1; j++) for (let ii = Math.floor(px - R - 1); ii <= px + R + 1; ii++) { const ux = (ii + .5 - px) / R, uy = (j + .5 - py) / R, e = Math.hypot(ux, uy); if (e > 1) continue; const b = (j * S + ii) * 4; bub[b] = 128 + ux * 110; bub[b + 1] = 128 + uy * 110; bub[b + 2] = 255 * sm(.45, .95, e); bub[b + 3] = 255; } } // trapped air
  const menT = new THREE.DataTexture(men, S, S); menT.minFilter = menT.magFilter = THREE.LinearFilter; menT.needsUpdate = true; U.uMen.value = menT; const bubT = new THREE.DataTexture(bub, S, S); bubT.minFilter = bubT.magFilter = THREE.LinearFilter; bubT.needsUpdate = true; U.uBub.value = bubT;
  const POP = 'vec4 me=texture2D(uMen,vL.xy/5.9+.5);float pop=uGr*smoothstep(0.,1.,clamp((uPop.z*1.35-min(distance(vL.xy,uPop.xy)/5.,1.))/.35,0.,1.));';
  const floorM = inject(new THREE.MeshStandardMaterial({ color: '#20282d', roughness: .8 }), U, { head: VH, begin_vertex: 'vL=position;' + BOW }, { head: FH, clipping_planes_fragment: IRIS, color_fragment: POP + 'float cb=.5;diffuseColor.rgb*=mix(.8,1.2,cb)*mix(1.,me.z*.8+.2,pop);', emissivemap_fragment: 'totalEmissiveRadiance+=vec3(.10,.15,.18)*uGlow*mix(.7,1.3,cb);', '<opaque_fragment': 'diffuseColor.a*=uGA;' }, 'corefloor'); floorM.transparent = true;
  const floor = mesh(new THREE.CircleGeometry(RG, 64), floorM, { cast: false }); floor.geometry.translate(0, 0, -.5); floor.renderOrder = 1; g.add(floor);
  const disc = new THREE.RingGeometry(.0001, RG, 96, 44), side = new THREE.CylinderGeometry(RG, RG, .5, 96, 1, true); side.rotateX(Math.PI / 2); side.translate(0, 0, -.25);
  const DENT = 'float dq=distance(vL.xy,uDent.xy)/.9;';
  const gelM = inject(new THREE.MeshStandardMaterial({ color: '#5b6b76', roughness: .43, envMapIntensity: .9, transparent: true, depthWrite: false }), U,
    { head: VH + 'uniform vec3 uDent;', begin_vertex: `vL=position;${DENT}transformed.z+=.06*(1.-dot(vL.xy,vL.xy)/8.41)+.35*uDent.z*(-exp(-dq*dq*3.2)+.42*exp(-(dq-1.05)*(dq-1.05)*14.));` + BOW },
    { head: FH, color_fragment: POP + `${DENT}vec4 bb=texture2D(uBub,vL.xy/5.9+.5),w1=n4(vec3(vL.xy*1.5,4.));float pf=1.-smoothstep(.05,.22,length(fwidth(vL))*6.);vec4 w2=n4(vec3(vL.xy*5.5,9.)),w3=pf>0.?n4(vec3(vL.xy*19.,2.)):vec4(.5,0.,0.,0.);float cl1=w1.x,lump=w2.x*.6+w3.x*.4;vec2 tl=vec2(0.);float mk=smoothstep(uOx-.15,uOx+.3,length(vL.xy));diffuseColor.rgb=mix(diffuseColor.rgb*mix(.93,1.07,cl1)*mix(.88,1.10,lump)*mix(1.,mix(.80,1.5,smoothstep(.4,.6,w2.x)),pf*smoothstep(.68,.90,w3.x))*(1.-.22*smoothstep(1.6,2.9,length(vL.xy))),vec3(.13,.155,.175),mk*.45);diffuseColor.rgb*=mix(1.,.35+.65*me.z,pop)*mix(1.,me.w,.5);
        float spx=0.;float al=mix(.95,.90,pop);`,
      normal_fragment_maps: `{vec2 s=(me.xy-.5)*2.*pop*.62-w1.yz*.15-w2.yz*.045-w3.yz*.075*pf+(bb.xy-.502)*1.1*bb.w;s+=vL.xy*.0143;if(dq<2.4){vec2 dir=(vL.xy-uDent.xy)/max(dq*.9,1e-3);float dh=.35*uDent.z/.9*(6.4*dq*exp(-dq*dq*3.2)-.42*28.*(dq-1.05)*exp(-(dq-1.05)*(dq-1.05)*14.));s-=dir*dh;}tl=s+w1.yz*.10+w2.yz*.045+w3.yz*.065*pf;
        normal=normalize(normalMatrix*normalize(vec3(s,1.)));}`,
      emissivemap_fragment: SWEEP + 'totalEmissiveRadiance+=vec3(.30,.40,.46)*uGlow*(.10+.03*cl1+.30*(1.-smoothstep(.2,2.7,length(vL.xy)))-.0*dq)*clamp(1.+1.1*dot(tl,vec2(-.5,.8)),.15,2.2);totalEmissiveRadiance+=vec3(.010,.014,.018)*me.z*mix(.8,1.2,cl1)*(1.4-.3*length(vL.xy));{vec2 wq=tl+vL.xy*.055+vec2(.12,-.13);wq=mat2(.94,.34,-.34,.94)*wq;float win=smoothstep(.10,.02,abs(wq.x))*smoothstep(.07,.01,abs(wq.y));vec2 w3=tl+vL.xy*.03+vec2(-.16,.10);float rimw=exp(-dot(w3,w3)*260.);totalEmissiveRadiance+=vec3(.86,.96,1.)*(win*.13+rimw*.05)*(.4+.6*me.z)+vec3(.8,.9,1.)*bb.z*.05;spx=win*.1;}',
      '<opaque_fragment': `float ir=1.-smoothstep(uIris-.5,uIris,distance(vL.xy,uIC));float spc=reflectedLight.directSpecular.g+reflectedLight.indirectSpecular.g;diffuseColor.a=clamp(al+spc*.8+spx,0.,1.)*ir*uGA;` }, 'coregel');
  const skin = mesh(disc, gelM, { cast: false }); skin.renderOrder = 3; g.add(skin);
  const sideM = ringM(mat.soft('#4c5a64', { clearcoat: 0 }), 'gelside', { dim: false, rough: 'totalEmissiveRadiance+=vec3(.16,.21,.24)*uGlow*.5;' }), wallG = mesh(side, sideM, { cast: false }); g.add(wallG);
  // brass pin
  const pin = mesh(ringG([[0, .5], [.15, .5], [.19, .496], [.222, .48], [.242, .452], [.25, .415], [.25, -.55]].reverse(), 40), ringM(mat.metal('#FFD27A', { roughness: .24, envMapIntensity: 2.2, emissive: '#b87a22', emissiveIntensity: .32 }), 'pin', { dim: false, rough: 'roughnessFactor+=.06*n3(lp*30.);' })); pin.material.side = THREE.DoubleSide; g.add(pin);

  // ---------- grains and necks
  const gm = grainMat(THREE, { ao: 'mix(.05,1.,smoothstep(-.40,.13,q.z))', env: 2.5 }), col = new THREE.Color();
  const inst = (geo, n) => { const im = new THREE.InstancedMesh(geo, gm, n); im.fx = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); geo.setAttribute('aFx', im.fx); im.setColorAt(0, col.setScalar(1)); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; im.renderOrder = 2; g.add(im); return im; };
  const VR = [0, 1, 2, 3].map(v => inst(nugget(THREE, rnd, v < 3 ? 6 : 3, v < 3 ? 13 + v * 3 : 11), G.filter(o => o.v === v).length));
  const np = []; for (let i = 0; i <= 14; i++) { const k = i / 14, e = Math.abs(k - .5) * 2; np.push(new THREE.Vector2((1 + .62 * e ** 2.4 + .05 * Math.sin(k * 23)) * (e > .8 ? Math.sqrt(Math.max(0, 1 - ((e - .8) / .2) ** 2)) : 1), k)); }
  const NI = inst(new THREE.LatheGeometry(np, 10), N.length); for (let i = 0; i < N.length; i++) NI.setColorAt(i, col.setScalar(1));
  const M4 = new THREE.Matrix4(), v = new THREE.Vector3(), w = new THREE.Vector3(), sc = new THREE.Vector3(), q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);

  g.set = ({ grains = 0, from = [0, 0], outer: ou = 1, sweep = 0, dent = null, glow = 0, ox = 0, hero = [0, 0, 0], necks = 0, jiggle = 0, t = 0, flex = 0, lens = 0, flash = 0, iris: cut = null } = {}) => {
    // iris {r, u, v, bare}: round cut-out of radius r centred on (u,v); bare 0..1 fades gel and floor. It replaces lens; r 1 on F with bare 1 looks exactly like lens 1
    const iris = cut ? cut.r : lens > 0 ? 1.0 + 7.2 * (1 - lens) : 99, full = cut ? cut.bare < .999 : lens < .999; U.uIris.value = iris; U.uIC.value.set(cut ? cut.u : Fx, cut ? cut.v : Fy); U.uGA.value = cut ? 1 - cut.bare : 1 - sm(.55, 1, lens); U.uFlex.value = flex; U.uDim.value = lerp(.25, 1, ou); outer.position.z = -.5 * (1 - ou);
    U.uSw.value.set(lerp(4.55, 2.85, sweep), sweep > 0 && sweep < 1 ? sm(0, .12, sweep) * (1 - sm(.88, 1, sweep)) : 0); U.uDent.value.set(dent?.u ?? 0, dent?.v ?? 0, dent?.k ?? 0); U.uPop.value.set(from[0], from[1], grains); U.uGr.value = grains > 0 ? 1 : 0; U.uGlow.value = glow; U.uOx.value = ox > 0 ? RG - 2.55 * ox : 9; gm.userData.U.uFlash.value = flash;
    U.uBig.value = 1; outer.visible = floor.visible = skin.visible = pin.visible = wallG.visible = full;
    const bow = (x, y) => flex * .13 * (1 - 2 * (x * x + y * y) / 19.36), front = RG - 2.55 * ox, nk = N.map(n => Math.max(n.hero !== undefined ? hero[n.hero] || 0 : 0, cl((necks * 1.3 - Math.min(n.dA / (lens > .5 ? 2.2 : 5), 1)) / .3)));
    const link = new Float32Array(G.length); N.forEach((n, i) => { link[n.a.i] = Math.max(link[n.a.i], nk[i]); link[n.b.i] = Math.max(link[n.b.i], nk[i]); });
    const c = [0, 0, 0, 0];
    for (const o of G) { const p = cl((grains * 1.35 - Math.min(Math.hypot(o.x - from[0], o.y - from[1]) / 5, 1)) / .35), b = p <= 0 ? 0 : o.low ? sm(0, 1, p) : ease.back(p), ir = cut ? (o.d <= 1.12 ? 1 : 1 - sm(iris - .05, iris + .12, Math.hypot(o.x - cut.u, o.y - cut.v))) : lens > 0 && o.d > 1.12 ? 1 - sm(iris - .25, iris + .1, o.d) : 1; o.s = b * ir; if (o.s <= .004) continue;
      const jg = jiggle * (1 - cl(necks)) * (1 - cl(link[o.i])) * .03, dz = dent?.k ? -.35 * dent.k * Math.exp(-3.2 * ((o.x - dent.u) ** 2 + (o.y - dent.v) ** 2) / .81) : 0;
      o.px = o.x + jg * Math.sin(t * 67 + o.ph); o.py = o.y + jg * Math.sin(t * 59 + o.ph * 2.3); o.pz = lerp(-.42, o.z, Math.min(b, 1.15)) + jg * .5 * Math.sin(t * 73 + o.ph * 3) + bow(o.x, o.y) + dz;
      const k = o.v, m = VR[k], i = c[k]++, rz = o.low ? o.r : Math.min(o.r, .215); m.setMatrixAt(i, M4.makeScale(o.r * o.s * (o.fix ? .88 : .9), o.r * o.s * (o.fix ? .88 : .9), rz * o.s * .97).multiply(q.copy(o.q) && new THREE.Matrix4().makeRotationFromQuaternion(q)).setPosition(o.px, o.py, o.pz));
      m.setColorAt(i, col.setRGB(o.tint * .97, o.tint * (.98 + .03 * o.seed), o.tint * (1 + .05 * o.seed))); m.fx.setXYZ(i, ox > 0 ? sm(front - .2, front + .2, o.rad + (o.seed - .5) * .06) : 0, glow * .05, o.seed); }
    VR.forEach((m, k) => { m.count = c[k]; m.visible = c[k] > 0; m.instanceMatrix.needsUpdate = m.fx.needsUpdate = m.instanceColor.needsUpdate = true; });
    let n = 0; N.forEach((e, i) => { const k = nk[i], a = e.a, b = e.b; if (k <= 0 || a.s < .5 || b.s < .5) return; v.set(a.px, a.py, a.pz - (a.low ? 0 : .02)); w.set(b.px, b.py, b.pz - (b.low ? 0 : .02)).sub(v); const l = w.length(); q.setFromUnitVectors(UP, w.divideScalar(l)); const f = a.r * .4, g1 = (l - f - b.r * .4) * ease.out(cl(k / .55)), tk = Math.min(a.r, b.r) * e.w * (.45 + .55 * ease.back(cl((k - .3) / .7))) * Math.min(a.s, b.s); v.addScaledVector(w, f); NI.setMatrixAt(n, M4.compose(v, q, sc.set(tk, g1, tk))); NI.fx.setXYZ(n++, 1, 0, a.seed); });
    NI.count = n; NI.visible = n > 0; NI.instanceMatrix.needsUpdate = NI.fx.needsUpdate = true;
  };
  /** k 0 = outside, 1 = CORE-FACE. {x,y} = base of the cell. `world` holds everything else that must fly past. */
  g.dive = (cell, k, { x, y }, world) => { U.uBig.value = .1632 * 6.128 ** ease.inOut(cl((k - .25) / .75));
    const r = ease.inOut(cl((k - .25) / .75)), s = 6.128 ** r, mx = lerp(x, 0, r), my = lerp(y + 2.35, CY, r), a = r * Math.PI / 2;
    cell.setSplit(cl(k / .35), 2.35 + (TOPY - my) / (s * Math.max(.05, Math.cos(a)))); cell.rotation.set(a, 0, 0); cell.scale.setScalar(s); cell.position.set(mx, my - 2.35 * s * Math.cos(a), -2.35 * s * Math.sin(a));
    g.position.set(mx, my, 0); g.rotation.set(a - Math.PI / 2, 0, 0); g.scale.setScalar(s * .1632); g.visible = k > .02; cell.visible = k < .98;
    if (world) { world.scale.setScalar(s); world.position.set(mx - s * x, my - s * (y + 2.35), 0); }
  };
  g.set(); return g;
}

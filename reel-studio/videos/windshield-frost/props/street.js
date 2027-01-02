/** Street: driveway slab, step, carport, houses, hills (all static, world 0,0,0) + garden thermometer and its flag.
 *  street.dial = Group, origin = centre of the face, radius .88; place and scale it freely, set() never touches its transform. The post stays.
 *  Needle angle from upright = (34 - F) * 10 deg, positive = left. Only 32 is printed. Night comes from dark materials: see night(). */
import { DIAL_POST } from './poses.js';

/** Weaker studio reflections on one material. three r188 ignores material.envMapIntensity for scene.environment, so the factor goes into the shader. */
export function night(THREE, m, k = .4, cool = null) {
  const C = THREE.ShaderChunk.envmap_physical_pars_fragment.replaceAll('envMapIntensity', `(envMapIntensity*${k.toFixed(3)})`), old = m.onBeforeCompile;
  m.onBeforeCompile = (s, r) => { old?.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', () => C); if (cool) s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `outgoingLight*=vec3(${cool.map(v => v.toFixed(3)).join()});\n#include <opaque_fragment>`); };
  const key = m.customProgramCacheKey(); m.customProgramCacheKey = () => `${key}|night${k}${cool || ''}`; return m;
}
const AMBER = '#FFAA46';

export default function ({ THREE, kit, clamp, lerp, rng }) {
  const g = new THREE.Group(), { mat, mesh, rbox, tex, blob } = kit, HALF = Math.PI / 2, flat = { cast: false, receive: false };
  const COLD = [.62, .76, 1.18], N = (m, k, c) => night(THREE, m, k, c), put = (o, x, y, z, to = g) => { o.position.set(x, y, z); to.add(o); return o; };
  const sm = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k); };

  // ---------- ground: asphalt with speckle, two slab joints and one crack; uv = world x,z
  const asphalt = tex(2048, 1024, (c, w, h) => { const r = rng(11); c.fillStyle = '#232B40'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 60; i++) { const x = r() * w, y = r() * h, R = 60 + r() * 190, q = c.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, r() < .5 ? 'rgba(14,19,33,.28)' : 'rgba(62,76,112,.2)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(x - R, y - R, 2 * R, 2 * R); }
    for (let i = 0; i < 15000; i++) { c.fillStyle = r() < .6 ? 'rgba(10,14,26,.5)' : 'rgba(120,138,180,.32)'; c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
    c.strokeStyle = 'rgba(8,11,20,.75)'; c.lineWidth = 2; c.beginPath(); let x = w * .31, y = h; c.moveTo(x, y); for (let i = 0; i < 12; i++) { x += (r() - .35) * 26; y -= 14 + r() * 18; c.lineTo(x, y); } c.stroke(); });
  const worldUV = o => { const p = o.geometry.attributes.position, uv = o.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + o.position.x) / 24 + .5, 1 + (p.getZ(i) + o.position.z - 2.2) / 14.4 + (p.getY(i) + o.position.y + 3.8) / 14.4); return o; };
  const tarM = N(mat.matte('#ffffff', { map: asphalt, roughness: .9 }), .35, COLD), edgeM = N(mat.matte('#55648C', { roughness: .8 }), .35, COLD);
  const slab = (w, h, d, x, top, front, r) => worldUV(put(mesh(rbox(w, h, d, r, 3), tarM), x, top - h / 2, front - d / 2));
  slab(24, .95, 12.55, 0, -3.8, .55, .12); slab(24, .45, 2.6, 0, -4.3, 2.2, .1);
  for (const [y, z] of [[-3.832, .518], [-4.327, 2.173]]) { const e = mesh(new THREE.CapsuleGeometry(.022, 23.6, 3, 8), edgeM, { cast: false }); e.rotation.z = HALF; put(e, 0, y, z); }   // worn light bevel
  for (const x of [-5.4, 0, 5.4]) put(mesh(new THREE.PlaneGeometry(.035, .5), mat.matte('#0F1424'), flat), x, -4.05, .556);   // joints in the riser

  // ---------- far back: hills and two houses, nothing above y -.6
  const hill = (pts, c, z) => { const s = new THREE.Shape(); s.moveTo(-14, -4); s.lineTo(-14, pts[0]); const P2 = pts.map((y, i) => new THREE.Vector2(-14 + 28 * i / (pts.length - 1), y)); s.splineThru(P2.slice(1)); s.lineTo(14, -4); put(new THREE.Mesh(new THREE.ShapeGeometry(s, 24), new THREE.MeshBasicMaterial({ color: c })), 0, 0, z); };
  hill([-1.5, -.95, -.72, -1.15, -1.5, -1.05, -.78, -.9, -1.3], '#172544', -11.4); hill([-1.9, -1.7, -1.35, -1.75, -1.55, -1.8, -1.6, -1.35, -1.7], '#111B33', -11.2);
  const wallM = N(mat.matte('#26324F'), .3, COLD), roofM = N(mat.matte('#141C30'), .3, COLD), winM = new THREE.MeshBasicMaterial({ color: '#FFB65C' });
  const spot = tex(128, 128, c => { const r = c.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(.35, 'rgba(255,255,255,.28)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, 128, 128); });
  const halo = (w, h, c, o = 1) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: spot, color: c, transparent: true, opacity: o, depthWrite: false }));
  const house = (x, w, eave, top, wins) => { const H = put(new THREE.Group(), x, 0, -10.9), s = new THREE.Shape(); s.moveTo(-w / 2, -3.9); s.lineTo(-w / 2, eave); s.lineTo(0, top - .06); s.lineTo(w / 2, eave); s.lineTo(w / 2, -3.9); put(mesh(new THREE.ExtrudeGeometry(s, { depth: .7, bevelEnabled: false }), wallM, flat), 0, 0, -.7, H);
    const a = Math.atan2(top - eave, w / 2), L = Math.hypot(top - eave, w / 2) + .14; for (const q of [-1, 1]) { const r = mesh(rbox(L, .09, .9, .03, 2), roofM, flat); r.rotation.z = -q * a; put(r, q * (w / 4 + .02), (top + eave) / 2 - .03, -.3, H); }
    put(mesh(rbox(.16, .34, .2, .02, 2), roofM, flat), w * .24, top - .26, -.45, H);
    for (const [wx, wy, ww, wh] of wins) { put(halo(ww * 5, wh * 5, '#FF9C3C', .4), wx, wy, .02, H); put(new THREE.Mesh(new THREE.PlaneGeometry(ww, wh), winM), wx, wy, .03, H); put(mesh(new THREE.PlaneGeometry(.022, wh), roofM, flat), wx, wy, .035, H); put(mesh(new THREE.PlaneGeometry(ww, .022), roofM, flat), wx, wy, .035, H); } };
  house(-6.35, 1.9, -1.35, -.68, [[.36, -1.5, .2, .24]]); house(.02, 1.5, -1.25, -.62, [[-.12, -1.12, .17, .21], [.13, -1.12, .17, .21]]);

  // ---------- carport: posts, beams, rafters, roof slab, thin frost on top
  const grain = tex(1024, 512, (c, w, h) => { const r = rng(5); c.fillStyle = '#8A6040'; c.fillRect(0, 0, w, h); for (let i = 0; i < 190; i++) { const y = r() * h, a = 2 + r() * 6, p = r() * 6.28; c.strokeStyle = r() < .65 ? '#4F3320' : '#B0845C'; c.globalAlpha = .1 + r() * .25; c.lineWidth = .8 + r() * 2.6; c.beginPath(); for (let x = 0; x <= w; x += 32) c.lineTo(x, y + a * Math.sin(x / w * 6.283 + p)); c.stroke(); } c.globalAlpha = .5; c.strokeStyle = '#3A2414'; for (const [x, y] of [[.2, .3], [.66, .7]]) for (let k = 4; k; k--) { c.beginPath(); c.ellipse(x * w, y * h, k * 8, k * 3.5, 0, 0, 6.283); c.stroke(); } }); grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  const woodU = { uRoof: { value: 0 } };   // amber spill: strongest just under the roof, on faces that look down or forward
  const woodM = N(mat.matte('#C9B9A8', { map: grain, roughness: .82 }), .35), nb = woodM.onBeforeCompile;
  woodM.onBeforeCompile = (s, r) => { nb.call(woodM, s, r); s.uniforms.uRoof = woodU.uRoof; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=(modelMatrix*vec4(position,1.)).xyz;vWn=mat3(modelMatrix)*normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp,vWn;uniform float uRoof;').replace('#include <opaque_fragment>', 'float gz=smoothstep(-1.6,.5,vWp.y)*(1.-smoothstep(.5,.74,vWp.y)*.45);vec3 wn=normalize(vWn);outgoingLight+=vec3(1.,.36,.06)*uRoof*gz*gz*(.5+.9*max(0.,-wn.y)+.55*max(0.,wn.z))*(1.-max(0.,wn.y));\n#include <opaque_fragment>'); };
  const plank = (w, h, d, x, y, z, along = 'y') => { const o = mesh(rbox(w, h, d, .035, 2), woodM), p = o.geometry.attributes.position, uv = o.geometry.attributes.uv, r = (x * 1.7 + z * .9) % 1; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i); along === 'y' ? uv.setXY(i, Y / 4, (X + Z) / 2 + r) : along === 'x' ? uv.setXY(i, X / 4, (Y + Z) / 2 + r) : uv.setXY(i, Z / 4, (X + Y) / 2 + r); } return put(o, x, y, z); };
  for (const x of [.35, 5.1]) { for (const z of [-5.8, -.8]) { plank(.24, 4.14, .24, x, -1.73, z); const f = mesh(rbox(.32, .12, .32, .03, 2), N(mat.metal('#59627A'), .4)); put(f, x, -3.74, z);
      const b = plank(.13, .8, .11, x + (x < 2 ? .25 : -.25), .12, z); b.rotation.z = (x < 2 ? -1 : 1) * Math.PI / 4; } plank(.16, .2, 5.3, x, .4, -3.3, 'z'); }
  for (let i = 0; i < 6; i++) plank(4.9, .12, .1, 2.7, .44, -1.15 - i * .86, 'x');
  plank(5.1, .22, 5.4, 2.7, .61, -3.3, 'x');
  for (const x of [1.0, 2.7, 4.4]) put(mesh(new THREE.PlaneGeometry(.012, .19), mat.matte('#2A1A10'), flat), x, .61, -.597);   // board joints in the fascia
  const rime = tex(1024, 1024, (c, w, h) => { const r = rng(21); c.clearRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const x = r() * w, y = r() * h, R = 12 + r() * 54, q = c.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, `rgba(226,238,255,${.08 + r() * .17})`); q.addColorStop(1, 'rgba(226,238,255,0)'); c.fillStyle = q; c.fillRect(x - R, y - R, 2 * R, 2 * R); } c.fillStyle = 'rgba(245,250,255,.75)'; for (let i = 0; i < 5200; i++) c.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); });
  const rm = mesh(new THREE.PlaneGeometry(5.0, 5.3), N(mat.matte('#B9CBEA', { map: rime, transparent: true, opacity: .9, depthWrite: false }), .3, [.8, .95, 1.25]), { cast: false }); rm.rotation.x = -HALF; put(rm, 2.7, .7225, -3.3);
  const glowCard = put(halo(6.6, 1.5, AMBER, 0), 2.7, .2, -.9);   // air under the roof edge; the camera cannot see the underside itself

  // ---------- post and flag
  const postM = N(mat.brushed('#6B7791', { metalness: .6, roughness: .5 }), .5);
  const post = mesh(new THREE.CylinderGeometry(.06, .06, 2.5, 20), postM); put(post, 0, -3.05, .62);
  put(mesh(rbox(.34, .07, .3, .03, 2), postM), 0, -4.27, .76); put(mesh(rbox(.24, .16, .1, .03, 2), postM), 0, -3.98, .6);
  put(mesh(rbox(.3, .1, .16, .035, 2), postM), 0, -1.83, .62);   // cradle the dial sits in
  const FX = .15, FY = -1.95; const rod = mesh(new THREE.CylinderGeometry(.014, .014, .42, 10), postM); put(rod, FX, FY - .13, .68); for (const y of [0, -.29]) { const c = mesh(new THREE.CylinderGeometry(.012, .012, .14, 8), postM); c.rotation.z = HALF; put(c, FX / 2 + .02, FY - y * -1 - .01, .67); }
  const fx = 16, fy = 6, fg = new THREE.PlaneGeometry(1, 1, fx, fy), fp = fg.attributes.position;
  const flagM = N(mat.matte('#ffffff', { side: THREE.DoubleSide, map: tex(256, 160, (c, w, h) => { c.fillStyle = '#C9D0DF'; c.fillRect(0, 0, w, h); c.fillStyle = '#3B5C9A'; c.fillRect(0, h * .36, w, h * .28); c.fillStyle = 'rgba(40,50,80,.5)'; c.fillRect(w - 9, 0, 2, h); }) }), .4);
  const cloth = mesh(fg, flagM); cloth.frustumCulled = false; put(cloth, FX, FY, .69);

  // ---------- dial. Face print is a canvas at 1536 px: sharp at scale 2.7 (618 px on screen)
  const dial = put(new THREE.Group(), DIAL_POST.x, DIAL_POST.y, DIAL_POST.z), R = .8, ang = F => HALF + (34 - F) * Math.PI / 18, F0 = 24, F1 = 44;
  const rimG = new THREE.LatheGeometry([[.79, -.1], [.86, -.1], [.88, -.07], [.88, .05], [.865, .08], [.825, .085], [.8, .065], [.795, .02]].map(p => new THREE.Vector2(...p)), 96), rimM = N(mat.brushed('#AEB6C6', { emissive: new THREE.Color('#FFE9C4'), emissiveIntensity: 0 }), .55);
  const rim = mesh(rimG, rimM); rim.rotation.x = HALF; dial.add(rim); const back = mesh(new THREE.CylinderGeometry(.82, .78, .12, 64), N(mat.matte('#39435C'), .4)); back.rotation.x = HALF; put(back, 0, 0, -.06, dial);
  const face = tex(1536, 1536, (c, w) => { const S = w / (2 * R), o = w / 2, r = rng(4), A = F => -ang(F);   // canvas y runs down
    c.fillStyle = '#F0E6D0'; c.fillRect(0, 0, w, w); c.translate(o, o); const arc = (a, b, r0, r1, col) => { c.fillStyle = col; c.beginPath(); c.arc(0, 0, r1 * S, A(a), A(b)); c.arc(0, 0, r0 * S, A(b), A(a), true); c.fill(); };
    arc(F0, 32, .0, .73, '#8FC7F5'); c.fillStyle = '#F0E6D0'; c.beginPath(); c.arc(0, 0, .17 * S, 0, 7); c.fill();
    c.strokeStyle = '#4B4A52'; c.lineWidth = .012 * S; c.beginPath(); c.arc(0, 0, .73 * S, A(F0), A(F1)); c.stroke(); c.lineCap = 'round';
    for (let F = F0; F <= F1; F++) { if (F === 32) continue; const q = A(F), big = F % 4 === 0; c.lineWidth = (big ? .022 : .013) * S; c.beginPath(); c.moveTo(Math.cos(q) * .73 * S, Math.sin(q) * .73 * S); c.lineTo(Math.cos(q) * (big ? .63 : .665) * S, Math.sin(q) * (big ? .63 : .665) * S); c.stroke(); }
        c.globalAlpha = .07; c.fillStyle = '#5A4526'; for (let i = 0; i < 90; i++) { c.beginPath(); c.arc((r() - .5) * w, (r() - .5) * w, r() * 9, 0, 7); c.fill(); } const e = c.createRadialGradient(0, 0, o * .78, 0, 0, o); e.addColorStop(0, 'rgba(60,45,30,0)'); e.addColorStop(1, 'rgba(60,45,30,1)'); c.globalAlpha = .35; c.fillStyle = e; c.fillRect(-o, -o, w, w);   // age at the edge
    c.globalAlpha = .6; c.strokeStyle = c.fillStyle = '#7A8A5E'; c.lineWidth = .014 * S; c.beginPath(); c.moveTo(0, .56 * S); c.lineTo(0, .4 * S); c.stroke(); for (const s of [-1, 1]) { c.beginPath(); c.ellipse(s * .065 * S, .385 * S, .075 * S, .032 * S, s * -.55, 0, 7); c.fill(); } });   // a sprout, the garden maker's mark
  const faceM = new THREE.MeshBasicMaterial({ map: face }); put(new THREE.Mesh(new THREE.CircleGeometry(R, 96), faceM), 0, 0, .012, dial);
  const coldM = new THREE.MeshBasicMaterial({ color: '#5FC0FF', transparent: true, opacity: 0, depthWrite: false }), cold = put(new THREE.Mesh(new THREE.RingGeometry(.17, .78, 72, 1, ang(32), ang(F0) - ang(32)), coldM), 0, 0, .014, dial);
  cold.renderOrder = 1;
  const num = tex(512, 384, (c, w, h) => { c.fillStyle = '#1F2A48'; c.font = `900 ${.3 / .72 * 800}px Sans`; c.textAlign = 'center'; c.fillText('32', w / 2, h / 2 + 120); }), digits = put(new THREE.Mesh(new THREE.PlaneGeometry(.64, .48), new THREE.MeshBasicMaterial({ map: num, transparent: true, depthWrite: false })), Math.cos(ang(26.7)) * .475, Math.sin(ang(26.7)) * .475, .016, dial); digits.renderOrder = 2;   // above the cold field, clear of the Glass needle at 30.5
  const a32 = ang(32), polar = (o, r, z) => { o.position.set(Math.cos(a32) * r, Math.sin(a32) * r, z); o.rotation.z = a32 - HALF; dial.add(o); return o; };
  const markG = new THREE.Group(), markM = new THREE.MeshBasicMaterial({ color: '#1F2A48' }); polar(markG, .645, .02); markG.add(new THREE.Mesh(rbox(.058, .27, .012, .028, 2), markM));
  const markH = halo(.75, .75, '#FFFFFF', 0); markH.renderOrder = 2; markG.add(markH); markH.position.z = .005;
  // needles: hub at 0,0, pointing up at angle 0
  const ndl = (pts, col, edge, z) => { const G = put(new THREE.Group(), 0, 0, z, dial), sh = k => { const s = new THREE.Shape(); pts(s, k); return new THREE.ShapeGeometry(s, 20); }; const e = new THREE.Mesh(sh(.016), new THREE.MeshBasicMaterial({ color: edge })), m = new THREE.MeshBasicMaterial({ color: col, transparent: true }), b = new THREE.Mesh(sh(0), m); b.position.z = .006; e.material.transparent = true; G.add(e, b); return { G, m, e: e.material }; };
  const air = ndl((s, k) => { s.moveTo(-.045 - k, -.17 - k); s.lineTo(.045 + k, -.17 - k); s.lineTo(.033 + k, .5); s.absarc(0, .535, .07 + k, -1.05, Math.PI + 1.05, false); s.lineTo(-.033 - k, .5); }, '#8C2F24', '#3A120D', .04);
  const gls = ndl((s, k) => { const q = k * 1.5; s.moveTo(-.02 - k, -.14 - k); s.lineTo(.02 + k, -.14 - k); s.lineTo(.02 + k, .46 - k * .4); s.lineTo(.075 + q, .57); s.lineTo(0, .725 + q * 1.4); s.lineTo(-.075 - q, .57); s.lineTo(-.02 - k, .46 - k * .4); }, '#3FA0E8', '#0E2748', .058);
  const shadowM = new THREE.MeshBasicMaterial({ color: '#2A1E12', transparent: true, opacity: .22, depthWrite: false }); const nsh = put(new THREE.Group(), .018, -.022, .018, dial); nsh.add(new THREE.Mesh(new THREE.PlaneGeometry(.085, .7), shadowM)); nsh.children[0].position.y = .2;
  const hub = mesh(new THREE.CylinderGeometry(.072, .09, .05, 36), rimM, { cast: false }); hub.rotation.x = HALF; put(hub, 0, 0, .085, dial);
  const glint = put(new THREE.Mesh(new THREE.RingGeometry(.6, .74, 40, 1, 2.2, .55), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .1, depthWrite: false })), 0, 0, .1, dial); glint.renderOrder = 3;
  // pale ring: grows over both cars. Kept out of the caption and off the space under the step
  const ringU = { uR: { value: 0 }, uA: { value: 0 } }, ring = new THREE.Mesh(new THREE.PlaneGeometry(13.6, 13.6), new THREE.ShaderMaterial({ uniforms: ringU, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vP;varying float vY;void main(){vP=position.xy;vec4 w=modelMatrix*vec4(position,1.);vY=w.y;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: 'uniform float uR,uA;varying vec2 vP;varying float vY;void main(){float d=length(vP)-uR,a=exp(-d*d*260.)+.28*exp(-max(-d,0.)*2.6)*step(d,0.);a*=uA*(1.-smoothstep(2.9,3.7,vY))*smoothstep(-4.75,-4.3,vY);if(a<.004)discard;gl_FragColor=vec4(.80,.88,1.,a);}' })); ring.rotation.x = -.12; ring.renderOrder = 6; put(ring, 0, 0, .12, dial);

  const INK = new THREE.Color('#1F2A48'), HOT = new THREE.Color('#FFFFFF').multiplyScalar(1.3);
  /** dial {air, glass: deg F 24..44; showGlass, glow, mark, coldField, ring 0..1}; flag 0..1 with t (s); roofGlow 0..1 */
  const st = { dial: { air: 37, glass: 37, showGlass: 0, glow: 0, mark: 0, coldField: 0, ring: 0 }, flag: 0, t: 0, roofGlow: 0 };
  g.set = ({ dial: d, ...o } = {}) => {
    Object.assign(st, o); if (d) Object.assign(st.dial, d); const D = st.dial, turn = F => (34 - clamp(F, F0, F1)) * Math.PI / 18, gl = clamp(D.glow), mk = clamp(D.mark), sg = clamp(D.showGlass);
    air.G.rotation.z = nsh.rotation.z = turn(D.air); gls.G.rotation.z = turn(D.glass); gls.G.visible = sg > .001; gls.m.opacity = gls.e.opacity = sg;
    faceM.color.setScalar(lerp(.68, 1, gl)); rimM.emissiveIntensity = .28 * gl; coldM.opacity = .62 * clamp(D.coldField); cold.visible = coldM.opacity > .002;
    markM.color.lerpColors(INK, HOT, mk); markG.scale.set(1 + .5 * mk, 1 + .12 * mk, 1); markH.material.opacity = .95 * mk; markH.visible = mk > .002;
    const r = clamp(D.ring); ring.visible = r > .001 && r < .999; ringU.uR.value = lerp(.8, 6, r); ringU.uA.value = .8 * sm(0, .08, r) * (1 - sm(.6, 1, r));
    const f = clamp(st.flag), T = st.t, L = .5, H = .3; let i = 0;
    const lx = new Float32Array(fx + 1), ly = new Float32Array(fx + 1); for (let a = 1; a <= fx; a++) { const u = a / fx, th = lerp(-1.5 + .25 * Math.exp(-u * 7), -.06 + .34 * Math.sin(u * 5.2 - T * 15) * u, sm(0, .9, f)); lx[a] = lx[a - 1] + Math.cos(th) * L / fx; ly[a] = ly[a - 1] + Math.sin(th) * L / fx; }
    for (let b = 0; b <= fy; b++) for (let a = 0; a <= fx; a++, i++) { const u = a / fx, v = b / fy, q = 1 - f, hang = q * sm(0, .5, u);
      fp.setXYZ(i, lx[a] * (1 - .2 * hang) + hang * (v - .25) * .13, ly[a] * (1 - .3 * hang * v) - H * v * (1 - .12 * hang), (.035 * Math.sin(u * 8 - T * 15 + v * 1.2) * f + .035 * Math.sin(v * 9 + u * 2) * hang) * sm(0, .25, u)); }
    fp.needsUpdate = true; fg.computeVertexNormals();
    const k = clamp(st.roofGlow); woodU.uRoof.value = k * .9; glowCard.material.opacity = .34 * k; glowCard.visible = k > .002;
  };
  Object.assign(g, { dial }); g.set(); return g;
}

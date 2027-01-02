/** Air: heat ribbons (amber, whichever way they go), water dots, breeze. World 0,0,0. Ribbons start on the glass plane (y -1.0, z -3.1) and go straight up.
 *  Heat LEAVES the glass upwards; what comes back (clouds, roof) is weaker amber heat. There is no cold ray in this file and there must never be one. */
import { AIR_OFF, OPEN } from './poses.js';
const SPEED = 2.6, STEP = 1.1, Y0 = -1.0, Z = -3.06;

export default function ({ THREE, kit, clamp, rng }) {
  const g = new THREE.Group(), amber = new THREE.Color('#FFAA46'), W = .56;
  // one quad per ribbon, arrows are drawn in the shader. vP = (x from the axis, world y)
  const geo = new THREE.PlaneGeometry(1, 1), vs = 'uniform float uTop;varying vec2 vP;void main(){vP=vec2(position.x*' + W + ',mix(' + Y0.toFixed(2) + ',uTop,position.y+.5));gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(vP.x,vP.y,0.,1.);}';
  const fs = `uniform float uTop,uA,uB,uW,uPh,uK,uSoft,uDn,uSeed;varying vec2 vP;
    float tri(vec2 p,float w,float h){p.x=abs(p.x);vec2 n=normalize(vec2(h,w));return max(dot(p-vec2(0.,h*.5),n),-p.y-h*.5);}
    void main(){float y=vP.y,L=uTop-(${Y0.toFixed(2)}),f=(y-(${Y0.toFixed(2)}))/L;
      float end=mix(1.,smoothstep(1.,.75,f),uSoft),w=uW*mix(.45,1.,end);
      float x=vP.x-.08*sin(y*2.1);
      float s=uDn>.5?-y:y,c=fract((s-uPh)/${STEP}+uSeed)*${STEP};              // c: 0 = tail, grows towards the tip
      float hw=.165*mix(.42,1.,w),hh=.29*mix(.62,1.,w),bw=.08*w,hy=${STEP}-.06-hh*.5;
      float head=tri(vec2(x,c-hy),hw-.03,hh-.05)-.03,bar=max(abs(x)-bw,c-hy);
      float aa=.012,a=max(smoothstep(aa,-aa,head),smoothstep(aa,-aa,bar)*mix(.16,.85,smoothstep(.05,.6,c)));
      float gl=exp(-max(min(head,bar+.02),0.)*16.)*.17*smoothstep(.0,.7,c);
      float cut=smoothstep(uA-.015,uA+.05,f)*(1.-smoothstep(uB-.05,uB+.0001,f))*smoothstep(0.,.1,f);
      a=(a+gl*(1.-a))*end*cut*uK*.8;if(a<.004&&uDn<.5)discard;
      vec3 col=vec3(${[amber.r, amber.g, amber.b].map(v => v.toFixed(4)).join(',')})*mix(1.,1.12,smoothstep(.0,-.05,head));
      float dk=uDn*(1.-smoothstep(.0,.035,min(head,bar)))*step(.2,c)*end*cut*uK*.55;gl_FragColor=vec4(col*a+vec3(.012,.014,.03)*dk*(1.-a),max(a*.86,dk));}`;
  const ribbon = (seed, dn) => { const u = Object.fromEntries(['uTop', 'uA', 'uB', 'uW', 'uPh', 'uK', 'uSoft', 'uDn', 'uSeed'].map(k => [k, { value: 0 }])); u.uDn.value = dn; u.uSeed.value = seed;
    const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: u, vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, premultipliedAlpha: true })); m.frustumCulled = false; m.renderOrder = dn ? 5 : 4; m.position.z = Z + dn * .01; g.add(m); return { m, u }; };
  const UP = [.0, .41, .78, .2, .6, .9, .33], DN = [.5, .05, .66, .27], sets = {}; for (const c of ['open', 'port']) sets[c] = { up: UP.map(s => ribbon(s + (c === 'port' ? .17 : 0), 0)), dn: DN.map(s => ribbon(s + (c === 'port' ? .17 : 0), 1)) };
  function car(S, R, ph) {
    const n = clamp(S.n, 0, 7), N = Math.max(n, S.slots || 0, 1), sp = N > 1 ? (S.x1 - S.x0) / (N - 1) : 0, soft = S.soft ?? (S.backN > 2.5 ? 0 : 1), on = (r, x, a, b, w, k) => { r.m.visible = k > .002 && b > a + .001 && S.top > Y0 + .05; r.m.position.x = x; Object.assign(r.u.uTop, { value: S.top }); r.u.uA.value = a; r.u.uB.value = b; r.u.uW.value = w; r.u.uK.value = k; r.u.uSoft.value = soft; r.u.uPh.value = ph % (STEP * 64); };
    R.up.forEach((r, i) => { const w = clamp(n - i); on(r, Math.min(S.x0 + i * sp, S.x1), clamp(S.lift ?? 0), w * 1.0001, S.width, w > 0 ? clamp(S.k) : 0); });
    const bn = clamp(Math.round(S.backN), 0, 4), M = Math.round(N), bs = M > 1 ? (S.x1 - S.x0) / (M - 1) : .4, bk = clamp(S.back);   // always in the gaps between the rising ones
    R.dn.forEach((r, j) => { const q = bn >= M ? j + .5 : Math.floor((j + .5) / Math.max(1, bn) * (M - 1)) + .5; on(r, S.x0 + q * bs, 1 - bk, 1.0001, S.backWidth, j < bn && bk > 0 ? clamp(S.backK ?? Math.max(S.k, .001)) : 0); });
  }

  // water dots: over bonnet and glass of the OPEN car, they drift in from the right
  const r = rng(9), D = [...Array(40)].map((_, i) => { const low = i % 5 < 2, v = r(), x = -1.75 + r() * 3.5; return { x: OPEN.x + x * (1 - .12 * v), y: low ? -2.75 + v * .85 : -1.75 + v * 1.55, z: low ? .2 : -1.5 - v * 1.75, p: r() * 6.283, q: r() * 6.283, d: r() * .55, s: .8 + r() * .35 }; });
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.05, 14, 10), kit.mat.plastic('#DCEBFF', { emissive: new THREE.Color('#9CC4F5'), emissiveIntensity: .28 }), 40), m4 = new THREE.Matrix4(); dots.frustumCulled = false; dots.castShadow = false; g.add(dots);

  // breeze: 7 streamlines bending over bonnet and glass, left to right
  const H = x => { const u = Math.abs(x - OPEN.x) / 2.7, k = clamp(1.25 - u); return k * k * (3 - 2 * k); }, bm = [], bv = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const cream = new THREE.Color('#F3EBDD'), bf = `varying vec2 u;uniform float uPh,uK,uS;void main(){float L=9.4*u.x,c=fract((L-uPh)/3.1+uS),a=smoothstep(.12,.8,c)*smoothstep(1.,.965,c);a*=smoothstep(0.,.1,u.x)*smoothstep(1.,.86,u.x)*smoothstep(0.,.12,uK*1.12-u.x)*min(1.,uK*3.)*.85;if(a<.004)discard;gl_FragColor=vec4(${[cream.r, cream.g, cream.b].map(v => v.toFixed(4)).join(',')},a);}`;
  for (let i = 0; i < 7; i++) { const v = i / 6, pts = []; for (let k = 0; k <= 48; k++) { const x = -7.4 + 9.3 * k / 48, h = H(x); pts.push(new THREE.Vector3(x, -2.85 + v * 2.05 + h * (.62 + .2 * v) + .05 * Math.sin(x * 1.3 + i), .75 - v * 1.4 - h * (.3 + v * 1.5))); }
    const u = { uPh: { value: 0 }, uK: { value: 0 }, uS: { value: (i * .37) % 1 } }, m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .02 + .006 * (i % 3), 6), new THREE.ShaderMaterial({ uniforms: u, vertexShader: bv, fragmentShader: bf, transparent: true, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 7; g.add(m); bm.push({ m, u }); }

  /** open / port: {n, top, k, width, x0, x1, backN, back, backWidth} + extras {slots, lift, soft, backK}; t = reel time (s); dots, breeze 0..1 */
  const st = { open: { ...AIR_OFF.open }, port: { ...AIR_OFF.port }, t: 0, dots: 0, breeze: 0 };
  g.set = ({ open, port, ...o } = {}) => { Object.assign(st, o); if (open) Object.assign(st.open, open); if (port) Object.assign(st.port, port); const ph = st.t * SPEED; car(st.open, sets.open, ph); car(st.port, sets.port, ph);
    const k = clamp(st.dots); dots.visible = k > .002; if (dots.visible) { D.forEach((d, i) => { const a = clamp((k - d.d) / .45), e = 1 - (1 - a) ** 3, s = Math.max(1e-4, d.s * Math.min(1, a * 1.6)); m4.makeScale(s, s, s).setPosition(d.x + (1 - e) * 1.9 + .035 * Math.sin(st.t * 1.7 + d.p), d.y + .035 * Math.sin(st.t * 1.3 + d.q), d.z); dots.setMatrixAt(i, m4); }); dots.instanceMatrix.needsUpdate = true; }
    const b = clamp(st.breeze); for (const x of bm) { x.m.visible = b > .002; x.u.uK.value = b; x.u.uPh.value = (st.t * 5.2) % (3.1 * 64); } };
  g.set(); return g;
}

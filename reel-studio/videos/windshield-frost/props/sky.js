/** Night sky: haze over the horizon, 90 stars, one cloud. World 0,0,0. Giant words are drawn behind all 3D, so nothing here is opaque except the cloud.
 *  Star fading works on the real picture height: always dark at px y 292-508 (caption), and `mid` dims everything at px y 508-885, in every camera pose. */
import { night } from './street.js';
import { CAM_HOME, CLOUD_OFF } from './poses.js';
/** length of the reel in s (last word 34.963 + tail .5). Pass dur: S.duration to be safe: the twinkle makes exactly 3 cycles in it. */
export const REEL = 35.463;

export default function ({ THREE, kit, clamp, rng }) {
  const g = new THREE.Group(), r = rng(37), lin = c => { const k = new THREE.Color(c); return `vec3(${k.r.toFixed(4)},${k.g.toFixed(4)},${k.b.toFixed(4)})`; };
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(30, 5), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying float y;void main(){vec4 w=modelMatrix*vec4(position,1.);y=w.y;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: `varying float y;void main(){float k=clamp((.9-y)/1.9,0.,1.);gl_FragColor=vec4(${lin('#1E3A6E')},.45*k*k*(3.-2.*k));}` }));
  haze.position.set(0, -1.6, -11.5); haze.renderOrder = -3; g.add(haze);

  // stars: placed by their pixel in CAM-HOME, z -10. top 32, mid 38, sides 20 (sides wait outside the frame for camera moves)
  const Z = -10, F = 54.44, sx = Math.sin(CAM_HOME.rx), cx = Math.cos(CAM_HOME.rx), at = (px, py) => { const s = (960 - py) / 100 / F, dy = (s * (F - Z * cx) + Z * sx) / (cx + s * sx), dep = F - dy * sx - Z * cx; return [(px - 540) / 100 / F * dep, dy + CAM_HOME.ty]; };
  const stars = []; const far = (x, y, d) => stars.every(s => Math.hypot(s[0] - x, s[1] - y) > d);
  const add = (n, x0, x1, y0, y1, d) => { let c = 0; for (let k = 0; c < n && k < 4000; k++) { const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), q = k > 2000 ? d * .6 : d; if (far(x, y, q)) { stars.push([x, y]); c++; } } };
  add(32, 15, 1065, 22, 284, 52); add(38, 20, 1060, 512, 868, 62); add(10, -190, 0, 30, 870, 60); add(10, 1080, 1270, 30, 870, 60);
  const pos = new Float32Array(stars.length * 3), dat = new Float32Array(stars.length * 4); stars.forEach(([px, py], i) => { const [x, y] = at(px, py), b = r(); pos.set([x, y, Z], i * 3); dat.set([b > .84 ? .041 : .023 + b * .014, r() * 6.283, b > .84 ? 1 : .5 + b * .5, r()], i * 4); });   // half size: at most 7 px across
  const sg = new THREE.InstancedBufferGeometry(); const q = new THREE.PlaneGeometry(2, 2); sg.index = q.index; sg.setAttribute('position', q.attributes.position); sg.setAttribute('iP', new THREE.InstancedBufferAttribute(pos, 3)); sg.setAttribute('iD', new THREE.InstancedBufferAttribute(dat, 4)); sg.instanceCount = stars.length;
  const U = { uS: { value: 0 }, uM: { value: 1 }, uW: { value: 0 }, uPh: { value: 0 } };
  const sm = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `attribute vec3 iP;attribute vec4 iD;uniform float uS,uM,uW,uPh;varying vec2 u;varying float a,w;void main(){u=position.xy;vec4 c=projectionMatrix*viewMatrix*vec4(iP,1.);float py=960.-960.*c.y/c.w,nx=c.x/c.w*.5+.5;
      float cap=smoothstep(296.,278.,py)+smoothstep(506.,528.,py),mid=mix(1.,uM,smoothstep(480.,508.,py)*(1.-smoothstep(880.,900.,py)));
      float b=(nx-mix(-.3,1.3,uW))/.13;w=exp(-b*b)*step(.001,uW)*step(uW,.999);a=iD.z*uS*(.8+.2*sin(uPh+iD.y))*cap*mid*(1.+1.1*w);
      gl_Position=projectionMatrix*viewMatrix*vec4(iP+vec3(position.xy*iD.x*(1.+.25*w),0.),1.);}`,
    fragmentShader: 'varying vec2 u;varying float a,w;void main(){float d=length(u),k=smoothstep(1.,.25,d);if(k*a<.004)discard;gl_FragColor=vec4(vec3(.80,.88,1.)*(1.+.3*w),min(1.,k*a));}' })); sm.frustumCulled = false; sm.renderOrder = -2; g.add(sm);

  // cloud: 8 blobs merged with a smooth union, underside cut flat. One closed skin, found by walking in from outside along each ray
  const B = [[-1.75, -.28, 0, .5], [-1.1, .02, .1, .66], [-.38, .22, -.08, .8], [.45, .12, .05, .76], [1.15, -.04, .06, .62], [1.8, -.28, 0, .48], [-.7, -.12, .38, .56], [.8, -.2, .36, .54]], base = -.5;
  const sdf = (x, y, z) => { let s = 0; for (const [a, b, c, R] of B) s += Math.exp(-9 * (Math.hypot(x - a, y - b, z - c) - R)); const d = -Math.log(s) / 9, f = base - y, h = Math.max(.12 - Math.abs(d - f), 0) / .12; return Math.max(d, f) + h * h * .03; };
  const cg = new THREE.SphereGeometry(1, 112, 64), cp = cg.attributes.position, cn = cg.attributes.normal, v = new THREE.Vector3();
  for (let i = 0; i < cp.count; i++) { v.fromBufferAttribute(cp, i); const d = v.set(v.x * 2.4, v.y * .9, v.z * .9).normalize().clone(), o = d.x * 1.5; let t = 3.2; const X = k => [o * 0 + d.x * k, -.12 + d.y * k, d.z * k]; for (let n = 0; n < 90; n++) { const e = sdf(...X(t)); if (e < .002) break; t = Math.max(.02, t - e * .7); } const [x, y, z] = X(t), e = .012, c = sdf(x, y, z); cp.setXYZ(i, x, y, z); v.set(sdf(x + e, y, z) - c, sdf(x, y + e, z) - c, sdf(x, y, z + e) - c).normalize(); cn.setXYZ(i, v.x, v.y, v.z); }
  const cU = { uG: { value: 0 } }, cm = night(THREE, kit.mat.matte('#7D8AA5', { roughness: .95, transparent: true }), .45), nb = cm.onBeforeCompile;
  cm.onBeforeCompile = (s, R) => { nb.call(cm, s, R); s.uniforms.uG = cU.uG; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL,vLn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;vLn=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vL,vLn;uniform float uG;').replace('#include <opaque_fragment>', `float lo=1.-smoothstep(${(base - .02).toFixed(2)},.12,vL.y);outgoingLight*=mix(.62,1.,smoothstep(-.5,.5,vL.y));outgoingLight=mix(outgoingLight,vec3(1.05,.42,.085)*(.55+.6*lo),uG*clamp(lo*lo*.95+.35*max(0.,-vLn.y),0.,1.));\n#include <opaque_fragment>`); };
  const cloud = new THREE.Group(), body = kit.mesh(cg, cm, { cast: false, receive: false }); cloud.add(body); g.add(cloud);
  const gt = kit.tex(256, 64, (c, w, h) => { c.scale(1, h / w); const q = c.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, w, w); });
  const under = new THREE.Mesh(new THREE.PlaneGeometry(5, .9), new THREE.MeshBasicMaterial({ map: gt, color: '#FFAA46', transparent: true, depthWrite: false })); under.position.set(0, base - .04, -.3); cloud.add(under);

  /** stars, mid 0..1; t (s), dur (s): twinkle; wave 0..1 (0 and 1 = off); cloud {x,y,z,k}; underGlow 0..1 */
  const st = { stars: .8, mid: 1, t: 0, dur: REEL, wave: 0, cloud: { ...CLOUD_OFF }, underGlow: 0 };
  g.set = ({ cloud: c, ...o } = {}) => { Object.assign(st, o); if (c) for (const k of ['x', 'y', 'z', 'k']) if (c[k] !== undefined) st.cloud[k] = c[k];
    U.uS.value = clamp(st.stars); U.uM.value = clamp(st.mid); U.uW.value = clamp(st.wave); U.uPh.value = st.t / st.dur * 3 * Math.PI * 2; sm.visible = st.stars > .001;
    const C = st.cloud, k = clamp(C.k); cloud.visible = k > .002; cloud.position.set(C.x, C.y, C.z); cloud.scale.setScalar(.86 + .14 * k); cm.opacity = k; cU.uG.value = clamp(st.underGlow); under.material.opacity = .4 * k * cU.uG.value; under.visible = under.material.opacity > .002; };
  g.set(); return g;
}

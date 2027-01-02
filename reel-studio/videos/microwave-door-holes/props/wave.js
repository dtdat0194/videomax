/** The microwave as one wide blue ribbon (.34 across x, .10 thick). An illustration, never a light beam.
 *  ORIGIN = oven-local origin; add it as a child of the oven. Nothing is drawn beyond z = H.z.
 *  set({A, H, B, head, len, amp, glow})  pure. Path A > H > B, s = distance along it, y = amp*cos(2PI(s-head+.6)/2.4). Wavelength fixed at 2.4. */
const WL = 2.4, HW = .17, HT = .05, SEG = 176, RING = 20;

/** shader injection {chunk: code after it}; 'head' = before everything, '<chunk' = code before the chunk. Used by soup.js and lens.js too. */
export function inject(mat, uniforms, vert, frag, key) {
  mat.onBeforeCompile = s => { Object.assign(s.uniforms, uniforms);
    const ap = (src, map) => { for (const k in map) { if (k === 'head') { src = map[k] + '\n' + src; continue; } const c = `#include <${k.replace('<', '')}>`; if (!src.includes(c)) throw new Error('no chunk ' + k); src = src.replace(c, () => (k[0] === '<' ? map[k] + '\n' + c : c + '\n' + map[k])); } return src; };
    s.vertexShader = ap(s.vertexShader, vert); s.fragmentShader = ap(s.fragmentShader, frag); };
  mat.customProgramCacheKey = () => 'mdh-' + key; return mat;
}

export default function ({ THREE }) {
  const g = new THREE.Group(), v3 = () => ({ value: new THREE.Vector3() }), f = () => ({ value: 0 });
  const U = { uA: v3(), uH: v3(), uB: v3(), uL1: f(), uL2: f(), uHead: f(), uS0: f(), uS1: f(), uT0: f(), uT1: f(), uAmp: f(), uG: f() };
  // position = (0..1 along the leg, ring angle, 1 on the skin / 0 in the middle of an end cap); aLeg = 0 for A-H, 1 for H-B
  const pos = [], leg = [], idx = [];
  for (const l of [0, 1]) { const o = pos.length / 3; for (let i = -1; i <= SEG + 1; i++) for (let j = 0; j < RING; j++) { pos.push(Math.min(1, Math.max(0, i / SEG)), j / RING * Math.PI * 2, i < 0 || i > SEG ? 0 : 1); leg.push(l); }
    for (let i = 0; i < SEG + 2; i++) for (let j = 0; j < RING; j++) { const a = o + i * RING + j, b = o + i * RING + (j + 1) % RING; idx.push(a, b, b + RING, a, b + RING, a + RING); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3)); geo.setAttribute('aLeg', new THREE.Float32BufferAttribute(leg, 1)); geo.setIndex(idx);
  const vert = grow => ({ head: 'attribute float aLeg;uniform vec3 uA,uH,uB;uniform float uL1,uL2,uHead,uS0,uS1,uT0,uT1,uAmp;varying float vC;',
    beginnormal_vertex: `float lo=mix(uS0,max(uS0,uL1),aLeg),hi=max(lo,mix(min(uS1,uL1),uS1,aLeg)),s=mix(lo,hi,position.x);
      vec3 d=aLeg<.5?(uH-uA)/uL1:(uB-uH)/uL2;float q=6.2831853*(s-uHead+.6)/${WL.toFixed(1)};vC=.5+.5*cos(q);
      vec3 tg=normalize(d-vec3(0.,uAmp*sin(q)*6.2831853/${WL.toFixed(1)},0.)),X=vec3(1.,0.,0.),N=normalize(cross(tg,X));
      float k=min(clamp((s-uS0)/uT0,0.,1.),clamp((uS1-s)/uT1,0.,1.));k=sqrt(k*(2.-k));if(hi-lo<1e-5)k=0.;
      float ca=cos(position.y),sa=sin(position.y),b=(${HT}+${grow.toFixed(3)})*min(1.,k*1.35),a=(${HW}+${grow.toFixed(3)})*k-b;
      objectNormal=X*ca+N*sa;vec3 off=(X*(sign(ca)*max(a,0.)*smoothstep(0.,.2,abs(ca))+ca*b)+N*sa*b)*position.z;`,
    begin_vertex: 'transformed=(aLeg<.5?uA+d*s:uH+d*(s-uL1))+vec3(0.,uAmp*cos(q),0.)+off;transformed.z=min(transformed.z,uH.z);' });
  const core = inject(new THREE.MeshPhysicalMaterial({ color: '#4F8FE6', roughness: .42, clearcoat: .5, clearcoatRoughness: .3, envMapIntensity: .55, emissive: '#2f74e0', emissiveIntensity: .8, transparent: true }), U, vert(0),
    { head: 'uniform float uG;varying float vC;', '<opaque_fragment': '{float e=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.);outgoingLight=(outgoingLight+vec3(.10,.26,.62)*e)*mix(1.,1.15,vC);diffuseColor.a=uG*mix(.84,.98,e);}' }, 'wave-core');
  const hv = vert(.17), halo = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `${hv.head}varying vec3 vN,vW;varying float vZ;void main(){vec3 objectNormal,transformed;${hv.beginnormal_vertex}${hv.begin_vertex}vZ=uH.z-transformed.z;vec4 mv=modelViewMatrix*vec4(transformed,1.);vN=normalMatrix*objectNormal;vW=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader: 'uniform float uG;varying float vC,vZ;varying vec3 vN,vW;void main(){float e=abs(dot(normalize(vN),normalize(vW)));gl_FragColor=vec4(vec3(.10,.34,.98)*mix(1.,1.15,vC),uG*.55*e*e*e*smoothstep(.0,.22,vZ));}' });
  for (const [m, o] of [[halo, 1], [core, 2]]) { const x = new THREE.Mesh(geo, m); x.frustumCulled = false; x.renderOrder = o; g.add(x); }

  g.set = ({ A = [-2.6, 3.1, -2.75], H = [-2.6, 3.1, 2.9], B = [-2.25, 3.1, -2.75], head = 0, len = 4.5, amp = .6, glow = 0 } = {}) => {
    U.uA.value.set(...A); U.uH.value.set(...H); U.uB.value.set(...B); const L1 = U.uA.value.distanceTo(U.uH.value), L2 = U.uH.value.distanceTo(U.uB.value);
    const s0 = Math.max(0, head - len), s1 = Math.min(head, L1 + L2), tp = e => Math.max(1e-4, Math.min(.5, Math.abs(e - L1)));   // an end at H is cut flat; near H the taper shrinks to nothing
    U.uL1.value = L1; U.uL2.value = L2; U.uHead.value = head; U.uS0.value = s0; U.uS1.value = s1; U.uT0.value = tp(s0); U.uT1.value = tp(s1); U.uAmp.value = amp; U.uG.value = Math.min(1, Math.max(0, glow));
    g.visible = glow > .001 && s1 > s0 + 1e-4;
  };
  g.set(); return g;
}

/** Winter sky with ground fog, half see-through at the top so the giant words behind it stay readable. ORIGIN = centre; place at (cam tx, 0, -7).
 *  set({warm 0..1, cold 0..1, drift units (loops every 15)}); a control left out keeps its value. Unlit, writes no depth. */
const Z = 7, F = 1 + Z / 54.44;   // plane sits 7 behind: screen y = plane y / F
export default function ({ THREE }) {
  const g = new THREE.Group(), S = { warm: 0, cold: 0, drift: 0 };
  const Y = [-3, -1, .5, 1.3, 2.5, 3.7, 4.4], A = [1, .92, .7, .48, .32, .15, .06], sets = { b: ['#C3D0DC', '#A9BAC9', '#8699AB', '#6F8296', '#56687B', '#41505F', '#41505F'], w: ['#FBD3BF', '#F5B3AC', '#D98FA0', '#A86E88', '#70506B', '#54405A', '#54405A'], c: ['#9FB0BF', '#7E93A7', '#64798D', '#4B5E73', '#4B5E73', '#3E4E60', '#3E4E60'] };
  const v3 = h => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); }, U = { uW: { value: 0 }, uC: { value: 0 }, uD: { value: 0 }, yy: { value: Y }, aa: { value: A }, cb: { value: sets.b.map(v3) }, cw: { value: sets.w.map(v3) }, cc: { value: sets.c.map(v3) } };
  const mat = (o, frag) => new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false, ...o, vertexShader: 'varying vec2 vP;void main(){vP=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 vP;uniform float uW,uC,uD,yy[7],aa[7];uniform vec3 cb[7],cw[7],cc[7];vec3 lin(vec3 c){return mix(pow((c+.055)/1.055,vec3(2.4)),c/12.92,vec3(lessThanEqual(c,vec3(.04045))));}\n' + frag });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(14.5, 23), mat({}, `void main(){float y=vP.y/${F.toFixed(4)};vec3 b=cb[0],w=cw[0],c=cc[0];float a=aa[0];
    for(int i=0;i<6;i++){float k=clamp((y-yy[i])/(yy[i+1]-yy[i]),0.,1.);b=mix(b,cb[i+1],k);w=mix(w,cw[i+1],k);c=mix(c,cc[i+1],k);a=mix(a,aa[i+1],k);}
    vec3 o=mix(mix(b,c,uC),w,uW);gl_FragColor=vec4(lin(o),a);}`)); sky.renderOrder = -5;
  // two fog bands in one plane, in front of the far trees; every wave fits 15 units so drift loops
  const fog = new THREE.Mesh(new THREE.PlaneGeometry(30, 4.6), mat({}, `float band(float x,float y,float m,float h,float s){float q=6.28318/15.;float e=.34*sin(q*2.*x+s)+.2*sin(q*5.*x+s*2.3);float d=(y-m-e)/h;return exp(-d*d)*(.72+.28*sin(q*3.*x+s*1.7));}
    void main(){float x=vP.x,y=vP.y;float a=.25*band(x-uD,y,-.55,.62,1.)+.2*band(x+uD,y,.75,.42,4.);a*=smoothstep(-2.3,-1.9,y)*(1.-smoothstep(1.7,2.3,y));
    vec3 o=mix(mix(vec3(.97,.985,1.),vec3(.78,.84,.9),uC),vec3(1.,.93,.89),uW);gl_FragColor=vec4(lin(o),a);}`)); fog.position.set(0, -3, 1.8); fog.renderOrder = -2; g.add(sky, fog);
  for (const m of [sky, fog]) m.frustumCulled = false;
  g.set = (o = {}) => { for (const k in o) { if (!(k in S)) throw new Error('sky: unknown control ' + k); if (o[k] !== undefined) S[k] = o[k]; } U.uW.value = S.warm; U.uC.value = S.cold; U.uD.value = S.drift % 15; };
  g.set(); return g;
}

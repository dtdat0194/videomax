/** Round magnifier without a handle, carried overhead like a tray. ORIGIN = centre, face toward +z. Outer radius 2.0, glass radius 1.8, z -.17 .. +.17.
 *  Inside: the cold glass surface seen straight on. Water dots stick to nine seeds, flat six-armed crystals grow from them ALONG the glass.
 *  Everything inside is drawn in lens-local coordinates and cut off at radius 1.8 in the shader, so it may be tossed, tipped and scaled freely. */
import { night, frostTexture } from './car.js';
const R = 1.8, TAU = Math.PI * 2, cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const CLIP = `float rr=length(vL);float cut=1.-smoothstep(${(R - .012).toFixed(3)},${R.toFixed(3)},rr);if(cut<=0.)discard;`;
const VERT = 'varying vec2 vQ,vL;varying vec4 vA;attribute vec4 aP,aA;';   // aP: x, y, size, turn · aA: seed number and friends

export default function (S) {
  const { THREE, kit, rng } = S, g = new THREE.Group(), wheel = new THREE.Group(), { mat, mesh } = kit, rnd = rng(11), r = (a, b) => a + (b - a) * rnd(), f = (v = 0) => ({ value: v }); g.add(wheel);
  const U = { tF: f(frostTexture(S)), uD: f(), uS: f(), uG: f(), uI: f() };
  // ---------- rim: brushed steel, blue rubber ring, four screws so that a roll is visible
  const lathe = p => { const l = new THREE.LatheGeometry(p.map(q => new THREE.Vector2(...q)), 112); l.rotateX(Math.PI / 2); return l; };
  wheel.add(mesh(lathe([[1.79, -.15], [1.79, .10], [1.80, .135], [1.815, .15], [1.885, .15], [1.90, .135], [1.905, .10], [1.905, -.15], [1.79, -.15]]), night(mat.brushed('#dfe5ee', { roughness: .32, side: THREE.DoubleSide }), { dark: [.62, .66, .80], key: 'rim' })));
  wheel.add(mesh(lathe([[1.895, -.14], [1.895, .10], [1.915, .128], [1.955, .128], [1.985, .09], [2.0, .03], [2.0, -.05], [1.985, -.11], [1.955, -.14], [1.895, -.14]]), night(mat.soft('#2F66B8', { side: THREE.DoubleSide }), { dark: [.55, .6, .78], key: 'rim' })));
  const steel = night(mat.soft('#e6ebf2'), { dark: [.6, .64, .78], key: 'rim' }), inkM = night(mat.matte('#1c2433'), { key: 'rim' });
  for (let i = 0; i < 4; i++) { const a = (i + .5) / 4 * TAU, b = new THREE.Group(), h = mesh(new THREE.CylinderGeometry(.042, .048, .03, 18), steel), s = mesh(new THREE.BoxGeometry(.066, .012, .012), inkM, { cast: false }); h.rotation.x = Math.PI / 2; s.position.z = .016; s.rotation.z = i * 1.3; b.add(h, s); b.position.set(Math.sin(a) * 1.85, Math.cos(a) * 1.85, .16); wheel.add(b); }
  const back = mesh(new THREE.CircleGeometry(1.9, 64), night(mat.matte('#131c2e', { side: THREE.DoubleSide }), { key: 'rim' }), { receive: false }); back.position.z = -.14; g.add(back);

  // ---------- seeds: one in the centre, eight around it at uneven angles
  const seeds = [[0, 0, .9, .26]]; for (let i = 0; i < 8; i++) { const a = (i + r(-.22, .22)) / 8 * TAU + .3, q = i % 2 ? r(1.16, 1.34) : r(1.0, 1.16); seeds.push([Math.cos(a) * q, Math.sin(a) * q, r(.47, .65), r(0, TAU / 6)]); }
  const order = [0, 3, 6, 1, 7, 4, 2, 8, 5];   // jumps round the circle instead of walking along it
  // ---------- one see-through plane for the surface, the fine ice and the sheen
  const plane = (z, frag, ord, blend) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R), new THREE.ShaderMaterial({ uniforms: U, transparent: true, premultipliedAlpha: true, depthWrite: false, vertexShader: 'varying vec2 vL;void main(){vL=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D tF;uniform float uI,uG;varying vec2 vL;void main(){${CLIP}${frag}}` })); m.position.z = z; m.renderOrder = ord; g.add(m); return m; };
  plane(-.10, `float s=vL.x+vL.y*.7;vec3 c=vec3(.0080,.0176,.0452)*(1.15-.5*smoothstep(.5,1.8,rr))+vec3(.022,.045,.10)*(smoothstep(-.9,.2,s)*(1.-smoothstep(.2,1.5,s)))*.55;c+=vec3(.05,.10,.2)*smoothstep(1.55,1.8,rr)*.35;
    if(uI>0.){vec4 t=texture2D(tF,vL*.235+.5);float A=uI*1.5-.3-(1.-t.g)*.55-.25*(1.-rr/1.8),m=smoothstep(0.,.12,A);float L=smoothstep(.12,.9,t.r);c=mix(c,mix(vec3(.07,.15,.33),vec3(.36,.53,.82),L),m*(.55+.4*L));}gl_FragColor=vec4(c*cut,cut);`, 7);
  const inst = (n, list, ord, z, vert, frag) => { const q = new THREE.PlaneGeometry(2, 2), G = new THREE.InstancedBufferGeometry(); G.index = q.index; G.setAttribute('position', q.attributes.position); G.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l => l[0])), 4)); G.setAttribute('aA', new THREE.InstancedBufferAttribute(new Float32Array(list.flatMap(l => l[1])), 4)); G.instanceCount = n;
    const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ uniforms: U, transparent: true, premultipliedAlpha: true, depthWrite: false, vertexShader: `uniform float uD,uS,uG;${VERT}\n${vert}`, fragmentShader: `uniform float uD,uS,uG;varying vec2 vQ,vL;varying vec4 vA;\n${frag}` })); m.frustumCulled = false; m.position.z = z; m.renderOrder = ord; g.add(m); return m; };
  const START = 'float gs(float n){return n<.5?uG/.3:(uG-.3-(n-1.)*.07)/.21;}\n';   // own clock of crystal n, 0..1
  // ---------- crystals: distance field of six uneven arms with side arms, grown from the seed
  inst(9, order.map((s, n) => [seeds[s], [n, s * 1.7 + .3, 0, 0]]), 9, -.085, `${START}void main(){vQ=position.xy*1.12;vA=vec4(aA.xy,clamp(gs(aA.x),0.,1.),aP.z);float c=cos(aP.w),s=sin(aP.w);vL=aP.xy+mat2(c,s,-s,c)*vQ*aP.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(vL,0.,1.);}`,
    `float h1(float n){return fract(sin(n*12.9898)*43758.5453);}float seg(vec2 p,vec2 d,float l,float w0,float w1){float t=clamp(dot(p,d),0.,l);return length(p-d*t)-mix(w0,w1,t/max(l,1e-4));}
    void main(){${CLIP}float k=vA.z;if(k<=0.)discard;float e=k-1.,g=1.+2.1*e*e*e+1.1*e*e,sg=smoothstep(.35,1.,k);
      float a=atan(vQ.y,vQ.x),id=floor(a/1.0471976+.5),b=a-id*1.0471976,hh=h1(mod(id,6.)+vA.y*7.);vec2 p=length(vQ)*vec2(cos(b),sin(b));float sd=p.y<0.?-1.:1.;p.y=abs(p.y);
      float L=mix(.78,1.,hh)*g,d=seg(p,vec2(1.,0.),L,.070,.026),rid=abs(p.y);
      for(int i=0;i<5;i++){float fi=float(i),x=.17+fi*.155+.03*(h1(fi+hh*9.)-.5),q=h1(fi*3.1+sd*1.7+hh*31.+vA.y);float l=min(x*.82,(L-x)*.78)*mix(.55,1.,q)*step(.10,q)*sg;if(l<.02||x>L)continue;vec2 o=p-vec2(x,0.),D=vec2(.5,.8660254);float s=seg(o,D,l,.046,.016);if(s<d)rid=abs(dot(o,vec2(-D.y,D.x)));d=min(d,s);
        float y=l*.5;if(y>.07){vec2 o2=o-D*y;d=min(d,min(seg(o2,vec2(1.,0.),y*.55*sg,.024,.010),seg(o2,vec2(-.5,.8660254),y*.45*sg,.024,.010)));}}
      float hx=p.x-.20*g;if(hx<0.){rid=abs(-hx-.05);}d=min(d,hx);
      float w=(length(dFdx(vQ))+length(dFdy(vQ)))*.5+1e-4,m=1.-smoothstep(-w,w,d);float edge=smoothstep(-.020,-.002,d),body=smoothstep(.0,.03,rid);
      float tone=.5+.5*cos(id*1.0471976+vA.y*3.+sd*.9);vec3 c=mix(vec3(.50,.70,.98),vec3(.80,.91,1.05),tone);c=mix(c*1.12,c*.74,body);c=mix(c,vec3(1.08,1.14,1.2),edge*.9);c+=vec3(.5)*exp(-dot(vQ,vQ)*30.)*(1.-k)+vec3(.35,.4,.45)*(1.-smoothstep(.0,1.,k));
      float fw=w+.004,fm=(1.-smoothstep(-fw,fw,d-.055-.02*sin(a*11.+vA.y)))*sg*.62,sh=(1.-smoothstep(0.,.10,d))*.45*k;vec3 fc=vec3(.13,.26,.50)+vec3(.2,.27,.33)*smoothstep(.035,.06,d);float al=max(m*.97,max(fm,sh));gl_FragColor=vec4(mix(fc*fm,c*.97,m)*cut,al*cut);}`);
  // ---------- water dots: three or so per seed, in from the right, then pulled to their seed and eaten by its crystal
  const dots = []; for (let i = 0; i < 24; i++) { const n = i % 9, s = seeds[order[n]], q = Math.sqrt((i + .5) / 24) * 1.62, a = i * 2.39996 + .5; dots.push([[Math.cos(a) * q, Math.sin(a) * q, r(.07, .12), rnd()], [s[0] + Math.cos(i * 2.2) * .105 * (i > 8), s[1] + Math.sin(i * 2.2) * .105 * (i > 8), n, rnd()]]); }
  inst(24, dots, 10, -.07, `${START}void main(){float a=clamp((uD/.6-aP.w*.35)/.65,0.,1.);a=1.-(1.-a)*(1.-a);float st=smoothstep(.6+.15*aA.w,.85+.15*aA.w,uD);vec2 o=aP.xy+vec2((1.-a)*4.4,(1.-a)*(aA.w-.5)*1.4+sin((1.-a)*7.+aP.w*6.)*.12);o=mix(o,aA.xy,st);
      float k=clamp(gs(aA.z)*2.5,0.,1.);vQ=position.xy*1.15;vA=vec4(st,0.,0.,1.);vL=o+vQ*aP.z*(1.-k)*mix(1.,.85,st)*step(.001,uD);gl_Position=projectionMatrix*modelViewMatrix*vec4(vL,0.,1.);}`,
    `void main(){${CLIP}float l=length(vQ),w=fwidth(l),m=1.-smoothstep(1.-w,1.+w*.2,l);if(m<=0.)discard;vec2 n=vQ;float b=smoothstep(.55,1.,l),lo=max(0.,dot(n,normalize(vec2(.5,-.8))));vec3 c=vec3(.10,.19,.36)+vec3(.45,.62,.85)*b*.6+vec3(.35,.5,.7)*lo*lo;c+=vec3(1.5)*(1.-smoothstep(.16,.24,length(n-vec2(-.35,.4))));float al=.9*m*cut;gl_FragColor=vec4(c*al,al);}`);
  // ---------- seeds: a white flash that leaves a small ice grain
  inst(9, seeds.map((s, i) => [s, [order.indexOf(i), 0, 0, 0]]), 11, -.06, `${START}void main(){vQ=position.xy;float k=clamp(gs(aA.x)*2.,0.,1.);vA=vec4(1.-k);vL=aP.xy+vQ*.30;gl_Position=projectionMatrix*modelViewMatrix*vec4(vL,0.,1.);}`,
    `void main(){${CLIP}float l=length(vQ),c=(1.-smoothstep(.20,.27,l))+.75*exp(-l*l*9.)*(1.-l*l)+.7*(exp(-abs(vQ.x)*26.)+exp(-abs(vQ.y)*26.))*max(0.,1.-l);c*=uS*vA.x*cut;gl_FragColor=vec4(vec3(1.,1.08,1.2)*c,min(1.,c)*.9);}`);
  // ---------- front glass: a little sheen along the edge and one highlight
  plane(.12, `float a=atan(vL.y,vL.x),h=exp(-pow((rr-1.60)/.045,2.))*(smoothstep(1.95,2.15,a)*(1.-smoothstep(2.62,2.8,a))+smoothstep(2.9,2.95,a)*(1.-smoothstep(3.0,3.05,a)));float c=.5*h+.035*smoothstep(1.4,1.8,rr);gl_FragColor=vec4(vec3(.7,.85,1.)*c*cut,c*.6*cut);`, 12);

  const c = { dots: 0, seeds: 0, grow: 0, ice: 0, roll: 0 };
  /** a control that is left out keeps its last value */
  g.set = (o = {}) => { for (const k in c) if (o[k] != null) c[k] = o[k]; U.uD.value = cl(c.dots); U.uS.value = cl(c.seeds); U.uG.value = cl(c.grow); U.uI.value = cl(c.ice); wheel.rotation.z = c.roll; };
  g.set(); return g;
}
